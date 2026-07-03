import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, Upload, Check, RefreshCw, Trash2, Video, VideoOff, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfilePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string | null;
  onPhotoUpdate: (photoDataUrl: string | null) => void;
  currentPhoto: string | null;
}

export default function ProfilePhotoModal({
  isOpen,
  onClose,
  userEmail,
  onPhotoUpdate,
  currentPhoto
}: ProfilePhotoModalProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(currentPhoto);
  const [isDragging, setIsDragging] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize photo when currentPhoto changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setCapturedPhoto(currentPhoto);
      setCameraError(null);
    }
  }, [isOpen, currentPhoto]);

  // Clean up stream on close
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(false);
    
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Your browser does not support camera access or you are not using HTTPS.');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: 'user' },
        audio: false
      });

      setStream(mediaStream);
      setCameraActive(true);

      // Bind to video ref
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch((err) => {
          console.warn('Video playback interrupted:', err);
        });
      }
    } catch (err: any) {
      console.error('Error starting camera:', err);
      let errorMsg = 'Failed to access camera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = 'Camera access was denied. Please allow camera permissions in your browser or iframe settings.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = 'No camera device was detected on your system.';
      } else {
        errorMsg = err.message || errorMsg;
      }
      setCameraError(errorMsg);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // Set canvas dimensions equal to video display size
        const size = Math.min(video.videoWidth, video.videoHeight) || 400;
        canvas.width = size;
        canvas.height = size;

        // Crop center square
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;

        context.drawImage(
          video,
          sx, sy, size, size, // Source rect
          0, 0, size, size   // Destination rect
        );

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setCapturedPhoto(e.target.result as string);
        stopCamera();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSave = () => {
    if (userEmail) {
      onPhotoUpdate(capturedPhoto);
      onClose();
    }
  };

  const handleClear = () => {
    setCapturedPhoto(null);
    stopCamera();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      
      {/* Backdrop overlay */}
      <div 
        onClick={() => {
          stopCamera();
          onClose();
        }}
        className="fixed inset-0 bg-[#0a0d14]/70 backdrop-blur-md transition-opacity duration-300" 
        aria-hidden="true" 
      />

      {/* Modal Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}
        className="relative bg-white rounded-3xl text-left shadow-2xl overflow-hidden max-w-md w-full border border-slate-100/80 z-10 font-sans"
      >
        
        {/* Close button */}
        <button 
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 bg-[#f1f3f7] hover:bg-[#e2e8f0] text-[#555a64] hover:text-[#0a0d14] rounded-full transition-all duration-200 z-20 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content Wrapper */}
        <div className="p-6 sm:p-8">
          
          {/* Header */}
          <div className="text-center mb-6">
            <span className="font-display text-xl font-bold tracking-tight text-[#0a0d14] inline-flex items-center select-none mb-1 gap-2">
              <Camera className="w-5 h-5 text-[#5848ff]" />
              Profile Photo
            </span>
            <p className="text-xs text-[#8e95a5] font-medium leading-relaxed max-w-[280px] mx-auto">
              Take a snap with your camera or upload an image to personalize your profile
            </p>
          </div>

          {/* Core Interactive Area */}
          <div className="space-y-6">
            
            {/* Viewfinder / Preview Frame */}
            <div className="relative aspect-square w-full max-w-[280px] mx-auto bg-[#f1f3f7] rounded-3xl overflow-hidden border border-slate-200/60 flex flex-col items-center justify-center group shadow-inner">
              
              {/* Hidden Canvas for capture processing */}
              <canvas ref={canvasRef} className="hidden" />

              {/* 1. Live Camera Stream */}
              {cameraActive && !capturedPhoto && (
                <div className="absolute inset-0 w-full h-full">
                  <video 
                    ref={videoRef}
                    autoPlay 
                    playsInline 
                    muted
                    className="w-full h-full object-cover transform -scale-x-100"
                  />
                  
                  {/* Camera overlays / guidance circle */}
                  <div className="absolute inset-0 border-[24px] border-black/30 rounded-full pointer-events-none flex items-center justify-center">
                    <div className="w-full h-full rounded-full border border-dashed border-white/50" />
                  </div>
                </div>
              )}

              {/* 2. Freeze preview or existing photo */}
              {capturedPhoto && (
                <img 
                  src={capturedPhoto} 
                  alt="Captured Profile" 
                  className="w-full h-full object-cover"
                />
              )}

              {/* 3. Empty State / Drag and Drop Area */}
              {!cameraActive && !capturedPhoto && (
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all duration-300 ${
                    isDragging ? 'bg-[#5848ff]/10 scale-95' : 'hover:bg-[#f8fafc]'
                  }`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                  
                  <div className="p-3 bg-white shadow-sm rounded-2xl mb-3 text-slate-400 group-hover:text-[#5848ff] group-hover:scale-105 transition-all">
                    <Upload className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-[#0a0d14] block">
                    {isDragging ? 'Drop it here!' : 'Drag & drop image'}
                  </span>
                  <span className="text-[10px] text-[#8e95a5] mt-1 font-medium">
                    or click to browse from device
                  </span>
                </div>
              )}

              {/* Camera Error Message */}
              {cameraError && !cameraActive && !capturedPhoto && (
                <div className="absolute inset-x-4 bottom-4 bg-red-50 text-red-700 text-[10px] font-bold p-3 rounded-2xl border border-red-100 flex flex-col items-center text-center gap-1">
                  <span>⚠️ Camera Error:</span>
                  <span className="font-medium leading-normal">{cameraError}</span>
                </div>
              )}

            </div>

            {/* Control buttons under picture frame */}
            <div className="flex justify-center gap-3">
              
              {/* Camera toggle/retake button */}
              {!capturedPhoto ? (
                cameraActive ? (
                  <button
                    type="button"
                    onClick={handleCapture}
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-[#0a0d14] hover:bg-[#1a202c] text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 animate-pulse" />
                    <span>Take Picture</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-[#5848ff] rounded-full text-xs font-bold border border-indigo-100 transition-all active:scale-95 cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>Open Camera</span>
                  </button>
                )
              ) : (
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCapturedPhoto(null);
                      startCamera();
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-full text-xs font-semibold border border-slate-200 transition-all active:scale-95 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100/80 text-red-600 rounded-full text-xs font-semibold border border-red-100 transition-all active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}

              {/* Stop camera helper button */}
              {cameraActive && !capturedPhoto && (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="flex items-center justify-center p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors cursor-pointer"
                  title="Turn camera off"
                >
                  <VideoOff className="w-4 h-4" />
                </button>
              )}

            </div>

            {/* Save / Apply changes */}
            <div className="pt-4 border-t border-[#f1f3f7] flex gap-3">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="flex-1 bg-slate-100 hover:bg-[#e2e8f0] text-slate-700 py-3 rounded-xl text-xs font-bold text-center transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={capturedPhoto === currentPhoto}
                className="flex-1 bg-[#5848ff] hover:bg-[#4737eb] disabled:bg-slate-100 disabled:text-slate-400 text-white py-3 rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-98 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>

          </div>

        </div>

      </motion.div>

    </div>
  );
}
