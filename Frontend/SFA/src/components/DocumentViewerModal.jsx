import React, { useState, useEffect, useRef } from "react";
import axiosInstance from "@/services/api/api";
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
  X,
  RefreshCcw,
  Navigation,
  FileText
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence, useDragControls } from "framer-motion";

// ── Image Viewer Subcomponent (needs its own hooks scope) ──
function ImageViewer({ url, label, scale, rotate, onLoad }) {
  const [imgErr, setImgErr] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);

  // Reset on URL change
  useEffect(() => {
    setImgErr(false);
    setImgLoading(true);
  }, [url]);

  if (imgErr) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-8 text-center w-full h-full">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
          <svg className="w-10 h-10 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
        </div>
        <div className="space-y-2">
          <p className="text-white font-black text-base uppercase tracking-widest">Image Failed to Load</p>
          <p className="text-white/40 text-xs font-bold">The image could not be rendered in the viewer</p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
          Open Image Directly ↗
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {imgLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-white/10 border-t-blue-500 animate-spin" />
            <p className="text-white/40 text-xs font-black uppercase tracking-widest">Loading Image...</p>
          </div>
        </div>
      )}
      <motion.img
        src={url}
        alt={label}
        onLoad={(e) => { onLoad(e); setImgLoading(false); }}
        onError={() => { setImgLoading(false); setImgErr(true); }}
        animate={{ scale, rotate }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        drag={scale > 1}
        dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
        className={`max-h-full max-w-full object-contain rounded-2xl shadow-[0_50px_100px_-20px_rgba(0,0,0,1)] select-none border-4 border-white/10 transition-opacity duration-500 ${imgLoading ? 'opacity-0' : 'opacity-100'}`}
        style={{ cursor: scale > 1 ? 'grab' : 'default', touchAction: 'none' }}
        whileDrag={{ cursor: 'grabbing', scale: scale * 1.02 }}
      />
    </div>
  );
}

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
  const [aspectRatio, setAspectRatio] = useState(1); // Width / Height
  const [useWebViewer, setUseWebViewer] = useState(false);
  const [pdfLoadFailed, setPdfLoadFailed] = useState(false);
  const [blobUrl, setBlobUrl] = useState(null);
  const [blobLoading, setBlobLoading] = useState(false);
  const [blobError, setBlobError] = useState(false);
  const blobUrlRef = useRef(null);
  const dragControls = useDragControls();

  // Derived values — must be declared BEFORE any useEffect that references them
  const currentDoc = documents[currentIndex];
  const isPDF = currentDoc?.isPDF ||
                (currentDoc?.url?.split('?')[0]?.toLowerCase()?.endsWith('.pdf')) ||
                (currentDoc?.url?.startsWith('blob:') && currentDoc?.isPDF);

  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
      resetView();
    }
  }, [open, initialIndex]);

  // Fetch document with auth for non-Cloudinary URLs, or proxy Cloudinary via blob
  useEffect(() => {
    if (!currentDoc?.url) return;
    
    // Revoke previous blob URL
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setBlobUrl(null);
    setBlobError(false);

    const url = currentDoc.url;
    // Cloudinary URLs are fully public — use directly for images, web viewer for PDFs
    const isCloudinary = url.includes('cloudinary.com') || url.includes('res.cloudinary');
    const isExternal = url.startsWith('http') && !url.includes('localhost');

    if (isExternal) {
      // External (Cloudinary/CDN) — no blob needed; use directly
      setBlobUrl(url);
      return;
    }

    // Backend/relative URL — must fetch with auth to avoid 401
    const fetchWithAuth = async () => {
      setBlobLoading(true);
      try {
        const res = await axiosInstance.get(url, { responseType: 'blob' });
        const objectUrl = URL.createObjectURL(res.data);
        blobUrlRef.current = objectUrl;
        setBlobUrl(objectUrl);
      } catch {
        setBlobError(true);
        setBlobUrl(url); // fallback
      } finally {
        setBlobLoading(false);
      }
    };
    fetchWithAuth();

    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [currentDoc?.url]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!open) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, currentIndex, documents.length]);

  const resetView = () => {
    setScale(1);
    setRotate(0);
    // Only use web viewer by default for PDF files; images use <img> tag always
    setUseWebViewer(isPDF ? true : false);
    setPdfLoadFailed(false);
    if (isPDF) {
        setAspectRatio(0.707);
    } else {
        setAspectRatio(1);
    }
  };

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    if (naturalWidth && naturalHeight) {
      setAspectRatio(naturalWidth / naturalHeight);
    }
  };

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 5));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.5, 0.5));
  const handleRotate = () => setRotate(prev => (prev + 90) % 360);

  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) handleZoomIn();
        else handleZoomOut();
    }
  };

  const handlePrev = () => {
      if (documents.length <= 1) return;
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : documents.length - 1));
    resetView();
  };

  const handleNext = () => {
      if (documents.length <= 1) return;
    setCurrentIndex(prev => (prev < documents.length - 1 ? prev + 1 : 0));
    resetView();
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Calculate dynamic width based on aspect ratio and viewport height
  // Constraint: max 95vw, min 400px (or as per content)
  const targetWidth = `calc(min(95vw, ${aspectRatio * 92}vh))`;

  // Extract actual filename from URL for display
  const fileName = React.useMemo(() => {
    if (!currentDoc?.url) return null;
    try {
      const urlPath = currentDoc.url.split('?')[0]; // strip query params
      const parts = urlPath.split('/');
      const raw = parts[parts.length - 1]; // last segment
      // Decode URI and clean up Cloudinary public_id suffixes
      return decodeURIComponent(raw) || null;
    } catch {
      return null;
    }
  }, [currentDoc?.url]);

  // Guard: must be after all hooks (React rules)
  if (!currentDoc) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="h-[92vh] sm:h-[92vh] p-0 border-none bg-transparent shadow-none [&>button]:hidden overflow-hidden fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-in-out"
        style={{ width: isFullscreen ? '100vw' : targetWidth, maxWidth: isFullscreen ? '100vw' : '95vw', height: isFullscreen ? '100vh' : '92vh' }}
      >
        <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`w-full h-full bg-slate-950/95 backdrop-blur-3xl flex flex-col overflow-hidden relative shadow-[0_0_100px_rgba(0,0,0,0.8)] ${isFullscreen ? '' : 'rounded-3xl sm:rounded-[2.5rem] border border-white/10'}`}
        >
            {/* Glossy Header Bar */}
            <div className="flex items-center justify-between p-6 sm:p-8 bg-white/5 border-b border-white/5 z-30 shrink-0">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-blue-600 rounded-[1.5rem] flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3">
                        <FileText className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h3 className="text-white font-black text-lg uppercase tracking-widest leading-none">
                                {currentDoc.label || currentDoc.name || "Evidence Viewer"}
                            </h3>
                            <Badge className="bg-white/10 text-white/50 border-none font-black text-[10px] tracking-[0.2em] px-3">
                                {currentIndex + 1} / {documents.length}
                            </Badge>
                        </div>
                        {/* File name row */}
                        {fileName && (
                          <p className="text-white/40 text-[10px] font-mono tracking-tight mt-1 flex items-center gap-1.5 truncate max-w-[260px]" title={fileName}>
                            <svg className="w-2.5 h-2.5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                            {fileName}
                          </p>
                        )}
                        <p className="text-white/30 text-[10px] uppercase font-bold tracking-[0.3em] mt-1.5 flex items-center gap-2">
                           <Navigation className="w-3 h-3 text-blue-400" />
                           Verification Portal // SFA Secure Asset
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="hidden lg:flex items-center gap-2 mr-4 px-4 py-2 bg-white/5 rounded-full border border-white/5">
                        <Button type="button" variant="ghost" size="icon" onClick={handleZoomOut} disabled={isPDF} className="text-white/40 hover:text-white hover:bg-white/10 rounded-full h-10 w-10">
                            <ZoomOut className="h-5 w-5" />
                        </Button>
                        <span className="text-white/20 font-black text-xs min-w-[3rem] text-center">{Math.round(scale * 100)}%</span>
                        <Button type="button" variant="ghost" size="icon" onClick={handleZoomIn} disabled={isPDF} className="text-white/40 hover:text-white hover:bg-white/10 rounded-full h-10 w-10">
                            <ZoomIn className="h-5 w-5" />
                        </Button>
                        <div className="w-px h-6 bg-white/10 mx-1" />
                        <Button type="button" variant="ghost" size="icon" onClick={resetView} disabled={isPDF} className="text-white/40 hover:text-white hover:bg-white/10 rounded-full h-10 w-10">
                            <RefreshCcw className="h-4 w-4" />
                        </Button>
                    </div>

                    <Button type="button" variant="ghost" size="icon" onClick={handleRotate} disabled={isPDF} className="text-white/40 hover:text-white hover:bg-white/10 rounded-full h-11 w-11 transition-all active:scale-90">
                        <RotateCw className="h-5 w-5" />
                    </Button>
                    
                    <Button type="button" variant="ghost" size="icon" onClick={toggleFullscreen} className="text-white/40 hover:text-white hover:bg-white/10 rounded-full h-11 w-11 transition-all active:scale-90">
                        {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                    </Button>

                    <a href={currentDoc.url} download target="_blank" rel="noreferrer" className="bg-white/10 hover:bg-blue-600 text-white h-11 px-6 rounded-full flex items-center justify-center font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-black/20">
                        <Download className="h-4 w-4 mr-2" />
                        <span className="hidden md:inline">Download</span>
                    </a>

                    <Button 
                        type="button"
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onOpenChange(false)} 
                        className="text-white/40 hover:text-white hover:bg-rose-600 rounded-full h-11 w-11 ml-2 transition-all active:scale-90"
                    >
                        <X className="h-6 w-6" />
                    </Button>
                </div>
            </div>

            {/* Stage Area */}
            <div className="relative flex-1 bg-black/20 flex flex-col md:flex-row items-center justify-center overflow-hidden h-full group">
                
                {/* Navigation Triggers */}
                {documents.length > 1 && (
                    <div className="absolute inset-0 flex justify-between items-center z-40 pointer-events-none px-4 sm:px-10">
                        <Button 
                            type="button"
                            variant="ghost" 
                            size="icon" 
                            onClick={handlePrev}
                            className="h-14 w-14 sm:h-20 sm:w-20 rounded-full bg-white/5 backdrop-blur-2xl text-white pointer-events-auto hover:bg-blue-600 hover:scale-110 transition-all border border-white/10 shadow-2xl group/btn"
                        >
                            <ChevronLeft className="h-8 w-8 sm:h-10 sm:w-10 group-hover/btn:-translate-x-1 transition-transform" />
                        </Button>
                        <Button 
                            type="button"
                            variant="ghost" 
                            size="icon" 
                            onClick={handleNext}
                            className="h-14 w-14 sm:h-20 sm:w-20 rounded-full bg-white/5 backdrop-blur-2xl text-white pointer-events-auto hover:bg-blue-600 hover:scale-110 transition-all border border-white/10 shadow-2xl group/btn"
                        >
                            <ChevronRight className="h-8 w-8 sm:h-10 sm:w-10 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                    </div>
                )}


                {/* Content Mask */}
                <div 
                    className="flex-1 w-full h-full flex items-center justify-center p-4 sm:p-8 relative overflow-hidden"
                    onWheel={handleWheel}
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentDoc.url}
                            initial={{ opacity: 0, scale: 0.95, x: 20 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 1.05, x: -20 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="w-full h-full flex items-center justify-center"
                        >
                            {isPDF ? (
              <div className="w-full h-full flex flex-col">
                 {/* Viewer Toggle Bar */}
                 <div className="flex items-center justify-center gap-3 p-2 bg-slate-900/50 backdrop-blur-sm border-b border-white/10 shrink-0">
                    {/* Active viewer indicator */}
                    <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1.5 ${useWebViewer ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full animate-pulse block ${useWebViewer ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                      {useWebViewer ? 'Web Viewer' : 'Native Viewer'}
                    </span>
                    <button
                      onClick={() => { setUseWebViewer(!useWebViewer); setPdfLoadFailed(false); }}
                      className="text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/15 text-white/50 hover:text-white border border-white/10 transition-all flex items-center gap-2"
                    >
                      {useWebViewer ? '⬅ Try Native Viewer' : '🌐 Use Web Viewer'}
                    </button>
                    <a
                      href={blobUrl || currentDoc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-500/30 transition-all flex items-center gap-2"
                    >
                      Open in New Tab ↗
                    </a>
                 </div>

                 {/* Loading blob */}
                 {blobLoading ? (
                   <div className="flex-1 flex items-center justify-center">
                     <div className="flex flex-col items-center gap-4">
                       <div className="w-12 h-12 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin" />
                       <p className="text-white/40 text-xs font-black uppercase tracking-widest">Loading Document...</p>
                     </div>
                   </div>
                 ) : (
                   <iframe
                     key={`${currentIndex}-${useWebViewer}-${blobUrl}`}
                     src={
                       useWebViewer
                         ? `https://docs.google.com/viewer?url=${encodeURIComponent(currentDoc.url)}&embedded=true`
                         : (blobUrl || currentDoc.url)
                     }
                     className="w-full grow border-none rounded-b-3xl"
                     title={currentDoc.label || "Document Preview"}
                   />
                 )}
              </div>
            ) : (
              <ImageViewer
                url={blobUrl || currentDoc.url}
                label={currentDoc.label}
                scale={scale}
                rotate={rotate}
                onLoad={handleImageLoad}
              />
            )}

                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Info Bar Overlay */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 py-3 px-6 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-full shadow-2xl opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 z-50">
                    <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] whitespace-nowrap">
                        {scale > 1 ? 'Current Action: Panning Document' : 'Navigation: Active Audit Trail'}
                    </p>
                    <div className="w-px h-4 bg-white/10" />
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-white uppercase tracking-widest">{currentDoc.category}</span>
                    </div>
                </div>
            </div>

            {/* Multi-Document Filmstrip */}
            {documents.length > 1 && (
                <div className="bg-slate-900 border-t border-white/5 p-6 overflow-x-auto flex justify-center gap-5 shrink-0 px-10 scrollbar-hide">
                    {documents.map((doc, idx) => (
                        <button
                            type="button"
                            key={idx}
                            onClick={() => {
                                setCurrentIndex(idx);
                                resetView();
                            }}
                            className={`relative h-20 aspect-[4/3] rounded-2xl overflow-hidden border-4 transition-all shrink-0 hover:scale-110 active:scale-95 ${
                                idx === currentIndex ? 'border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.4)]' : 'border-white/5 opacity-40 hover:opacity-100 hover:border-white/20'
                            }`}
                        >
                            {doc.isPDF || doc.url?.toLowerCase().endsWith('.pdf') ? (
                                <div className="w-full h-full bg-white flex items-center justify-center">
                                    <FileText className="w-8 h-8 text-gray-400" />
                                </div>
                            ) : (
                                <img src={doc.url} alt={doc.label} className="w-full h-full object-cover" />
                            )}
                            <div className="absolute inset-0 bg-black/20" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-blue-600/20">
                                <span className="p-2 bg-white rounded-full shadow-lg">
                                    <Maximize2 className="w-3 h-3 text-blue-600" />
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
            
            {/* Fine Print Footer */}
            <div className="bg-slate-950 p-4 border-t border-white/5 text-center shrink-0">
                <p className="text-white/10 text-[9px] font-black uppercase tracking-[0.4em]">SFA Digital Evidence Archive // Encryption Active // Audit UID-592</p>
            </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
