import { useState, useRef, useEffect } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  AlertCircle
} from 'lucide-react';

export default function MRIViewer({ subjectId, className }) {
  const [plane, setPlane] = useState('Axial'); // 'Axial' | 'Sagittal' | 'Coronal'
  const maxSlices = 128;
  const [sliceIdx, setSliceIdx] = useState(64);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const containerRef = useRef(null);

  const validPid = (subjectId && subjectId !== 'N/A') ? subjectId : '28855';

  // Reset slice index and loading states when plane or subject changes
  useEffect(() => {
    setSliceIdx(64);
    setImgLoaded(false);
    setImgError(false);
  }, [plane, validPid]);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.75));
  const handleReset = () => {
    setZoom(1);
    setSliceIdx(64);
  };

  const handlePrev = () => setSliceIdx((prev) => Math.max(1, prev - 1));
  const handleNext = () => setSliceIdx((prev) => Math.min(maxSlices, prev + 1));

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current?.requestFullscreen) containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Orientation labels per anatomical plane
  const getLabels = () => {
    if (plane === 'Axial') return { top: 'A', bottom: 'P', left: 'R', right: 'L' };
    if (plane === 'Coronal') return { top: 'S', bottom: 'I', left: 'R', right: 'L' };
    return { top: 'S', bottom: 'I', left: 'A', right: 'P' }; // Sagittal
  };

  const labels = getLabels();

  // Authentic backend URL loading contrast-normalized NIfTI slice
  const sliceUrl = `/api/mri/slice/${validPid}?plane=${plane}&slice_index=${sliceIdx}`;

  return (
    <div 
      ref={containerRef}
      className={`warm-card flex flex-col justify-between space-y-3 font-sans h-full ${
        isFullscreen ? 'bg-[#0B0F19] p-6 h-screen w-screen justify-center' : ''
      } ${className || ''}`}
    >
      {/* 1. Header with Plane Selector Pills */}
      <div className="flex items-center justify-between border-b border-[#E6D5C3] pb-2.5">
        <div className="flex items-center space-x-2">
          <Eye className="w-4 h-4 text-[#6F3E2A]" />
          <div>
            <span className="text-[11px] font-bold text-[#806A5B] tracking-wider uppercase block leading-none">
              MRI VIEWER
            </span>
            <span className="text-[9px] text-[#A8988B] font-mono leading-none">
              T1 Anatomical Volume
            </span>
          </div>
        </div>

        {/* Plane Selector Tabs */}
        <div className="flex bg-[#F2E7D8] p-0.5 rounded-xl border border-[#E6D5C3] text-xs font-semibold">
          {['Axial', 'Coronal', 'Sagittal'].map((p) => (
            <button
              key={p}
              onClick={() => setPlane(p)}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer text-xs ${
                plane === p
                  ? 'bg-[#43261B] text-[#FFF9F0] shadow-2xs font-bold'
                  : 'text-[#543729] hover:text-[#43261B]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Main Scan Viewing Panel (Dark Background for Scan Contrast) */}
      <div className="relative bg-[#0B0F19] rounded-2xl p-3 border border-[#1E293B] shadow-md flex items-center justify-center min-h-[295px] overflow-hidden group">
        
        {/* Anatomical Orientation Markers */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold text-[#CBD5E1] pointer-events-none z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">
          {labels.top}
        </div>
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold text-[#CBD5E1] pointer-events-none z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">
          {labels.bottom}
        </div>
        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-[#CBD5E1] pointer-events-none z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">
          {labels.left}
        </div>
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-[#CBD5E1] pointer-events-none z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">
          {labels.right}
        </div>

        {/* Current Plane Tag & Volume Source Tag */}
        <div className="absolute top-2.5 left-2.5 flex items-center space-x-1.5 z-10">
          <div className="text-[10px] font-mono font-semibold text-[#38BDF8] bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/80 shadow-2xs">
            {plane} View
          </div>
          <div className="text-[9px] font-mono font-medium text-[#D8C7B5] bg-[#0B0F19]/85 px-1.5 py-0.5 rounded border border-[#1E293B]/80 shadow-2xs">
            ABIDE-II T1
          </div>
        </div>

        {/* Slice Image */}
        {imgError ? (
          <div className="flex flex-col items-center justify-center text-xs text-[#F87171] space-y-1 py-14">
            <AlertCircle className="w-5 h-5 text-[#F87171]" />
            <span>Could not load MRI slice</span>
          </div>
        ) : (
          <img
            src={sliceUrl}
            alt={`${plane} MRI slice for Subject ${validPid}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`max-h-[285px] w-auto h-auto object-contain transition-all duration-150 select-none ${
              imgLoaded ? 'opacity-100' : 'opacity-40 filter blur-xs'
            }`}
            style={{ transform: `scale(${zoom})` }}
          />
        )}
      </div>

      {/* 3. Slice Stepper & Navigation Controls */}
      <div className="flex items-center space-x-2 bg-[#FAF3E8] p-1.5 rounded-xl border border-[#E6D5C3]">
        <button
          onClick={handlePrev}
          title="Previous Slice"
          disabled={sliceIdx <= 1}
          className="p-1 hover:bg-white text-[#543729] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Interactive Scrub Slider */}
        <input
          type="range"
          min={1}
          max={maxSlices}
          value={sliceIdx}
          onChange={(e) => setSliceIdx(parseInt(e.target.value, 10))}
          className="flex-1 accent-[#6F3E2A] h-1.5 bg-[#E6D5C3] rounded-lg cursor-pointer"
          aria-label="Slice Navigation Slider"
        />

        <button
          onClick={handleNext}
          title="Next Slice"
          disabled={sliceIdx >= maxSlices}
          className="p-1 hover:bg-white text-[#543729] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4. Bottom Metadata Bar: Slice Index & Zoom Controls */}
      <div className="flex items-center justify-between text-xs text-[#543729] pt-0.5">
        <span className="font-mono font-bold text-[11px] text-[#43261B]">
          Slice {sliceIdx} / {maxSlices}
        </span>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1 text-[#6F3E2A] hover:bg-[#FAF3E8] rounded-lg transition-colors cursor-pointer"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1 text-[#6F3E2A] hover:bg-[#FAF3E8] rounded-lg transition-colors cursor-pointer"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleReset}
            title="Reset Zoom"
            className="p-1 text-[#6F3E2A] hover:bg-[#FAF3E8] rounded-lg transition-colors cursor-pointer"
            aria-label="Reset Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleFullscreen}
            title="Fullscreen"
            className="p-1 text-[#6F3E2A] hover:bg-[#FAF3E8] rounded-lg transition-colors cursor-pointer"
            aria-label="Fullscreen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
