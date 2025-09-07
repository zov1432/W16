/**
 * CropEditor - Editor de recorte estilo TikTok con gestos táctiles
 * Permite recortar, escalar y rotar imágenes/videos con proporciones predefinidas
 */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGesture } from '@use-gesture/react';
import { 
  X, 
  RotateCcw, 
  Grid3X3, 
  Smartphone, 
  Square, 
  Monitor,
  Maximize,
  Check,
  ArrowLeft
} from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import { cn } from '../lib/utils';

const CropEditor = ({
  isOpen = false,
  onClose = () => {},
  onCropComplete = () => {},
  file = null,
  initialAspectRatio = 'free'
}) => {
  const { toast } = useToast();
  
  // Referencias
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  
  // Estados del editor
  const [imageData, setImageData] = useState(null);
  const [isVideoFile, setIsVideoFile] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [selectedRatio, setSelectedRatio] = useState(initialAspectRatio);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Estados de transformación
  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0
  });
  
  // Proporciones predefinidas
  const aspectRatios = [
    { id: 'tiktok', name: 'TikTok', ratio: 9/16, icon: Smartphone, label: '9:16' },
    { id: 'instagram', name: 'Instagram', ratio: 1, icon: Square, label: '1:1' },
    { id: 'youtube', name: 'YouTube', ratio: 16/9, icon: Monitor, label: '16:9' },
    { id: 'free', name: 'Libre', ratio: null, icon: Maximize, label: 'Libre' }
  ];

  // Cargar archivo cuando se abre el editor
  useEffect(() => {
    if (isOpen && file) {
      loadFile(file);
    }
  }, [isOpen, file]);

  // Cargar archivo (imagen o video)
  const loadFile = async (file) => {
    const isVideo = file.type.startsWith('video/');
    setIsVideoFile(isVideo);
    
    if (isVideo) {
      // Para videos, generar thumbnail del primer frame
      const videoElement = document.createElement('video');
      videoElement.src = URL.createObjectURL(file);
      videoElement.muted = true;
      
      videoElement.addEventListener('loadeddata', () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        
        videoElement.currentTime = 0.1; // Obtener frame a 0.1 segundos
        
        videoElement.addEventListener('seeked', () => {
          ctx.drawImage(videoElement, 0, 0);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          
          setImageData({
            src: dataUrl,
            width: canvas.width,
            height: canvas.height,
            originalFile: file
          });
          
          // Limpiar
          URL.revokeObjectURL(videoElement.src);
        });
      });
    } else {
      // Para imágenes, cargar directamente
      const img = new Image();
      img.onload = () => {
        setImageData({
          src: img.src,
          width: img.naturalWidth,
          height: img.naturalHeight,
          originalFile: file
        });
      };
      img.src = URL.createObjectURL(file);
    }

    // Resetear transformación
    setTransform({ x: 0, y: 0, scale: 1, rotation: 0 });
  };

  // Configurar gestos táctiles
  const bind = useGesture(
    {
      onDrag: ({ offset: [x, y], first, memo = transform }) => {
        if (first) {
          return { x: memo.x, y: memo.y };
        }
        
        setTransform(prev => ({
          ...prev,
          x: memo.x + x,
          y: memo.y + y
        }));
        
        return memo;
      },
      
      onPinch: ({ offset: [scale], first, memo = transform }) => {
        if (first) {
          return { scale: memo.scale };
        }
        
        const newScale = Math.max(0.5, Math.min(3, memo.scale * scale));
        
        setTransform(prev => ({
          ...prev,
          scale: newScale
        }));
        
        return memo;
      },
      
      onWheel: ({ delta: [, dy] }) => {
        const scaleChange = -dy * 0.01;
        const newScale = Math.max(0.5, Math.min(3, transform.scale + scaleChange));
        
        setTransform(prev => ({
          ...prev,
          scale: newScale
        }));
      }
    },
    {
      drag: { 
        filterTaps: true,
        bounds: { left: -200, right: 200, top: -200, bottom: 200 }
      },
      pinch: { 
        scaleBounds: { min: 0.5, max: 3 },
        rubberband: true
      }
    }
  );

  // Manejar rotación libre (simulada con botón por ahora)
  const handleRotate = () => {
    setTransform(prev => ({
      ...prev,
      rotation: prev.rotation + 90
    }));
  };

  // Resetear transformación
  const handleReset = () => {
    setTransform({ x: 0, y: 0, scale: 1, rotation: 0 });
  };

  // Cambiar proporción
  const handleAspectRatioChange = (ratioId) => {
    setSelectedRatio(ratioId);
  };

  // Obtener dimensiones del área de recorte
  const getCropDimensions = () => {
    if (!containerRef.current) return { width: 300, height: 300 };
    
    const container = containerRef.current.getBoundingClientRect();
    const containerWidth = container.width - 40; // padding
    const containerHeight = container.height - 200; // espacio para controles
    
    const selectedAspectRatio = aspectRatios.find(r => r.id === selectedRatio);
    
    if (!selectedAspectRatio || !selectedAspectRatio.ratio) {
      // Proporción libre - usar dimensiones del contenedor
      return {
        width: Math.min(containerWidth, 400),
        height: Math.min(containerHeight, 400)
      };
    }
    
    const ratio = selectedAspectRatio.ratio;
    let width, height;
    
    if (ratio > 1) {
      // Horizontal (ej. YouTube 16:9)
      width = Math.min(containerWidth, 400);
      height = width / ratio;
    } else {
      // Vertical o cuadrado
      height = Math.min(containerHeight, 400);
      width = height * ratio;
    }
    
    return { width, height };
  };

  // Procesar y recortar imagen
  const processImage = async () => {
    if (!imageData) return null;
    
    setIsProcessing(true);
    
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = imageRef.current;
      
      const cropDimensions = getCropDimensions();
      
      // Configurar canvas con dimensiones finales
      canvas.width = cropDimensions.width;
      canvas.height = cropDimensions.height;
      
      // Limpiar canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Aplicar transformaciones
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((transform.rotation * Math.PI) / 180);
      ctx.scale(transform.scale, transform.scale);
      ctx.translate(-canvas.width / 2 + transform.x, -canvas.height / 2 + transform.y);
      
      // Dibujar imagen
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      
      // Convertir a blob
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg', 0.9);
      });
      
    } catch (error) {
      console.error('Error processing image:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  // Confirmar recorte
  const handleConfirm = async () => {
    try {
      const croppedBlob = await processImage();
      
      if (croppedBlob) {
        // Crear archivo procesado
        const processedFile = new File(
          [croppedBlob], 
          `cropped_${imageData.originalFile.name}`,
          { type: 'image/jpeg' }
        );
        
        onCropComplete(processedFile, imageData.originalFile);
        
        toast({
          title: "¡Imagen recortada!",
          description: "Tu imagen ha sido procesada exitosamente",
        });
      }
    } catch (error) {
      toast({
        title: "Error al procesar",
        description: "No se pudo procesar la imagen. Intenta de nuevo.",
        variant: "destructive",
      });
    }
  };

  // Cancelar edición
  const handleCancel = () => {
    setImageData(null);
    setTransform({ x: 0, y: 0, scale: 1, rotation: 0 });
    onClose();
  };

  const cropDimensions = getCropDimensions();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
        >
          <div
            ref={containerRef}
            className="w-full max-w-4xl h-full max-h-[90vh] bg-white rounded-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  className="w-10 h-10 p-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl font-bold">Editar imagen</h2>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowGrid(!showGrid)}
                  className={cn(
                    "w-10 h-10 p-0",
                    showGrid && "bg-gray-100"
                  )}
                >
                  <Grid3X3 className="w-5 h-5" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRotate}
                  className="w-10 h-10 p-0"
                >
                  <RotateCcw className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Área de edición */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-hidden">
              {imageData && (
                <>
                  {/* Área de preview/recorte */}
                  <div
                    className="relative bg-gray-900 rounded-lg overflow-hidden mb-6"
                    style={{
                      width: cropDimensions.width,
                      height: cropDimensions.height
                    }}
                  >
                    {/* Imagen */}
                    <div
                      {...bind()}
                      className="absolute inset-0 cursor-move touch-none"
                      style={{
                        transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${transform.rotation}deg)`,
                        transformOrigin: 'center'
                      }}
                    >
                      <img
                        ref={imageRef}
                        src={imageData.src}
                        alt="Crop preview"
                        className="w-full h-full object-cover user-select-none"
                        draggable={false}
                      />
                    </div>

                    {/* Cuadrícula regla de tercios */}
                    {showGrid && (
                      <div className="absolute inset-0 pointer-events-none">
                        {/* Líneas verticales */}
                        <div className="absolute left-1/3 top-0 w-px h-full bg-white opacity-30" />
                        <div className="absolute left-2/3 top-0 w-px h-full bg-white opacity-30" />
                        {/* Líneas horizontales */}
                        <div className="absolute top-1/3 left-0 w-full h-px bg-white opacity-30" />
                        <div className="absolute top-2/3 left-0 w-full h-px bg-white opacity-30" />
                      </div>
                    )}

                    {/* Borde del área de recorte */}
                    <div className="absolute inset-0 border-2 border-white rounded-lg pointer-events-none" />
                  </div>

                  {/* Proporciones */}
                  <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
                    {aspectRatios.map((ratio) => {
                      const Icon = ratio.icon;
                      const isSelected = selectedRatio === ratio.id;
                      
                      return (
                        <Button
                          key={ratio.id}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleAspectRatioChange(ratio.id)}
                          className="flex items-center gap-2 whitespace-nowrap"
                        >
                          <Icon className="w-4 h-4" />
                          <span>{ratio.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Footer - Controles */}
            <div className="flex items-center justify-between p-4 border-t bg-gray-50">
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={isProcessing}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Resetear
              </Button>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isProcessing}
                >
                  Cancelar
                </Button>
                
                <Button
                  onClick={handleConfirm}
                  disabled={isProcessing || !imageData}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Confirmar
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Canvas oculto para procesamiento */}
          <canvas
            ref={canvasRef}
            className="hidden"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CropEditor;