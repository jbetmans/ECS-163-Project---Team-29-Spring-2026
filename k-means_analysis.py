# AI DISCLAIMER: This code was made with the help of AI.
"""
GTEx Gene Clustering — Elbow Method
-------------------------------------
Runs K-Means for a range of k values and plots inertia (within-cluster
sum of squares) to pick the optimal k visually.

Input:  GTEx_Analysis_2025-08-22_v11_RNASeQCv2.4.3_gene_median_tpm.gct
Output: elbow_plot.png  +  prints inertia table to console

Requirements: pandas, numpy, scikit-learn, matplotlib
"""

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# ── Config ─────────────────────────────────────────────────────────────────────

INPUT_FILE = "GTEx_Analysis_2025-08-22_v11_RNASeQCv2.4.3_gene_median_tpm.gct"
K_MIN      = 3
K_MAX      = 20 
RANDOM_STATE = 42

# ── Load & preprocess (same steps as main pipeline) ───────────────────────────

print("Loading data...")
df = pd.read_csv(INPUT_FILE, sep="\t", skiprows=2)

# All tissue columns (everything except Name and Description)
tissue_cols = [c for c in df.columns if c not in ("Name", "Description")]
expr = df[tissue_cols].values.astype(float)

print(f"  {len(df)} genes × {len(tissue_cols)} tissues loaded")

# Log-transform
log_expr = np.log1p(expr)

# Filter low-expression genes (max TPM < 1 across all tissues)
max_expr = expr.max(axis=1)
keep_mask = max_expr >= 1.0
log_expr_filtered = log_expr[keep_mask]
print(f"  {keep_mask.sum()} genes kept after filtering (max TPM >= 1)")

# Z-score standardise
print("Standardising...")
scaler = StandardScaler()
X = scaler.fit_transform(log_expr_filtered)

# ── Elbow loop ─────────────────────────────────────────────────────────────────

k_values = list(range(K_MIN, K_MAX + 1))
inertias = []

print(f"\nRunning K-Means for k = {K_MIN} to {K_MAX}...")
print(f"{'k':>4}  {'Inertia':>14}  {'Drop from prev':>16}")
print("-" * 38)

for k in k_values:
    km = KMeans(n_clusters=k, random_state=RANDOM_STATE, n_init=10)
    km.fit(X)
    inertias.append(km.inertia_)

    if len(inertias) > 1:
        drop = inertias[-2] - inertias[-1]
        print(f"{k:>4}  {km.inertia_:>14.1f}  {drop:>16.1f}")
    else:
        print(f"{k:>4}  {km.inertia_:>14.1f}  {'—':>16}")

# ── Plot ───────────────────────────────────────────────────────────────────────

fig, axes = plt.subplots(1, 2, figsize=(13, 5))
fig.suptitle("K-Means Elbow Method — GTEx Gene Clustering", fontsize=14, fontweight="bold")

# Left: raw inertia
axes[0].plot(k_values, inertias, "o-", color="#2c7bb6", linewidth=2, markersize=6)
axes[0].set_xlabel("Number of clusters (k)", fontsize=12)
axes[0].set_ylabel("Inertia (WCSS)", fontsize=12)
axes[0].set_title("Inertia vs k")
axes[0].set_xticks(k_values)
axes[0].grid(True, alpha=0.3)

# Right: marginal drop in inertia (for help in determining where the elbow is)
drops = [inertias[i-1] - inertias[i] for i in range(1, len(inertias))]
axes[1].bar(k_values[1:], drops, color="#d7191c", alpha=0.75)
axes[1].set_xlabel("Number of clusters (k)", fontsize=12)
axes[1].set_ylabel("Drop in inertia from k−1", fontsize=12)
axes[1].set_title("Marginal gain of adding one more cluster")
axes[1].set_xticks(k_values[1:])
axes[1].grid(True, alpha=0.3, axis="y")

plt.tight_layout()
plt.savefig("elbow_plot.png", dpi=150, bbox_inches="tight")
print("\nPlot saved to elbow_plot.png")
plt.show()