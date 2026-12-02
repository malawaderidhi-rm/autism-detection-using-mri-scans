import { useState } from 'react';
import Slider from './Slider';

export default function MultiAngleMRIViewer({ subjectId }) {
  const [axialSlice, setAxialSlice] = useState(64);
  const [coronalSlice, setCoronalSlice] = useState(64);
  const [sagittalSlice, setSagittalSlice] = useState(64);

  const validPid = (subjectId && subjectId !== 'N/A') ? subjectId : '28855';

  const axialUrl = `/api/mri/slice/${validPid}?plane=Axial&slice_index=${axialSlice}`;
  const coronalUrl = `/api/mri/slice/${validPid}?plane=Coronal&slice_index=${coronalSlice}`;
  const sagittalUrl = `/api/mri/slice/${validPid}?plane=Sagittal&slice_index=${sagittalSlice}`;

  return (
    <div className="space-y-6 font-sans">
      {/* 3-View Grid: Axial, Coronal, Sagittal side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* 1. Axial View */}
        <div className="bg-[#FFF9F0] p-4.5 rounded-2xl border border-[#E6D5C3] space-y-3.5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-[#43261B] border-b border-[#E6D5C3] pb-2">
            <span className="font-serif">AXIAL (Z-AXIS)</span>
            <span className="font-mono text-[10px] text-[#6F3E2A] bg-[#FAF3E8] px-2 py-0.5 rounded border border-[#E6D5C3]">Top View</span>
          </div>

          <div className="relative aspect-square w-full min-h-[250px] bg-[#0B0F19] rounded-2xl overflow-hidden border border-[#1E293B] shadow-md flex items-center justify-center group">
            <span className="absolute top-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">A</span>
            <span className="absolute bottom-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">P</span>
            <span className="absolute left-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">R</span>
            <span className="absolute right-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">L</span>
            
            <img
              src={axialUrl}
              alt={`Subject ${subjectId} Axial Slice ${axialSlice}`}
              className="w-full h-full object-contain filter contrast-115 grayscale transition-transform duration-200 group-hover:scale-102"
            />
          </div>

          <Slider
            min={1}
            max={128}
            value={axialSlice}
            onChange={(e) => setAxialSlice(parseInt(e.target.value))}
            label="Axial Slice Index"
            unit="/ 128"
          />
        </div>

        {/* 2. Coronal View */}
        <div className="bg-[#FFF9F0] p-4.5 rounded-2xl border border-[#E6D5C3] space-y-3.5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-[#43261B] border-b border-[#E6D5C3] pb-2">
            <span className="font-serif">CORONAL (Y-AXIS)</span>
            <span className="font-mono text-[10px] text-[#6F3E2A] bg-[#FAF3E8] px-2 py-0.5 rounded border border-[#E6D5C3]">Front View</span>
          </div>

          <div className="relative aspect-square w-full min-h-[250px] bg-[#0B0F19] rounded-2xl overflow-hidden border border-[#1E293B] shadow-md flex items-center justify-center group">
            <span className="absolute top-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">S</span>
            <span className="absolute bottom-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">I</span>
            <span className="absolute left-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">R</span>
            <span className="absolute right-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">L</span>

            <img
              src={coronalUrl}
              alt={`Subject ${subjectId} Coronal Slice ${coronalSlice}`}
              className="w-full h-full object-contain filter contrast-115 grayscale transition-transform duration-200 group-hover:scale-102"
            />
          </div>

          <Slider
            min={1}
            max={128}
            value={coronalSlice}
            onChange={(e) => setCoronalSlice(parseInt(e.target.value))}
            label="Coronal Slice Index"
            unit="/ 128"
          />
        </div>

        {/* 3. Sagittal View */}
        <div className="bg-[#FFF9F0] p-4.5 rounded-2xl border border-[#E6D5C3] space-y-3.5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-[#43261B] border-b border-[#E6D5C3] pb-2">
            <span className="font-serif">SAGITTAL (X-AXIS)</span>
            <span className="font-mono text-[10px] text-[#6F3E2A] bg-[#FAF3E8] px-2 py-0.5 rounded border border-[#E6D5C3]">Side View</span>
          </div>

          <div className="relative aspect-square w-full min-h-[250px] bg-[#0B0F19] rounded-2xl overflow-hidden border border-[#1E293B] shadow-md flex items-center justify-center group">
            <span className="absolute top-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">S</span>
            <span className="absolute bottom-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">I</span>
            <span className="absolute left-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">A</span>
            <span className="absolute right-2 text-[11px] font-mono font-bold text-[#CBD5E1] z-10 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#1E293B]/70 shadow-2xs">P</span>

            <img
              src={sagittalUrl}
              alt={`Subject ${subjectId} Sagittal Slice ${sagittalSlice}`}
              className="w-full h-full object-contain filter contrast-115 grayscale transition-transform duration-200 group-hover:scale-102"
            />
          </div>

          <Slider
            min={1}
            max={128}
            value={sagittalSlice}
            onChange={(e) => setSagittalSlice(parseInt(e.target.value))}
            label="Sagittal Slice Index"
            unit="/ 128"
          />
        </div>

      </div>
    </div>
  );
}
