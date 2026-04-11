import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2,
  Download,
  X
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence, useDragControls } from "framer-motion";

export default function DocumentViewerModal({ 
  open, 
  onOpenChange, 
  documents = [], 
  initialIndex = 0 
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const dragControls = useDragControls();

  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
      resetView();
    }
  }, [open, initialIndex]);

  const resetView = () => {
    setScale(1);
    setRotate(0);
  };

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotate(prev => (prev + 90) % 360);

  const handlePrev = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : documents.length - 1));
    resetView();
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev < documents.length - 1 ? prev + 1 : 0));
    resetView();
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const currentDoc = documents[currentIndex];

  if (!currentDoc) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-none w-0 h-0 p-0 border-none bg-transparent shadow-none [&>button]:hidden">
        <motion.div 
            drag={!isFullscreen}
            dragMomentum={false}
            dragListener={false}
            dragControls={dragControls}
            style={{ 
                position: 'fixed',
                top: isFullscreen ? 0 : '10%',
                left: isFullscreen ? 0 : '15%',
                width: isFullscreen ? '100vw' : '70vw',
                height: isFullscreen ? '100vh' : '80vh',
                zIndex: 50,
            }}
            onPointerDown={(e) => {
              if (!isFullscreen && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'IMG' && e.target.tagName !== 'A') {
                dragControls.start(e);
              }
            }}
            className={`bg-gray-900 overflow-hidden flex flex-col p-0 shadow-2xl transition-all duration-300 border border-gray-700 ${isFullscreen ? 'rounded-none' : 'rounded-[2rem]'}`}
        >
            {/* Header Control Bar */}
            <div 
                className="bg-gray-800/95 backdrop-blur-md p-5 flex items-center justify-between border-b border-gray-800 z-30 select-none"
            >
              <div className="flex flex-col">
                <DialogTitle className="text-white text-base font-black uppercase tracking-widest leading-none">
                  {currentDoc.label || "Document Viewer"}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1.5">
                    <Badge className="bg-blue-500/20 text-blue-400 border-none text-[8px] font-black uppercase px-2 py-0">
                        {currentIndex + 1} / {documents.length}
                    </Badge>
                    <span className="text-gray-500 text-[10px] font-bold uppercase tracking-tighter">
                        {Math.round(scale * 100)}% Perspective • {scale > 1 ? 'Drag image to pan' : 'Drag anywhere to move window'}
                    </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleZoomOut} className="text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl h-10 w-10">
                  <ZoomOut className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleZoomIn} className="text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl h-10 w-10">
                  <ZoomIn className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleRotate} className="text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl h-10 w-10">
                  <RotateCw className="h-5 w-5" />
                </Button>
                <div className="w-[1px] h-8 bg-gray-700/50 mx-2" />
                <Button variant="ghost" size="icon" onClick={toggleFullscreen} className="text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl h-10 w-10">
                  {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                </Button>
                <Button variant="ghost" size="icon" asChild className="text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl h-10 w-10">
                    <a href={currentDoc.url} download target="_blank" rel="noreferrer">
                        <Download className="h-5 w-5" />
                    </a>
                </Button>
                {!isFullscreen && (
                   <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-2xl h-10 w-10 ml-2">
                     <X className="h-5 w-5" />
                   </Button>
                )}
              </div>
            </div>

            {/* Viewer Area */}
            <div className="relative flex-1 bg-[#050505] flex items-center justify-center overflow-hidden h-full">
              
              {/* Navigation Arrows */}
              <div className="absolute inset-x-8 flex justify-between items-center z-20 pointer-events-none">
                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={handlePrev}
                    className="h-14 w-14 rounded-full bg-black/60 text-white pointer-events-auto hover:bg-blue-600 hover:scale-110 transition-all border border-white/10 backdrop-blur-md shadow-2xl"
                >
                  <ChevronLeft className="h-8 w-8" />
                </Button>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={handleNext}
                    className="h-14 w-14 rounded-full bg-black/60 text-white pointer-events-auto hover:bg-blue-600 hover:scale-110 transition-all border border-white/10 backdrop-blur-md shadow-2xl"
                >
                  <ChevronRight className="h-8 w-8" />
                </Button>
              </div>

              {/* Image Layer */}
              <div className="h-full w-full flex items-center justify-center p-8">
                 <AnimatePresence mode="wait">
                    <motion.div
                       key={currentDoc.url}
                       initial={{ opacity: 0, scale: 0.95 }}
                       animate={{ opacity: 1, scale: 1 }}
                       exit={{ opacity: 0, scale: 1.05 }}
                       transition={{ duration: 0.3 }}
                       className="relative flex items-center justify-center w-full h-full"
                    >
                       <motion.img
                          src={currentDoc.url}
                          alt={currentDoc.label}
                          initial={false}
                          animate={{
                              scale: scale,
                              rotate: rotate,
                          }}
                          className="max-h-full max-w-full object-contain shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-xl select-none"
                          drag={scale > 1}
                          dragMomentum={true}
                          dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
                          style={{
                              cursor: scale > 1 ? 'grab' : 'default'
                          }}
                          whileDrag={{ cursor: 'grabbing' }}
                       />
                    </motion.div>
                 </AnimatePresence>
              </div>
            </div>

            {/* Footer Thumbnails (Optional) */}
            {!isFullscreen && documents.length > 1 && (
                <div className="bg-gray-900/80 backdrop-blur-xl p-5 overflow-x-auto flex justify-center gap-4 border-t border-gray-800 h-28 shrink-0 px-10">
                    {documents.map((doc, idx) => (
                        <button
                            key={idx}
                            onClick={() => {
                                setCurrentIndex(idx);
                                resetView();
                            }}
                            className={`relative h-full aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                                idx === currentIndex ? 'border-blue-500 scale-105 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'border-gray-700 opacity-40 hover:opacity-100 hover:border-gray-500'
                            }`}
                        >
                            <img src={doc.url} alt={doc.label} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/10" />
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
