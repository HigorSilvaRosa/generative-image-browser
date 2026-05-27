# Agent Context: Generative Image Browser

Welcome to the Generative Image Browser project! This file provides critical context and architectural rules to ensure consistency when modifying or extending this codebase.

## 🏗️ Architecture & Stack

- **Framework:** Next.js (App Router, Next.js 16+)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (v4) + `shadcn/ui`
- **Icons:** `lucide-react`
- **AI Inference:** 100% Client-Side via WebGPU using `web-txt2img`

## 🧠 AI Engine Rules (CRITICAL)

1. **NO Server-Side AI:** The core premise of this application is that AI inference must run entirely in the browser. Do not add server actions or API routes (`/api`) to process images or run models.
2. **WebGPU Library:** We use the `web-txt2img` npm package for diffusion inference. 
   - **DO NOT** attempt to use `@huggingface/transformers` for the `text-to-image` pipeline, as it is not natively supported in their generic `pipeline()` API.
3. **Target Model:** The application utilizes `sd-turbo` via WebGPU. 
   - *Note: The model is large (~2.3GB) and is downloaded directly to the browser's IndexedDB cache on first run.*
4. **Worker Client:** The Web Worker logic is completely abstracted by `web-txt2img`'s `Txt2ImgWorkerClient`. You do not need to manage raw `postMessage` or worker instantiation.
5. **State Management:** All AI state is managed by the custom `useImageGeneration` hook (`src/hooks/useImageGeneration.ts`). 
   - *CRITICAL:* The hook explicitly tracks whether the model is loaded using a `useRef (hasLoadedModel)`. React fast-refresh or concurrent renders can cause `.load()` to fire twice, which makes `web-txt2img` throw an 'already loaded' error. The hook correctly catches and ignores this specific error.
6. **Caching & Loading Behavior:**
   - Loading 2.3GB of weights from the local browser cache (SSD) to WebGPU RAM takes 5-15 seconds. Ensure the UI clearly communicates this is a 'loading' phase, not necessarily a network download.
   - If the user experiences repetitive full network downloads, it is likely due to Chrome's `QuotaExceededError` rejecting the 2.3GB cache save due to insufficient disk space.

## 🎨 UI/UX Guidelines

- **Premium Feel:** The UI is designed to feel high-end and dynamic. Maintain the abstract backgrounds, smooth micro-animations (`transition-all`, `duration-500`, hover states), and glassmorphism effects (`backdrop-blur-sm`, `bg-card/80`).
- **Shadcn/ui:** When adding new components, prioritize using the existing `shadcn/ui` registry. If a new component is needed, ensure it aligns with the current dark/premium theme.
- **Feedback:** Generating an image takes time (especially the initial model download). The UI must always reflect the current state (idle, loading model, generating, success, error) with clear visual indicators (progress bars, spinners, alerts).

## 🛠️ Build & Development

- The project uses custom Webpack aliases in `next.config.ts` to bypass Node-native modules (`sharp`, `onnxruntime-node`) that clash with browser builds. Do not remove these aliases unless you are explicitly refactoring the AI engine.
- Always verify builds using `npm run build` as Next.js 16 strict typing can fail if WebGPU/worker types are mishandled.
