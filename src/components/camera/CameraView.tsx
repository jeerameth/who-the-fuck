import { useRef, useCallback, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Users, Image } from 'lucide-react';
import { useQRScanner } from '@/hooks/useQRScanner';
import { useHaptic } from '@/hooks/useHaptic';
import { useWakeLock } from '@/hooks/useWakeLock';
import { Reticle } from './Reticle';
import { ShutterButton } from './ShutterButton';
import { LastContactPill } from './LastContactPill';
import { FloatingButton } from './FloatingButton';
import { LinkFoundPill } from './LinkFoundPill';
import { ContextSheet } from '../context/ContextSheet';
import { NetworkDirectory } from '../network/NetworkDirectory';
import { Contact } from '@/types/contact';

interface CameraViewProps {
  lastContact: Contact | null;
  onCapture: (imageData: string, linkedinUrl: string | null, note: string) => Promise<void>;
  onOpenDirectory: () => void;
  onLogout: () => void;
}

export function CameraView({ lastContact, onCapture, onOpenDirectory, onLogout }: CameraViewProps) {
  const webcamRef = useRef<Webcam>(null);
  const { success: hapticSuccess, mediumTap } = useHaptic();
  const { requestWakeLock } = useWakeLock();
  
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [detectedLink, setDetectedLink] = useState<string | null>(null);
  const [qrDetected, setQrDetected] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const { detectedUrl, startScanning, stopScanning, clearDetection } = useQRScanner({
    scanInterval: 200,
    onDetect: (url) => {
      if (!qrDetected) {
        setQrDetected(true);
        setDetectedLink(url);
        hapticSuccess();
        
        // Reset the detected state after 3 seconds if no capture
        setTimeout(() => {
          if (!isSheetOpen) {
            setQrDetected(false);
          }
        }, 3000);
      }
    },
  });

  // Request wake lock on mount
  useEffect(() => {
    requestWakeLock();
  }, [requestWakeLock]);

  // Start scanning when camera is ready
  useEffect(() => {
    if (isCameraReady && webcamRef.current?.video) {
      startScanning(webcamRef.current.video);
    }
    return () => stopScanning();
  }, [isCameraReady, startScanning, stopScanning]);

  const handleCapture = useCallback(() => {
    mediumTap();
    
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setCapturedImage(imageSrc);
        stopScanning();
        setIsSheetOpen(true);
      }
    }
  }, [mediumTap, stopScanning]);

  const handleSave = async (note: string) => {
    if (capturedImage) {
      await onCapture(capturedImage, detectedLink, note);
      handleReset();
    }
  };

  const handleReset = () => {
    setIsSheetOpen(false);
    setCapturedImage(null);
    setDetectedLink(null);
    setQrDetected(false);
    clearDetection();
    
    // Resume scanning
    if (webcamRef.current?.video && isCameraReady) {
      startScanning(webcamRef.current.video);
    }
  };

  const handleDirectoryOpen = () => {
    setIsDirectoryOpen(true);
    onOpenDirectory();
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* Camera feed */}
      <Webcam
        ref={webcamRef}
        audio={false}
        screenshotFormat="image/jpeg"
        screenshotQuality={0.8}
        videoConstraints={{
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        }}
        onUserMedia={() => setIsCameraReady(true)}
        className={`absolute inset-0 w-full h-full object-cover ${isSheetOpen ? 'blur-sm' : ''}`}
        style={{ transform: 'scaleX(1)' }}
      />

      {/* Frozen frame overlay when capturing */}
      {capturedImage && isSheetOpen && (
        <img 
          src={capturedImage} 
          alt="Captured" 
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Top overlay */}
      <div className="absolute top-0 left-0 right-0 safe-top px-4 pt-4 z-10">
        <div className="flex items-center justify-between">
          {/* Last Contact Pill */}
          <LastContactPill 
            contact={lastContact} 
            onClick={handleDirectoryOpen}
          />
          
          {/* Directory button */}
          <FloatingButton 
            icon={Users} 
            onClick={handleDirectoryOpen}
            label="Network"
          />
        </div>
      </div>

      {/* Center Reticle */}
      <Reticle detected={qrDetected} />

      {/* Link Found Pill */}
      {qrDetected && !isSheetOpen && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-40 z-10 animate-scale-in">
          <LinkFoundPill url={detectedLink} />
        </div>
      )}

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 safe-bottom px-6 pb-8 z-10">
        <div className="flex items-center justify-between">
          {/* Gallery button */}
          <FloatingButton 
            icon={Image} 
            onClick={() => {}}
            label="Gallery"
          />
          
          {/* Shutter button */}
          <ShutterButton onClick={handleCapture} />
          
          {/* Spacer for alignment */}
          <div className="w-14" />
        </div>
      </div>

      {/* Context Sheet */}
      <ContextSheet
        isOpen={isSheetOpen}
        hasLinkedIn={!!detectedLink}
        onSave={handleSave}
        onRetake={handleReset}
      />

      {/* Network Directory */}
      <NetworkDirectory
        isOpen={isDirectoryOpen}
        onClose={() => setIsDirectoryOpen(false)}
        onLogout={onLogout}
      />
    </div>
  );
}
