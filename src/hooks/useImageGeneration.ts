import { useState, useEffect, useRef, useCallback } from 'react';
import { Txt2ImgWorkerClient } from 'web-txt2img';

export type GenerationStatus = 'idle' | 'loading_model' | 'generating' | 'success' | 'error';

export type Generation = {
  id: string;
  url: string;
  prompt: string;
  createdAt: number;
};

export function useImageGeneration() {
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [generations, setGenerations] = useState<Generation[]>([]);
  const clientRef = useRef<Txt2ImgWorkerClient | null>(null);

  const hasLoadedModel = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const client = Txt2ImgWorkerClient.createDefault();
      clientRef.current = client;

      client.detect().then((caps: any) => {
          if (!caps.webgpu) {
              setError("Seu navegador não suporta WebGPU, que é necessário para gerar imagens localmente.");
              setStatus("error");
          }
      }).catch((err: any) => {
          console.warn("Failed to detect WebGPU support", err);
      });
    }
  }, []);

  const generateImage = useCallback(async (prompt: string) => {
    if (!clientRef.current) return;
    const client = clientRef.current;
    
    // Reset state before new generation
    setStatus('idle');
    setProgress(0);
    setError(null);
    // Remove object URL revoke so history items don't break
    // if (imageUrl) {
    //   URL.revokeObjectURL(imageUrl);
    //   setImageUrl(null);
    // }

    try {
      if (!hasLoadedModel.current) {
        setStatus('loading_model');
        
        const loadResult = await client.load('sd-turbo', {
          backendPreference: ['webgpu']
        }, (p: any) => {
          if (p.pct !== undefined) {
             setProgress(p.pct * 100);
          }
        });

        // If the model was already loaded (e.g. from a previous hot reload), we can proceed.
        const isAlreadyLoadedError = !loadResult.ok && loadResult.message?.includes('already loaded');

        if (!loadResult.ok && !isAlreadyLoadedError) {
          setStatus('error');
          setError(loadResult.message || loadResult.reason || "Falha ao carregar o modelo de IA.");
          return;
        }

        hasLoadedModel.current = true;
      }

      setStatus('generating');
      setProgress(0);

      const { promise } = client.generate({
        prompt,
        seed: Math.floor(Math.random() * 1000000)
      }, (event: any) => {
        if (event.pct !== undefined) {
          setProgress(event.pct * 100);
        }
      });

      const result = await promise;
      
      if (result.ok) {
        setStatus('success');
        const newUrl = URL.createObjectURL(result.blob);
        setImageUrl(newUrl);
        setGenerations(prev => [
          {
            id: Math.random().toString(36).substring(2, 9),
            url: newUrl,
            prompt,
            createdAt: Date.now()
          },
          ...prev
        ]);
      } else {
        setStatus('error');
        setError(result.message || result.reason || "Erro desconhecido ao gerar a imagem");
      }
    } catch (err: any) {
      setStatus('error');
      setError(err.message || "Falha na geração da imagem");
    }
  }, [imageUrl]);

  return {
    status,
    progress,
    error,
    imageUrl,
    generations,
    generateImage
  };
}
