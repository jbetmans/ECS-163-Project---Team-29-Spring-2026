# GTEx Gene Expression Clustering Visualization

An interactive D3.js visualization of gene expression clusters derived from the GTEx bulk tissue RNA-seq dataset.

## Repository Structure

```
├── index.html                  # Main entry point for the visualization
├── main.js                     # D3.js visualization logic
├── clustering.py               # Clusters genes into k=8 groups, outputs JSON and enrichment summary
├── k-means_analysis.py         # Silhouette score analysis used to choose k
├── gtex_processed.json         # Processed dataset used by the visualization (generated)
├── cluster_enrichment.txt      # Top genes per cluster (generated)
├── elbow_plot.jpg              # Silhouette score plot (generated)
└── GTEx_Analysis_2025-08-22_v11_RNASeQCv2.4.3_gene_median_tpm.gct  # Raw dataset
```

## Installation

It should be noted that the only files required to run the visualization are `index.html`, `main.js`, and `gtex_processed.json`

**1. Download the dataset**

Download `GTEx_Analysis_2025-08-22_v11_RNASeQCv2.4.3_gene_median_tpm.gct` from the [GTEx Portal](https://www.gtexportal.org/home/downloads/adult-gtex/bulk_tissue_expression) and place it in the project root.

**2. Install Python dependencies**

```bash
pip install numpy pandas scikit-learn matplotlib
```

## Execution

**1. (Optional) Reproduce the k selection analysis**

```bash
python k-means_analysis.py
```

Outputs `elbow_plot.jpg` showing silhouette scores across values of k.

**2. Run clustering to generate the visualization data**

```bash
python clustering.py
```

Outputs `gtex_processed.json` and `cluster_enrichment.txt`.

**3. Launch the visualization**

Open `index.html` using the VS Code Live Server extension (right-click → *Open with Live Server*).