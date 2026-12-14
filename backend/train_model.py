import gc
import pickle
from pathlib import Path

import cv2
import numpy as np
import pandas as pd
import torch
from sklearn.metrics import classification_report
from sklearn.model_selection import GroupShuffleSplit
from torch import nn
from torch.utils.data import DataLoader, TensorDataset


CLASSES = [
    "none", "Center", "Donut", "Edge-Loc", "Edge-Ring",
    "Loc", "Near-full", "Random", "Scratch",
]
SIZE = 64
MAX_PER_CLASS = 1000
EPOCHS = 5


class LegacyUnpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module.startswith("pandas.indexes"):
            module = module.replace("pandas.indexes", "pandas.core.indexes")
        return super().find_class(module, name)


def clean_value(value):
    if value is None:
        return None
    arr = np.asarray(value)
    return str(arr.flat[0]) if arr.size else None


print("Loading dataset...")
with open("data/LSWMD.pkl", "rb") as f:
    df = LegacyUnpickler(f, encoding="latin1").load()

df["label"] = df["failureType"].map(clean_value)
df = df[df["label"].isin(CLASSES)][["waferMap", "lotName", "label"]].copy()
print("Labeled rows:", len(df))

print("Splitting by lot...")
splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
train_idx, val_idx = next(
    splitter.split(df, df["label"], groups=df["lotName"].astype(str))
)
train_df = df.iloc[train_idx]
val_df = df.iloc[val_idx]
del df
gc.collect()


def cap_per_class(frame, limit):
    parts = []
    for label in CLASSES:
        group = frame[frame["label"] == label]
        if len(group) > limit:
            group = group.sample(n=limit, random_state=42)
        if len(group):
            parts.append(group)
    return pd.concat(parts).sample(frac=1, random_state=42).reset_index(drop=True)


train_df = cap_per_class(train_df, MAX_PER_CLASS)
val_df = cap_per_class(val_df, 250)


def make_tensors(frame):
    x = np.zeros((len(frame), 1, SIZE, SIZE), dtype=np.float32)
    y = np.zeros(len(frame), dtype=np.int64)
    class_ids = {name: i for i, name in enumerate(CLASSES)}

    for i, row in enumerate(frame.itertuples(index=False)):
        wafer = np.asarray(row.waferMap, dtype=np.uint8)
        wafer = cv2.resize(
            wafer, (SIZE, SIZE), interpolation=cv2.INTER_NEAREST
        )
        x[i, 0] = wafer.astype(np.float32) / 2.0
        y[i] = class_ids[row.label]

    return torch.from_numpy(x), torch.from_numpy(y)


print("Preparing training maps...")
x_train, y_train = make_tensors(train_df)
print("Preparing validation maps...")
x_val, y_val = make_tensors(val_df)
del train_df, val_df
gc.collect()


class WaferCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        )
        self.pool = nn.AdaptiveAvgPool2d((4, 4))
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(64 * 4 * 4, 128),
            nn.ReLU(),
            nn.Dropout(0.25),
            nn.Linear(128, len(CLASSES)),
        )

    def forward(self, x):
        x = self.features(x)
        x = self.pool(x)
        return self.classifier(x)


counts = np.bincount(y_train.numpy(), minlength=len(CLASSES))
weights = len(y_train) / (len(CLASSES) * np.maximum(counts, 1))
class_weights = torch.tensor(weights, dtype=torch.float32)

loader = DataLoader(
    TensorDataset(x_train, y_train), batch_size=64, shuffle=True
)
model = WaferCNN()
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
loss_fn = nn.CrossEntropyLoss(weight=class_weights)

print("Training on CPU...")
for epoch in range(EPOCHS):
    model.train()
    total_loss = 0.0
    for xb, yb in loader:
        optimizer.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        optimizer.step()
        total_loss += loss.item()

    print(f"Epoch {epoch + 1}/{EPOCHS} - loss: {total_loss / len(loader):.4f}")


print("Validation report:")
model.eval()
with torch.no_grad():
    predictions = model(x_val).argmax(dim=1).numpy()

print(classification_report(
    y_val.numpy(),
    predictions,
    labels=list(range(len(CLASSES))),
    target_names=CLASSES,
    zero_division=0,
))

output_path = Path("models/wafer_cnn_model.pt")
output_path.parent.mkdir(parents=True, exist_ok=True)
torch.jit.script(model.eval()).save(str(output_path))
print("Saved model:", output_path)