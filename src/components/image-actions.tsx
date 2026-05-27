import { useState, useEffect } from "react";
import { Download, Copy, Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageActionsProps {
  url: string;
  prompt: string;
  className?: string;
}

export function ImageActions({ url, prompt, className = "" }: ImageActionsProps) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      setCanShare(true);
    }
  }, []);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `${prompt.slice(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'generation'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopy = async () => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy image", err);
    }
  };

  const handleShare = async () => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], 'generation.png', { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'AI Generation',
          text: prompt,
          files: [file]
        });
      } else if (navigator.share) {
        // Fallback if canShare with files is not supported but share is
        await navigator.share({
          title: 'AI Generation',
          text: prompt,
          url: url // Some browsers might not like blob urls, but it's a fallback
        });
      }
    } catch (err) {
      console.error("Failed to share image", err);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button 
        variant="secondary" 
        size="icon" 
        className="h-9 w-9 rounded-full bg-background/60 backdrop-blur-md hover:bg-background/90 text-foreground shadow-sm" 
        onClick={handleDownload} 
        title="Download"
      >
        <Download className="h-4 w-4" />
      </Button>
      <Button 
        variant="secondary" 
        size="icon" 
        className="h-9 w-9 rounded-full bg-background/60 backdrop-blur-md hover:bg-background/90 text-foreground shadow-sm" 
        onClick={handleCopy} 
        title="Copy Image"
      >
        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
      </Button>
      {canShare && (
        <Button 
          variant="secondary" 
          size="icon" 
          className="h-9 w-9 rounded-full bg-background/60 backdrop-blur-md hover:bg-background/90 text-foreground shadow-sm" 
          onClick={handleShare} 
          title="Share"
        >
          <Share2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
