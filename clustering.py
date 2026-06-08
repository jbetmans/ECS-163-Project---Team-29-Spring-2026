# AI DISCLAIMER: This code was made with the help of AI.
"""
GTEx Gene Clustering — Export with Curated Names
--------------------------------------------------
Uses the k=8 clustering result and manually named cluster names
(based on Enrichr GO enrichment) to produce the final gtex_processed.json.

Input:  GTEx_Analysis_2025-08-22_v11_RNASeQCv2.4.3_gene_median_tpm.gct
Output: gtex_processed.json
        cluster_enrichment.txt

Requirements: pandas, numpy, scikit-learn
"""

import json
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# ── Config ─────────────────────────────────────────────────────────────────────

INPUT_FILE   = "GTEx_Analysis_2025-08-22_v11_RNASeQCv2.4.3_gene_median_tpm.gct"
OUTPUT_JSON  = "gtex_processed.json"
OUTPUT_ENRICH= "cluster_enrichment.txt"
N_CLUSTERS   = 8
RANDOM_STATE = 42

# ── Manually curated cluster names ─────────────────────────────────────────────
# Based on Enrichr GO Biological Process enrichment results.


CLUSTER_NAMES = {
    0: "Cell Defense & Stress Response",
    1: "Protein Synthesis",
    2: "Immune Response",
    3: "Hormonal & Developmental Regulation",
    4: "Protein Synthesis (Ribosomes)",
    5: "Muscle & Tissue Structure",
    6: "Metabolism",
    7: "Neuronal Signaling",
}

# ── Tissue -> Region mapping ───────────────────────────────────────────────────

TISSUE_TO_REGION = {
    # Brain & Nervous System
    "Brain_Amygdala":                                    "Brain & Nervous System",
    "Brain_Anterior_cingulate_cortex_BA24":              "Brain & Nervous System",
    "Brain_Caudate_basal_ganglia":                       "Brain & Nervous System",
    "Brain_Cerebellar_Hemisphere":                       "Brain & Nervous System",
    "Brain_Cerebellum":                                  "Brain & Nervous System",
    "Brain_Cortex":                                      "Brain & Nervous System",
    "Brain_Frontal_Cortex_BA9":                          "Brain & Nervous System",
    "Brain_Hippocampus":                                 "Brain & Nervous System",
    "Brain_Hypothalamus":                                "Brain & Nervous System",
    "Brain_Nucleus_accumbens_basal_ganglia":             "Brain & Nervous System",
    "Brain_Putamen_basal_ganglia":                       "Brain & Nervous System",
    "Brain_Spinal_cord_cervical_c-1":                    "Brain & Nervous System",
    "Brain_Substantia_nigra":                            "Brain & Nervous System",
    "Nerve_Tibial":                                      "Brain & Nervous System",
    # Heart & Vasculature
    "Heart_Atrial_Appendage":                            "Heart & Vasculature",
    "Heart_Left_Ventricle":                              "Heart & Vasculature",
    "Artery_Aorta":                                      "Heart & Vasculature",
    "Artery_Coronary":                                   "Heart & Vasculature",
    "Artery_Tibial":                                     "Heart & Vasculature",
    # Liver & Digestion
    "Liver":                                             "Liver & Digestion",
    "Liver_Hepatocyte":                                  "Liver & Digestion",
    "Liver_Mixed_Cell":                                  "Liver & Digestion",
    "Liver_Portal_Tract":                                "Liver & Digestion",
    "Stomach":                                           "Liver & Digestion",
    "Stomach_Mixed_Cell":                                "Liver & Digestion",
    "Stomach_Mucosa":                                    "Liver & Digestion",
    "Stomach_Muscularis":                                "Liver & Digestion",
    "Colon_Sigmoid":                                     "Liver & Digestion",
    "Colon_Transverse":                                  "Liver & Digestion",
    "Colon_Transverse_Mixed_Cell":                       "Liver & Digestion",
    "Colon_Transverse_Mucosa":                           "Liver & Digestion",
    "Colon_Transverse_Muscularis":                       "Liver & Digestion",
    "Esophagus_Gastroesophageal_Junction":               "Liver & Digestion",
    "Esophagus_Mucosa":                                  "Liver & Digestion",
    "Esophagus_Muscularis":                              "Liver & Digestion",
    "Small_Intestine_Terminal_Ileum":                    "Liver & Digestion",
    "Small_Intestine_Terminal_Ileum_Lymphoid_Aggregate": "Liver & Digestion",
    "Small_Intestine_Terminal_Ileum_Mixed_Cell":         "Liver & Digestion",
    "Pancreas":                                          "Liver & Digestion",
    "Pancreas_Acini":                                    "Liver & Digestion",
    "Pancreas_Islets":                                   "Liver & Digestion",
    "Pancreas_Mixed_Cell":                               "Liver & Digestion",
    "Minor_Salivary_Gland":                              "Liver & Digestion",
    # Lung
    "Lung":                                              "Lung",
    # Kidney
    "Kidney_Cortex":                                     "Kidney",
    "Kidney_Medulla":                                    "Kidney",
    # Skin & Adipose
    "Skin_Not_Sun_Exposed_Suprapubic":                   "Skin & Adipose",
    "Skin_Sun_Exposed_Lower_leg":                        "Skin & Adipose",
    "Adipose_Subcutaneous":                              "Skin & Adipose",
    "Adipose_Visceral_Omentum":                          "Skin & Adipose",
    "Breast_Mammary_Tissue":                             "Skin & Adipose",
    # Muscle
    "Muscle_Skeletal":                                   "Muscle",
    # Reproductive
    "Ovary":                                             "Reproductive",
    "Uterus":                                            "Reproductive",
    "Vagina":                                            "Reproductive",
    "Fallopian_Tube":                                    "Reproductive",
    "Cervix_Ectocervix":                                 "Reproductive",
    "Cervix_Endocervix":                                 "Reproductive",
    "Testis":                                            "Reproductive",
    "Prostate":                                          "Reproductive",
    # Endocrine & Immune
    "Adrenal_Gland":                                     "Endocrine & Immune",
    "Thyroid":                                           "Endocrine & Immune",
    "Pituitary":                                         "Endocrine & Immune",
    "Spleen":                                            "Endocrine & Immune",
    "Whole_Blood":                                       "Endocrine & Immune",
    "Cells_Cultured_fibroblasts":                        "Endocrine & Immune",
    "Cells_EBV-transformed_lymphocytes":                 "Endocrine & Immune",
    # Bladder
    "Bladder":                                           "Bladder",
}

# ── 1. Load ────────────────────────────────────────────────────────────────────

print("[1/5] Loading GCT file...")
df = pd.read_csv(INPUT_FILE, sep="\t", skiprows=2)

tissue_cols  = [c for c in df.columns if c in TISSUE_TO_REGION]
gene_names   = df["Description"].values
expr         = df[tissue_cols].values.astype(float)
print(f"      {len(df):,} genes x {len(tissue_cols)} tissues")

# ── 2. Filter + transform ──────────────────────────────────────────────────────

print("[2/5] Filtering and log-transforming...")
log_expr     = np.log1p(expr)
keep_mask    = expr.max(axis=1) >= 1.0
log_expr_f   = log_expr[keep_mask]
gene_names_f = gene_names[keep_mask]
print(f"      {keep_mask.sum():,} genes kept")

# ── 3. Cluster ─────────────────────────────────────────────────────────────────

print(f"[3/5] Running K-Means (k={N_CLUSTERS})...")
scaler = StandardScaler()
X      = scaler.fit_transform(log_expr_f)
km     = KMeans(n_clusters=N_CLUSTERS, random_state=RANDOM_STATE, n_init=10)
labels = km.fit_predict(X)
print(f"      Inertia: {km.inertia_:.1f}")

# ── 4. Top genes per cluster (for JSON metadata) ───────────────────────────────

print("[4/5] Collecting top genes per cluster...")
cluster_top_genes = {}
for k in range(N_CLUSTERS):
    mask           = labels == k
    mean_in        = log_expr_f[mask].mean(axis=1)
    top_idx        = np.argsort(mean_in)[::-1][:10]
    top_genes      = gene_names_f[mask][top_idx]
    clean          = [g for g in top_genes if g and g != "." and not g.startswith("ENSG")]
    cluster_top_genes[k] = clean
    print(f"      Cluster {k} [{CLUSTER_NAMES[k]}]: {', '.join(clean[:5])}")

# ── 5. Aggregate and export ────────────────────────────────────────────────────

print("[5/5] Aggregating and exporting...")

agg_df               = pd.DataFrame(log_expr_f, columns=tissue_cols)
agg_df["cluster"]    = labels
tissue_cluster_mean  = agg_df.groupby("cluster")[tissue_cols].mean()

region_list    = sorted(set(TISSUE_TO_REGION.values()))
region_tissues = {r: [] for r in region_list}
for t, r in TISSUE_TO_REGION.items():
    if t in tissue_cols:
        region_tissues[r].append(t)

region_cluster_mean = {
    region: tissue_cluster_mean[tissues].mean(axis=1).to_dict()
    for region, tissues in region_tissues.items()
}

clusters_meta = [
    {
        "id":        k,
        "name":      CLUSTER_NAMES[k],
        "topGenes":  cluster_top_genes[k],
        "geneCount": int((labels == k).sum()),
    }
    for k in range(N_CLUSTERS)
]

region_data = [
    {
        "region": region,
        "clusters": [
            {
                "clusterId":   k,
                "clusterName": CLUSTER_NAMES[k],
                "value":       round(float(region_cluster_mean[region].get(k, 0)), 4),
            }
            for k in range(N_CLUSTERS)
        ],
    }
    for region in region_list
]

tissue_data = [
    {
        "tissue":  tissue,
        "region":  TISSUE_TO_REGION[tissue],
        "clusters": [
            {
                "clusterId":   k,
                "clusterName": CLUSTER_NAMES[k],
                "value":       round(float(tissue_cluster_mean.at[k, tissue]), 4),
            }
            for k in range(N_CLUSTERS)
        ],
    }
    for tissue in tissue_cols
]

output = {
    "clusters":   clusters_meta,
    "regionData": region_data,
    "tissueData": tissue_data,
    "regions":    region_list,
    "tissues":    tissue_cols,
}

with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
    json.dump(output, f, indent=2)

# Write enrichment report using utf-8 to avoid Windows encoding issues
with open(OUTPUT_ENRICH, "w", encoding="utf-8") as f:
    f.write("GTEx Cluster Enrichment Report\n")
    f.write("=" * 60 + "\n\n")
    for k in range(N_CLUSTERS):
        f.write(f"Cluster {k}  ->  \"{CLUSTER_NAMES[k]}\"\n")
        f.write(f"Top genes: {', '.join(cluster_top_genes[k])}\n\n")

print(f"\nDone!")
print(f"  {OUTPUT_JSON}        <- load this in D3")
print(f"  {OUTPUT_ENRICH}  <- cluster summary for your report")
print()
print("Cluster summary:")
for k in range(N_CLUSTERS):
    print(f"  [{k}] {CLUSTER_NAMES[k]}  ({(labels == k).sum():,} genes)")