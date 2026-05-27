"use client";

import { useState } from "react";
import { useImageGeneration } from "@/hooks/useImageGeneration";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ImageIcon, Wand2, Loader2, AlertCircle, DownloadCloud, CheckCircle2 } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { ImageActions } from "@/components/image-actions";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const { status, progress, error, imageUrl, generations, generateImage } = useImageGeneration();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    generateImage(prompt);
  };

  const isGenerating = status === 'generating';
  const isLoadingModel = status === 'loading_model';
  const isBusy = isGenerating || isLoadingModel;

  return (
    <main className="min-h-screen relative flex flex-col items-center p-4 sm:p-8 bg-background overflow-x-hidden py-12">
      <div className="fixed top-4 right-4 z-50">
        <ModeToggle />
      </div>
      
      {/* Abstract Background Effects */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      
      <div className="w-full max-w-2xl z-10 flex flex-col gap-8 my-auto">
        <Card className="w-full shadow-2xl border-muted/50 backdrop-blur-sm bg-card/80 relative">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        <CardHeader className="text-center space-y-3 pb-8 pt-8">
          <CardTitle className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent">
            Local Text-to-Image
          </CardTitle>
          <CardDescription className="text-base max-w-lg mx-auto">
            Experience private, lightning-fast image generation directly in your browser. Powered by 1-step diffusion.
          </CardDescription>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Badge variant="outline" className="bg-background/50 border-primary/20 text-xs text-foreground/80 font-medium">Model: SD-Turbo</Badge>
            <Badge variant="outline" className="bg-background/50 border-primary/20 text-xs text-foreground/80 font-medium">Size: ~2.3GB</Badge>
            <Badge variant="outline" className="bg-background/50 border-primary/20 text-xs text-foreground/80 font-medium">Backend: WebGPU</Badge>
            <Badge variant="outline" className="bg-background/50 border-primary/20 text-xs text-foreground/80 font-medium">Resolution: 512x512</Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-8">
          {/* Input Form */}
          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
            <Input
              type="text"
              placeholder="A cute cat playing with a red ball..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isBusy}
              className="flex-1 text-base h-12"
            />
            <Button 
              type="submit" 
              disabled={isBusy || !prompt.trim()} 
              className="h-12 px-8 shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-br from-primary to-primary/80"
            >
              {isBusy ? (
                <>
                  <Loader2 data-icon="inline-start" className="animate-spin" />
                  Please wait
                </>
              ) : (
                <>
                  <Wand2 data-icon="inline-start" />
                  Generate
                </>
              )}
            </Button>
          </form>

          {/* Status Badge */}
          <div className="flex justify-center">
            {status === 'success' && (
              <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Generation Complete
              </Badge>
            )}
            {isLoadingModel && (
              <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1">
                <DownloadCloud className="w-3.5 h-3.5 animate-pulse" />
                Downloading Model
              </Badge>
            )}
            {isGenerating && (
              <Badge variant="default" className="flex items-center gap-1.5 px-3 py-1">
                <Wand2 className="w-3.5 h-3.5 animate-pulse" />
                Generating
              </Badge>
            )}
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Image Preview Area */}
          <div className="group relative w-full max-w-md mx-auto min-h-[300px] h-auto rounded-2xl overflow-hidden border-2 border-dashed border-muted-foreground/20 bg-muted/10 hover:border-primary/50 transition-colors duration-500 flex flex-col items-center justify-center">
            {status === 'idle' && !imageUrl && (
              <div className="text-muted-foreground flex flex-col items-center gap-3 p-8 text-center transition-transform duration-500 group-hover:scale-105">
                <div className="p-4 rounded-full bg-muted/50 ring-1 ring-muted-foreground/10">
                  <ImageIcon className="w-10 h-10 opacity-70" />
                </div>
                <p className="font-medium">Enter a prompt to generate an image</p>
              </div>
            )}

            {isBusy && (
              <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <div className="space-y-2 w-full max-w-xs">
                  <p className="font-medium text-sm">
                    {isLoadingModel ? 'Loading SD-Turbo model to GPU (~2.3GB)...' : 'Running 1-Step Diffusion Inference...'}
                  </p>
                  <Progress value={progress} className="h-2 w-full" />
                  <p className="text-xs text-muted-foreground">{Math.round(progress)}%</p>
                </div>
              </div>
            )}

            {(isBusy || (status === 'success' && !imageUrl)) && (
              <Skeleton className="absolute inset-0 w-full h-full min-h-[300px]" />
            )}

            {imageUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={imageUrl} 
                  alt={prompt} 
                  className={`w-full h-auto transition-opacity duration-500 ${isBusy ? 'opacity-30' : 'opacity-100'}`}
                />
                {!isBusy && status === 'success' && (
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                    <ImageActions url={imageUrl} prompt={prompt} />
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
        
        <CardFooter className="justify-center pt-2 pb-6">
          <p className="text-xs text-muted-foreground text-center">
            First generation takes longer to download the ~2.3GB WebGPU model. Subsequent generations are near instant.
          </p>
        </CardFooter>
      </Card>

      {generations.length > 0 && (
        <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-2 mb-4 px-1">
            <ImageIcon className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-bold tracking-tight">Generation History</h3>
            <Badge variant="secondary" className="ml-auto rounded-full bg-primary/10 text-primary border-primary/20">
              {generations.length} {generations.length === 1 ? 'image' : 'images'}
            </Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {generations.map((g) => (
              <div key={g.id} className="group relative aspect-square rounded-2xl overflow-hidden border border-muted/50 bg-muted/20 shadow-sm hover:shadow-md transition-all duration-300">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={g.url} 
                  alt={g.prompt} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                  <ImageActions url={g.url} prompt={g.prompt} />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 via-background/80 to-transparent p-4 pt-12 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
                  <p className="text-xs text-foreground/90 line-clamp-2 font-medium">{g.prompt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </main>
  );
}
