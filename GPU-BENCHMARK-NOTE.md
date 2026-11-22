# GPU Benchmark Note — Week 1

**Date:** Week 1
**Developer:** Lakshay

## Observed Hardware

| Property | Value |
|---|---|
| GPU | NVIDIA GeForce RTX 2050 |
| VRAM | 4096 MB (4 GB) |
| Driver | 581.29 |
| CUDA (driver) | 13.0 |
| CUDA Toolkit | 12.4 (installed for nvcc/compilation) |
| PyTorch | 2.14.1+cu126 |
| Python | 3.11.9 (Windows native) |
| OS | Windows 11 Home Single Language 10.0.26300 |

## Shap-E Inference Benchmark

| Metric | Value |
|---|---|
| Model | openai/shap-e (300M params) |
| Prompt | "A wooden chair" |
| Seed | 42 |
| Quality | standard (64 steps) |
| Load time (cached) | ~3 s (first download: ~10 min, 3.28 GB) |
| Inference time | 21.12 s |
| Peak VRAM | 2258.4 MB (~2.26 GB) |
| VRAM headroom | ~1.8 GB (of 4 GB total) |
| Output mesh | 24,762 vertices, 49,524 faces |
| Vertex colors | R, G, B channels (textured) |
| Mesh quality | Watertight, manifold, 0 degenerate, 0 duplicate faces |

## Conclusion

Shap-E fits comfortably on the RTX 2050 (4 GB) with ~1.8 GB headroom. Inference completes in ~21 seconds for a standard-quality mesh. This satisfies the Week 1 milestone of proving GPU + model work.

## Storage

- All heavy artifacts (venv, model cache, work dir) are on E: drive
- C: drive: 0 GB used by project
- No WSL2 virtual disk (switched to Windows-native to save space)
"filePath">
E:\Infotact project\polygen-3d-asset-pipeline\GPU-BENCHMARK-NOTE.md