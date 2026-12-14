import pickle
from pathlib import Path

import cv2
import numpy as np
import pandas as pd


class LegacyUnpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module.startswith("pandas.indexes"):
            module = module.replace("pandas.indexes", "pandas.core.indexes")
        return super().find_class(module, name)


def clean_label(value):
    if value is None:
        return None
    arr = np.asarray(value)
    return str(arr.flat[0]) if arr.size else None


print("Loading dataset...")
with open("data/LSWMD.pkl", "rb") as f:
    df = LegacyUnpickler(f, encoding="latin1").load()

labels = df["failureType"].map(clean_label)
wafer = np.asarray(
    df.loc[labels == "Edge-Ring", "waferMap"].iloc[0],
    dtype=np.uint8,
)

image = np.zeros(wafer.shape, dtype=np.uint8)
image[wafer == 1] = 128
image[wafer == 2] = 255

output = Path("data/sample_edge_ring.png")
if not cv2.imwrite(str(output), image):
    raise RuntimeError("PNG save aagala.")

print("Saved:", output.resolve())