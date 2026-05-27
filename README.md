# Local Text-to-Image Browser

Generate high-quality 512x512 images directly in your browser using AI. No backend servers, no API costs, and complete privacy. 

This project leverages **WebGPU**, the `web-txt2img` library, and the **SD-Turbo** model to perform 1-step stable diffusion inference entirely on the client side.

![Application Preview](https://via.placeholder.com/800x400?text=Local+Text-to-Image+App)

## 🌟 Features

- **100% Client-Side Inference:** All AI computations run locally in the browser.
- **Lightning Fast:** Uses SD-Turbo for single-step generation via WebGPU.
- **Background Processing:** Inference is isolated in a Web Worker, ensuring a smooth, non-blocking UI.
- **Premium Interface:** Built with Next.js 16, Tailwind CSS v4, and `shadcn/ui` for a dynamic and responsive glassmorphism aesthetic.
- **Smart Caching:** The ~2.3GB model is cached in the browser's IndexedDB after the first download.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- A modern browser with **WebGPU** support (e.g., Google Chrome 113+, Microsoft Edge).
- A dedicated GPU is highly recommended for generation speed.

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your WebGPU-enabled browser.

### Building for Production

To create an optimized production build:
```bash
npm run build
npm start
```

## 🧠 Technical Details & Troubleshooting

- **Model Download:** The very first generation will require downloading the SD-Turbo model (~2.3GB). Ensure you have a stable internet connection.
- **Loading Times:** Even after caching, transferring 2.3GB of weights from your SSD to the GPU memory takes between 5 to 15 seconds. The UI will show "Loading SD-Turbo model to GPU...".
- **Repetitive Downloads:** If the application seems to download the model from the internet every time you refresh, your browser may be hitting a `QuotaExceededError`. Browsers restrict local storage based on your available disk space. Ensure you have plenty of free space on your primary hard drive.

## 🛠️ Tech Stack

- [Next.js (App Router)](https://nextjs.org/)
- [web-txt2img](https://github.com/lacerbi/web-txt2img)
- [ONNX Runtime Web](https://onnxruntime.ai/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)

---

*Note: This project is a demonstration of edge AI capabilities on the web. The SD-Turbo model weights are fetched directly from Hugging Face's CDN by the `web-txt2img` library.*
