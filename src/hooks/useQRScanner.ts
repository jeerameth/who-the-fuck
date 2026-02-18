import { useState, useCallback, useRef, useEffect } from 'react';
import jsQR from 'jsqr';

interface QRScannerOptions {
  scanInterval?: number;
  onDetect?: (url: string) => void;
}

export function useQRScanner(options: QRScannerOptions = {}) {
  const { scanInterval = 200, onDetect } = options;
  const [detectedUrl, setDetectedUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  const scanFrame = useCallback((video: HTMLVideoElement) => {
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth',
    });

    if (code?.data) {
      return code.data;
    }

    return null;
  }, []);

  const startScanning = useCallback((video: HTMLVideoElement) => {
    if (intervalRef.current) return;
    
    setIsScanning(true);
    
    intervalRef.current = window.setInterval(() => {
      const url = scanFrame(video);
      
      if (url && url !== detectedUrl) {
        setDetectedUrl(url);
        onDetect?.(url);
      }
    }, scanInterval);
  }, [scanFrame, scanInterval, detectedUrl, onDetect]);

  const stopScanning = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const clearDetection = useCallback(() => {
    setDetectedUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);

  return {
    detectedUrl,
    isScanning,
    startScanning,
    stopScanning,
    clearDetection,
  };
}
