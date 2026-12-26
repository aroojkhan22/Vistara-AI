<div align="center">

# ◈ VISTARA AI

[![Live Demo](https://img.shields.io/badge/%E2%96%B6%20Live%20Demo-53E2C0?style=for-the-badge)](https://vistara-ai-nine.vercel.app/)

### COMPUTER VISION LABORATORY

*An interactive exploration of machine perception.*

![PyTorch](https://img.shields.io/badge/PyTorch-0D1117?style=for-the-badge&logo=pytorch&logoColor=55EFC4)
![Python](https://img.shields.io/badge/Python-0D1117?style=for-the-badge&logo=python&logoColor=55EFC4)
![MLflow](https://img.shields.io/badge/MLflow-0D1117?style=for-the-badge&logo=mlflow&logoColor=55EFC4)

![MNIST](https://img.shields.io/badge/MNIST-98.23%25-55EFC4?style=for-the-badge)
![Fashion](https://img.shields.io/badge/Fashion_MNIST-88.54%25-55EFC4?style=for-the-badge)

</div>

![Vision Laboratory](vistara.jpg)

## What does a neural network see?

Vistara brings two trained convolutional neural networks into an
interactive browser environment.

Draw a number, upload a fashion image, explore its pixel structure
and inspect how the model interprets the input.

All inference runs locally in the browser.

---

## Experiment 01 — Handwritten digit recognition

| Property | Configuration |
|---|---|
| Dataset | MNIST |
| Input | 28 × 28 grayscale |
| Classes | 10 |
| Test samples | 10,000 |
| Test accuracy | **98.23%** |

Draw any digit from 0 to 9 and inspect the predicted class,
confidence distribution and visually similar examples.

## Experiment 02 — Fashion classification

| Property | Configuration |
|---|---|
| Dataset | Fashion-MNIST |
| Input | 28 × 28 grayscale |
| Classes | 10 |
| Test samples | 10,000 |
| Test accuracy | **88.54%** |

The classifier recognizes ten fashion categories, including
sneakers, dresses, shirts, bags and ankle boots.

## Neural architecture

```mermaid
flowchart TD
    A[28 x 28 Input] --> B[Convolution + ReLU]
    B --> C[Convolution + ReLU]
    C --> D[64-Dimensional Embedding]
    D --> E[10 Output Logits]
    E --> F[Softmax Scores]
    D --> G[Cosine Similarity]
    G --> H[Nearest Examples]

    style D fill:#55EFC4,color:#111
    style F fill:#55EFC4,color:#111
    style H fill:#55EFC4,color:#111
```

## Training configuration

| Parameter | Value |
|---|---|
| Framework | PyTorch |
| Optimizer | AdamW |
| Epochs | 6 |
| Training samples | 55,000 per dataset |
| Validation samples | 5,000 per dataset |
| Embedding size | 64 |
| Experiment tracking | MLflow |

## Explore the laboratory

### ◇ Vision Lab

Upload an image or draw a handwritten digit.
Rotate its pixel representation and switch between 2D and 3D.

### ◇ Compare

Place two inputs side by side and investigate differences
between their predicted classes and confidence scores.

### ◇ Similarity Search

Explore neighboring examples using cosine similarity between
learned feature representations.

### ◇ History

Revisit previous classifications stored in the current browser.

### ◇ Models

Explore model performance, training information and exportable
evaluation metrics.

---

## Reproduce the experiments

### Browser inference

Open `dist/index.html` in Chrome or Edge.

### Train the models

Use Python 3.11 in a dedicated virtual environment.

```bash
python -m pip install -r requirements.txt
python train.py
```

Train an individual model.

```bash
python train.py fashion
python train.py digits
```

### Explore experiment tracking

```bash
mlflow ui --backend-store-uri ./mlruns
```

### Verify inference consistency

```bash
node test.cjs
```

The parity tests compare JavaScript inference against reference
PyTorch outputs across 160 examples.

## Model limitations

The models operate on predefined classes and low-resolution
grayscale images. Real-world photographs may produce lower
accuracy than benchmark images.

Softmax confidence scores are uncalibrated.

## Research resources

- [Training pipeline](train.py)
- [Dataset preparation](datasets.py)
- [Model checkpoints](models/)
- [Inference validation](test.cjs)

## Dataset credits

Fashion-MNIST — Zalando Research  
MNIST — Yann LeCun, Corinna Cortes and Christopher J.C. Burges

---

<div align="center">

### Built with curiosity by Arooj Khan

Computer Vision • Deep Learning • Applied AI

[GitHub](https://github.com/aroojkhan22) / [Portfolio](https://arooj-portfolio-ivory.vercel.app/)

</div>
