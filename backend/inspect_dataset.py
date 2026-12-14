import pickle
import numpy as np
import pandas as pd

class LegacyUnpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module.startswith("pandas.indexes"):
            module = module.replace("pandas.indexes", "pandas.core.indexes")
        return super().find_class(module, name)

with open("data/LSWMD.pkl", "rb") as f:
    df = LegacyUnpickler(f, encoding="latin1").load()

print("Shape:", df.shape)
print("Columns:", df.columns.tolist())

def clean_label(value):
    if value is None:
        return None
    arr = np.asarray(value)
    return str(arr.flat[0]) if arr.size else None

labels = df["failureType"].map(clean_label)
print("Label counts (None/NaN = unlabeled):")
print(labels.value_counts(dropna=False).to_string())