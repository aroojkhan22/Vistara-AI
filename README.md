# Vistara AI
Arooj Khan · Computer vision lab

Open dist/index.html in Chrome or Edge after extracting the ZIP. No server, API key or Python installation is needed for inference.

1. Start on the sneaker. Drag to rotate its pixel relief and switch to 2D to see the input.
2. Select Compare under Prediction, then Samples and choose another item. Alternatively drop two examples of the same kind into a fresh lab. Use Fashion for clothing and Digits for numbers.
3. Draw digit switches to the handwriting model after classification. Try a large 7.
4. Save report downloads a standalone HTML report. Open it and use Print to save a PDF. Models exports metrics as JSON.
5. History retains up to 30 resized inputs per model in local browser storage where supported. Clear history removes that list. Reload to reset the temporary comparison and current image.

## Scope
Inputs are 28 × 28 grayscale. Uploads are cropped by corner contrast and resized, so even a gallery image uploaded again can give different scores. Use one high-contrast silhouette on a plain background. The networks always pick from their own ten classes. Softmax scores are uncalibrated. Similarity uses cosine on 64 hidden activations across 80 labeled test examples per model. Labels in the gallery are ground truth. This small gallery is a demonstration, not a retrieval benchmark.

## Training and checks
Use Python 3.11 in a new virtual environment. From the project root run

    python -m pip install -r requirements.txt
    python train.py
    node test.cjs
    mlflow ui --backend-store-uri ./mlruns

Training downloads the datasets and replaces the v1 exports. Keep a copy or commit changes before retraining. Run python train.py fashion or python train.py digits to train one model. Each run tracks parameters, metrics and artifacts in a new local MLflow run. The original run IDs, weight hashes, validation curves, scores and confusion matrices are bundled in dist. The original machine-specific MLflow store is excluded. Checkpoints are PyTorch state dictionaries in models. Node 22 can run the parity tests without Python. CI checks the export hashes, confusion totals and logits against 160 PyTorch outputs.

Each model uses two stride-2 convolutions, ReLU, a 64-unit embedding and ten logits. AdamW, six epochs, 55,000 training and 5,000 validation examples per dataset. Final test accuracy on 10,000 separate examples each was 88.54% for Fashion-MNIST and 98.23% for MNIST. Results on phone photos and drawings can vary.

## Credits
Fashion-MNIST by Han Xiao, Kashif Rasul and Roland Vollgraf, Zalando Research. MNIST by Yann LeCun, Corinna Cortes and Christopher J.C. Burges. Data mirrors and checksums are in datasets.py. Gallery and examples are drawn from these datasets. See dist for Fashion-MNIST, Lucide and DM Sans license notices.
