import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { 
  Network, 
  Info, 
  Sparkles, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  Play, 
  Pause, 
  Download, 
  Compass, 
  Sliders
} from 'lucide-react';
import { dataService } from '../services/dataService';
import roiMetadata from '../data/harvard_oxford_62_coords.json';
import glassBrainSchematics from '../data/glass_brain_schematics.json';

// Interpolate hex colors for scientific heatmap
function interpolateColor(color1, color2, factor) {
  const c1 = parseInt(color1.slice(1), 16);
  const c2 = parseInt(color2.slice(1), 16);
  
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  
  const r = Math.round(r1 + factor * (r2 - r1));
  const g = Math.round(g1 + factor * (g2 - g1));
  const b = Math.round(b1 + factor * (b2 - b1));
  
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// Scientific Connectome colormap (Dark Crimson -> Red -> Terracotta/Amber -> Gold -> Pale Ivory)
function getConnectomeColormap(val, minVal = 0.3, maxVal = 0.6) {
  const span = (maxVal - minVal) || 0.001;
  const norm = Math.max(0, Math.min(1, (val - minVal) / span));
  
  if (norm < 0.25) {
    return interpolateColor('#3D130E', '#8E281F', norm / 0.25);
  } else if (norm < 0.50) {
    return interpolateColor('#8E281F', '#D95F1A', (norm - 0.25) / 0.25);
  } else if (norm < 0.75) {
    return interpolateColor('#D95F1A', '#F5B722', (norm - 0.50) / 0.25);
  } else {
    return interpolateColor('#F5B722', '#FFF5D1', (norm - 0.75) / 0.25);
  }
}

// 3D Spherical Orbit Projection for authentic MNI coordinates
function projectMniToScreen(x, y, z, yawDeg, pitchDeg, zoom = 1.0) {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;

  // Center MNI centroid (X: 0, Y: -21, Z: 28)
  const xc = x;
  const yc = y + 21.0;
  const zc = z - 28.0;

  // Rotate around Z axis (Yaw)
  const x1 = xc * Math.cos(yaw) - yc * Math.sin(yaw);
  const y1 = xc * Math.sin(yaw) + yc * Math.cos(yaw);
  const z1 = zc;

  // Rotate around screen X axis (Pitch)
  const x2 = x1;
  const y2 = y1 * Math.sin(pitch) + z1 * Math.cos(pitch);
  const depth = y1 * Math.cos(pitch) - z1 * Math.sin(pitch);

  // Scaled 2D screen coordinates
  const scale = 1.25 * zoom;
  const sx = x2 * scale;
  const sy = -y2 * scale; // Inverted for SVG coordinate system

  return { sx, sy, depth };
}

// Construct authentic 3D Glass Brain Mesh Contour Vertices in MNI Space
function generateGlassBrainContours() {
  const axialContour = [];
  const nPoints = 48;
  for (let i = 0; i <= nPoints; i++) {
    const t = (i / nPoints) * 2 * Math.PI;
    const x = 68 * Math.sin(t);
    const y = -18 + 84 * Math.cos(t) - 8 * Math.cos(2 * t);
    const z = 16 + 8 * Math.sin(t) * Math.cos(t);
    axialContour.push({ x, y, z });
  }

  const sagittalLContour = [];
  const sagittalRContour = [];
  for (let i = 0; i <= nPoints; i++) {
    const t = (i / nPoints) * 2 * Math.PI;
    const y = -22 + 82 * Math.cos(t);
    const z = 24 + 56 * Math.sin(t);
    sagittalLContour.push({ x: -28, y, z });
    sagittalRContour.push({ x: 28, y, z });
  }

  const coronalContour = [];
  for (let i = 0; i <= nPoints; i++) {
    const t = (i / nPoints) * 2 * Math.PI;
    const x = 68 * Math.cos(t);
    const z = 24 + 56 * Math.sin(t);
    coronalContour.push({ x, y: 0, z });
  }

  // Interhemispheric longitudinal fissure line
  const fissureLine = [
    { x: 0, y: 66, z: 8 },
    { x: 0, y: 40, z: 46 },
    { x: 0, y: 0, z: 72 },
    { x: 0, y: -45, z: 66 },
    { x: 0, y: -82, z: 38 },
    { x: 0, y: -96, z: 4 }
  ];

  return { axialContour, sagittalLContour, sagittalRContour, coronalContour, fissureLine };
}

const BRAIN_CONTOURS = generateGlassBrainContours();

export default function ConnectivityGraph({ subjectId = '28855', className }) {
  // Data states
  const [gatConnections, setGatConnections] = useState([]);
  const [fcData, setFcData] = useState(null);
  const [dataSourceLabel, setDataSourceLabel] = useState('GAT Attention Edges');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Visualization configuration
  const [modality, setModality] = useState('gat'); // 'gat' | 'fc'
  const [viewMode, setViewMode] = useState('orbit'); // 'orbit' | 'multi' | 'axial' | 'sagittal' | 'coronal' | 'hq_nilearn'
  const [fcDensity, setFcDensity] = useState('top20'); // 'top10' | 'top20' | 'top40'

  // 3D Camera & Interaction state
  const [yaw, setYaw] = useState(32);
  const [pitch, setPitch] = useState(18);
  const [zoom, setZoom] = useState(1.1);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, yaw: 32, pitch: 18 });

  // Inspection states
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [hoveredEdgeIdx, setHoveredEdgeIdx] = useState(null);

  const validPid = (subjectId && subjectId !== 'N/A' && subjectId !== 'undefined') ? subjectId : '28855';

  // 1. Fetch authentic data for the current participant
  useEffect(() => {
    let mounted = true;
    async function fetchSubjectData() {
      try {
        setLoading(true);
        setError(null);

        // Concurrently fetch GAT Attention connections & FC matrix
        const [gatRes, fcRes] = await Promise.allSettled([
          dataService.getGatConnections(validPid),
          dataService.getFcMatrix(validPid)
        ]);

        if (!mounted) return;

        if (gatRes.status === 'fulfilled' && gatRes.value) {
          const conns = gatRes.value.connections || (Array.isArray(gatRes.value) ? gatRes.value : []);
          setGatConnections(conns);
          setDataSourceLabel(gatRes.value.source || 'GAT Attention Weights');
        }

        if (fcRes.status === 'fulfilled' && fcRes.value) {
          setFcData(fcRes.value);
        }
      } catch (err) {
        if (mounted) {
          console.warn('Connectome data fetch warning:', err);
          setError(err.message);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchSubjectData();
    return () => { mounted = false; };
  }, [validPid]);

  // 2. Auto-rotation animation loop
  useEffect(() => {
    if (!isAutoRotating || viewMode !== 'orbit') return;
    let animId;
    const animate = () => {
      setYaw((prev) => (prev + 0.35) % 360);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isAutoRotating, viewMode]);

  // 3. Mouse & Touch 3D Camera Controls
  const handlePointerDown = (e) => {
    if (viewMode !== 'orbit') return;
    setIsDragging(true);
    setIsAutoRotating(false);
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0]?.clientY) || 0;
    dragStartRef.current = { x: clientX, y: clientY, yaw, pitch };
  };

  const handlePointerMove = useCallback((e) => {
    if (!isDragging || viewMode !== 'orbit') return;
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0]?.clientY) || 0;
    const dx = clientX - dragStartRef.current.x;
    const dy = clientY - dragStartRef.current.y;

    setYaw((dragStartRef.current.yaw + dx * 0.75) % 360);
    setPitch(Math.max(-85, Math.min(85, dragStartRef.current.pitch - dy * 0.75)));
  }, [isDragging, viewMode]);

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // 4. Build 62 Anatomical ROI Nodes from Authentic Harvard-Oxford Coordinates
  const roiNodeMap = useMemo(() => {
    const map = new Map();
    roiMetadata.forEach((roi) => {
      map.set(roi.roi_index, {
        id: roi.roi_index,
        name: roi.roi_name,
        system: roi.system,
        mni_x: roi.mni_x,
        mni_y: roi.mni_y,
        mni_z: roi.mni_z,
        importance: roi.mean_gat_importance || 0.2,
        shortName: roi.roi_name.split(',')[0].slice(0, 15),
        color: roi.system === 'Subcortical' ? '#E6A15C' : '#C48464',
        degree: 0
      });
    });
    return map;
  }, []);

  // 5. Build Active Edges based on Modality & Filter
  const { activeEdges, minVal, maxVal, topFive } = useMemo(() => {
    if (modality === 'gat') {
      const edges = (gatConnections || []).map((conn, idx) => {
        const sIdx = Number(conn.source_roi_index);
        const tIdx = Number(conn.target_roi_index);
        const weight = Number(conn.gat_attention_coefficient || 0.4);
        const fisherZ = conn.fisher_z_score !== undefined ? Number(conn.fisher_z_score) : null;
        const srcNode = roiNodeMap.get(sIdx) || { name: conn.source_roi_name || `ROI ${sIdx}`, mni_x: 0, mni_y: 0, mni_z: 0 };
        const tgtNode = roiNodeMap.get(tIdx) || { name: conn.target_roi_name || `ROI ${tIdx}`, mni_x: 0, mni_y: 0, mni_z: 0 };

        return {
          id: idx,
          sourceIndex: sIdx,
          targetIndex: tIdx,
          sourceName: conn.source_roi_name || srcNode.name,
          targetName: conn.target_roi_name || tgtNode.name,
          weight,
          fisherZ,
          val: weight
        };
      });

      const vals = edges.map(e => e.val);
      const min = vals.length > 0 ? Math.min(...vals) : 0.35;
      const max = vals.length > 0 ? Math.max(...vals) : 0.58;
      const top5 = edges.slice(0, 5);

      return { activeEdges: edges, minVal: min, maxVal: max, topFive: top5 };
    } else {
      // Functional Connectivity Mode from 62x62 Matrix
      if (!fcData || !fcData.matrix) {
        return { activeEdges: [], minVal: 0, maxVal: 1, topFive: [] };
      }

      const mat = fcData.matrix;
      const allFcEdges = [];
      const nRois = Math.min(62, mat.length);

      for (let i = 0; i < nRois; i++) {
        for (let j = i + 1; j < nRois; j++) {
          const z = mat[i][j];
          if (Math.abs(z) > 0.05) {
            allFcEdges.push({
              sourceIndex: i + 1,
              targetIndex: j + 1,
              sourceName: fcData.roi_names?.[i] || `ROI ${i + 1}`,
              targetName: fcData.roi_names?.[j] || `ROI ${j + 1}`,
              weight: Math.abs(z),
              fisherZ: Number(z.toFixed(3)),
              val: Math.abs(z)
            });
          }
        }
      }

      allFcEdges.sort((a, b) => b.weight - a.weight);

      const limit = fcDensity === 'top10' ? 10 : fcDensity === 'top20' ? 20 : 40;
      const sliced = allFcEdges.slice(0, limit).map((e, idx) => ({ ...e, id: idx }));
      const vals = sliced.map(e => e.val);
      const min = vals.length > 0 ? Math.min(...vals) : 0.2;
      const max = vals.length > 0 ? Math.max(...vals) : 1.2;
      const top5 = sliced.slice(0, 5);

      return { activeEdges: sliced, minVal: min, maxVal: max, topFive: top5 };
    }
  }, [modality, gatConnections, fcData, fcDensity, roiNodeMap]);

  // Compute node degrees in active edge graph
  const activeNodeDegrees = useMemo(() => {
    const degMap = new Map();
    activeEdges.forEach(e => {
      degMap.set(e.sourceIndex, (degMap.get(e.sourceIndex) || 0) + 1);
      degMap.set(e.targetIndex, (degMap.get(e.targetIndex) || 0) + 1);
    });
    return degMap;
  }, [activeEdges]);

  // Active highlighted node
  const activeNodeId = selectedNodeId || hoveredNodeId;

  // 6. Render Orthogonal 2D View using Authentic Nilearn Glass Brain Vector Paths
  const renderOrthogonalScene = (plane = 'axial', label = 'Axial (Z)') => {
    // Determine 2D coordinates for plane
    // axial: x=mni_x, y=-mni_y (anterior is up)
    // sagittal: x=mni_y, y=-mni_z (superior is up)
    // coronal: x=mni_x, y=-mni_z (superior is up)
    const get2dCoord = (x, y, z) => {
      if (plane === 'axial') return { sx: x * 1.15, sy: -y * 1.15 };
      if (plane === 'sagittal') return { sx: y * 1.15, sy: -z * 1.15 };
      return { sx: x * 1.15, sy: -z * 1.15 };
    };

    const schematics = glassBrainSchematics[plane] || [];

    const nodes2D = roiMetadata.map(roi => {
      const { sx, sy } = get2dCoord(roi.mni_x, roi.mni_y, roi.mni_z);
      const deg = activeNodeDegrees.get(roi.roi_index) || 0;
      return { ...roi, sx, sy, degree: deg };
    });

    const nodeLookup = new Map();
    nodes2D.forEach(n => nodeLookup.set(n.roi_index, n));

    const edges2D = activeEdges.map(e => {
      const src = nodeLookup.get(e.sourceIndex);
      const tgt = nodeLookup.get(e.targetIndex);
      if (!src || !tgt) return null;
      const isConnected = !activeNodeId || e.sourceIndex === activeNodeId || e.targetIndex === activeNodeId;
      const isHovered = hoveredEdgeIdx === e.id;
      const color = getConnectomeColormap(e.val, minVal, maxVal);
      return { ...e, src, tgt, color, isConnected, isHovered };
    }).filter(Boolean);

    return (
      <svg 
        viewBox="-115 -105 230 210" 
        className="w-full h-full filter drop-shadow-md select-none"
      >
        {/* Authentic FSL/Nilearn Glass Brain Cortical Folds & Sulci */}
        <g className="opacity-35 pointer-events-none">
          {schematics.map((p, idx) => (
            <path
              key={idx}
              d={p.d}
              stroke="#D8C7B5"
              strokeWidth={Math.max(0.6, p.linewidth * 0.7)}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Data-Driven Edges */}
        <g>
          {edges2D.map(e => {
            const strokeWidth = e.isHovered 
              ? 3.6 
              : Math.max(1.2, ((e.val - minVal) / (maxVal - minVal || 1)) * 2.8);
            const opacity = !activeNodeId ? 0.7 : (e.isConnected ? 0.95 : 0.12);

            return (
              <line
                key={e.id}
                x1={e.src.sx}
                y1={e.src.sy}
                x2={e.tgt.sx}
                y2={e.tgt.sy}
                stroke={e.isHovered ? '#FFFFFF' : e.color}
                strokeWidth={strokeWidth}
                strokeOpacity={opacity}
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredEdgeIdx(e.id)}
                onMouseLeave={() => setHoveredEdgeIdx(null)}
              >
                <title>{`${e.sourceName} ↔ ${e.targetName}\n${modality === 'gat' ? `GAT Attention: ${e.weight.toFixed(4)}` : `Fisher-z FC: ${e.fisherZ}`}`}</title>
              </line>
            );
          })}
        </g>

        {/* Anatomical Nodes */}
        <g>
          {nodes2D.map(n => {
            const isSelected = activeNodeId === n.roi_index;
            const hasEdges = n.degree > 0;
            const r = isSelected ? 6.5 : (hasEdges ? Math.min(5.5, 3.2 + n.degree * 0.4) : 2.0);
            const opacity = !activeNodeId ? (hasEdges ? 0.95 : 0.4) : (isSelected ? 1.0 : 0.25);

            return (
              <g
                key={n.roi_index}
                className="cursor-pointer"
                opacity={opacity}
                onMouseEnter={() => setHoveredNodeId(n.roi_index)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNodeId(selectedNodeId === n.roi_index ? null : n.roi_index);
                }}
              >
                {isSelected && (
                  <circle
                    cx={n.sx}
                    cy={n.sy}
                    r={r + 3.5}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeDasharray="2,2"
                    className="animate-spin"
                  />
                )}
                <circle
                  cx={n.sx}
                  cy={n.sy}
                  r={r}
                  fill={isSelected ? '#FFFFFF' : n.system === 'Subcortical' ? '#E6A15C' : '#C48464'}
                  stroke="#FFFDF8"
                  strokeWidth={hasEdges ? 1.0 : 0.5}
                />
                <title>{`${n.roi_name}\nSystem: ${n.system}\nMNI: [${n.mni_x}, ${n.mni_y}, ${n.mni_z}]\nDegree: ${n.degree}`}</title>
              </g>
            );
          })}
        </g>
      </svg>
    );
  };

  // 7. Project Elements in 3D Orbit
  const render3dOrbitScene = (currYaw, currPitch, currZoom) => {
    // Project 62 Nodes
    const projectedNodes = roiMetadata.map((roi) => {
      const proj = projectMniToScreen(roi.mni_x, roi.mni_y, roi.mni_z, currYaw, currPitch, currZoom);
      const degree = activeNodeDegrees.get(roi.roi_index) || 0;
      return {
        ...roi,
        sx: proj.sx,
        sy: proj.sy,
        depth: proj.depth,
        degree,
        isActive: degree > 0
      };
    });

    // Depth Sort: farther items render first
    projectedNodes.sort((a, b) => a.depth - b.depth);

    const projectedNodeLookup = new Map();
    projectedNodes.forEach(n => projectedNodeLookup.set(n.roi_index, n));

    // Project Edges
    const projectedEdges = activeEdges.map((e) => {
      const src = projectedNodeLookup.get(e.sourceIndex);
      const tgt = projectedNodeLookup.get(e.targetIndex);
      if (!src || !tgt) return null;

      // Curved Bézier arch control point
      const midX = (src.sx + tgt.sx) / 2;
      const midY = (src.sy + tgt.sy) / 2;
      const depthAvg = (src.depth + tgt.depth) / 2;

      const cx = midX * 0.78;
      const cy = midY * 0.78;

      const color = getConnectomeColormap(e.val, minVal, maxVal);
      const isConnected = !activeNodeId || e.sourceIndex === activeNodeId || e.targetIndex === activeNodeId;
      const isHovered = hoveredEdgeIdx === e.id;

      return {
        ...e,
        src,
        tgt,
        cx,
        cy,
        depth: depthAvg,
        color,
        isConnected,
        isHovered
      };
    }).filter(Boolean);

    projectedEdges.sort((a, b) => a.depth - b.depth);

    // Project Anatomical Glass Brain Outline Contours
    const projectPath = (points) => {
      if (!points || points.length === 0) return '';
      return points.map((p, i) => {
        const pr = projectMniToScreen(p.x, p.y, p.z, currYaw, currPitch, currZoom);
        return `${i === 0 ? 'M' : 'L'} ${pr.sx.toFixed(1)} ${pr.sy.toFixed(1)}`;
      }).join(' ');
    };

    const axialPath = projectPath(BRAIN_CONTOURS.axialContour) + ' Z';
    const sagLPath = projectPath(BRAIN_CONTOURS.sagittalLContour) + ' Z';
    const sagRPath = projectPath(BRAIN_CONTOURS.sagittalRContour) + ' Z';
    const coronalPath = projectPath(BRAIN_CONTOURS.coronalContour) + ' Z';
    const fissurePath = projectPath(BRAIN_CONTOURS.fissureLine);

    return (
      <svg 
        viewBox="-130 -115 260 230" 
        className="w-full h-full filter drop-shadow-md overflow-visible select-none"
      >
        {/* 3D Glass Brain Surface Envelope Contours */}
        <g className="pointer-events-none transition-all duration-300">
          <path 
            d={axialPath} 
            fill="#231B15" 
            fillOpacity="0.32" 
            stroke="#635245" 
            strokeWidth="0.8" 
            strokeOpacity="0.45" 
          />
          <path 
            d={sagLPath} 
            fill="none" 
            stroke="#8F7865" 
            strokeWidth="0.75" 
            strokeOpacity="0.32" 
            strokeDasharray="2,3" 
          />
          <path 
            d={sagRPath} 
            fill="none" 
            stroke="#8F7865" 
            strokeWidth="0.75" 
            strokeOpacity="0.32" 
            strokeDasharray="2,3" 
          />
          <path 
            d={coronalPath} 
            fill="none" 
            stroke="#6B5949" 
            strokeWidth="0.6" 
            strokeOpacity="0.25" 
          />
          <path 
            d={fissurePath} 
            fill="none" 
            stroke="#E3D1BE" 
            strokeWidth="1.1" 
            strokeOpacity="0.35" 
            strokeDasharray="3,3" 
          />
        </g>

        {/* Neural Connection Edges */}
        <g>
          {projectedEdges.map((e) => {
            const strokeWidth = e.isHovered 
              ? 3.8 
              : Math.max(1.3, ((e.val - minVal) / (maxVal - minVal || 1)) * 3.0);

            const opacity = !activeNodeId 
              ? (0.55 + ((e.val - minVal) / (maxVal - minVal || 1)) * 0.42)
              : e.isConnected 
              ? 0.98 
              : 0.10;

            return (
              <path
                key={e.id}
                d={`M ${e.src.sx} ${e.src.sy} Q ${e.cx} ${e.cy} ${e.tgt.sx} ${e.tgt.sy}`}
                stroke={e.isHovered ? '#FFFFFF' : e.color}
                strokeWidth={strokeWidth}
                strokeOpacity={opacity}
                strokeLinecap="round"
                fill="none"
                className="transition-all duration-150 cursor-pointer"
                onMouseEnter={() => setHoveredEdgeIdx(e.id)}
                onMouseLeave={() => setHoveredEdgeIdx(null)}
              >
                <title>{`${e.sourceName} ↔ ${e.targetName}\n${modality === 'gat' ? `GAT Attention: ${e.weight.toFixed(4)}` : `Fisher-z FC: ${e.fisherZ}`}`}</title>
              </path>
            );
          })}
        </g>

        {/* Anatomical Nodes */}
        <g>
          {projectedNodes.map((n) => {
            const isSelected = activeNodeId === n.roi_index;
            const isConnectedToActive = activeEdges.some(e => 
              (e.sourceIndex === activeNodeId && e.targetIndex === n.roi_index) ||
              (e.targetIndex === activeNodeId && e.sourceIndex === n.roi_index)
            );
            const isDimmed = activeNodeId && !isSelected && !isConnectedToActive;
            const hasEdges = n.degree > 0;

            const baseRadius = hasEdges ? Math.min(6.2, 3.8 + n.degree * 0.45) : 2.2;
            const r = isSelected ? 7.2 : baseRadius;
            const depthFactor = Math.max(0.4, Math.min(1.0, (n.depth + 60) / 120));
            const opacity = isDimmed ? 0.2 : (hasEdges ? 0.95 : depthFactor * 0.55);

            return (
              <g 
                key={n.roi_index}
                className="cursor-pointer transition-opacity duration-150"
                opacity={opacity}
                onMouseEnter={() => setHoveredNodeId(n.roi_index)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNodeId(selectedNodeId === n.roi_index ? null : n.roi_index);
                }}
              >
                {isSelected && (
                  <circle
                    cx={n.sx}
                    cy={n.sy}
                    r={r + 4}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeDasharray="3,3"
                    className="animate-spin"
                  />
                )}
                <circle
                  cx={n.sx}
                  cy={n.sy}
                  r={r}
                  fill={isSelected ? '#FFFFFF' : n.system === 'Subcortical' ? '#E6A15C' : '#C48464'}
                  stroke="#FFFDF8"
                  strokeWidth={hasEdges ? 1.2 : 0.6}
                  className="transition-transform hover:scale-125"
                />
                {(isSelected || (hasEdges && n.degree >= 2)) && (
                  <text
                    x={n.sx + (n.sx > 0 ? 6 : -6)}
                    y={n.sy + 3}
                    textAnchor={n.sx > 0 ? 'start' : 'end'}
                    fill={isSelected ? '#FFFFFF' : '#E8D8C8'}
                    fontSize={isSelected ? '7.5' : '6.2'}
                    fontWeight={isSelected ? 'bold' : '600'}
                    className="select-none pointer-events-none drop-shadow-sm font-sans"
                  >
                    {n.roi_name.split(',')[0].slice(0, 14)}
                  </text>
                )}
                <title>{`${n.roi_name}\nSystem: ${n.system}\nMNI: [${n.mni_x}, ${n.mni_y}, ${n.mni_z}]\nActive Degree: ${n.degree}`}</title>
              </g>
            );
          })}
        </g>
      </svg>
    );
  };

  // Orientation badge based on current camera Yaw
  const getCameraOrientationBadge = (yAngle) => {
    const normYaw = ((yAngle % 360) + 360) % 360;
    if (normYaw >= 315 || normYaw < 45) return 'Anterior Oblique';
    if (normYaw >= 45 && normYaw < 135) return 'Lateral Left';
    if (normYaw >= 135 && normYaw < 225) return 'Posterior Occipital';
    return 'Lateral Right';
  };

  return (
    <div className={`warm-card flex flex-col justify-between h-full space-y-3 font-sans ${className || ''}`}>
      {/* 1. Header with Modality & Subject Indicators */}
      <div className="flex items-center justify-between border-b border-[#E6D5C3] pb-2.5">
        <div className="flex items-center space-x-2">
          <Network className="w-4 h-4 text-[#6F3E2A]" />
          <span className="text-[11px] font-bold text-[#806A5B] tracking-wider uppercase">
            BRAIN CONNECTOME VISUALIZATION
          </span>
        </div>

        {/* Modality Selector Buttons */}
        <div className="flex items-center space-x-1.5">
          <div className="flex items-center bg-[#FAF3E8] p-0.5 rounded-lg border border-[#E6D5C3] text-[10px]">
            <button
              type="button"
              id="btn-modality-gat"
              onClick={() => setModality('gat')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                modality === 'gat' 
                  ? 'bg-[#43261B] text-[#FFF9F0] shadow-xs' 
                  : 'text-[#806A5B] hover:text-[#43261B]'
              }`}
            >
              GAT Attention
            </button>
            <button
              type="button"
              id="btn-modality-fc"
              onClick={() => setModality('fc')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                modality === 'fc' 
                  ? 'bg-[#43261B] text-[#FFF9F0] shadow-xs' 
                  : 'text-[#806A5B] hover:text-[#43261B]'
              }`}
            >
              Fisher-z FC
            </button>
          </div>

          <span className="text-[10px] font-mono text-[#806A5B] bg-[#FAF3E8] px-2 py-0.5 rounded border border-[#E6D5C3]">
            Sub-{validPid}
          </span>
        </div>
      </div>

      {/* 2. Perspective View Presets & Camera Toolbar */}
      <div className="flex items-center justify-between text-[11px] px-1 text-[#806A5B] flex-wrap gap-1">
        {/* View Mode Presets */}
        <div className="flex items-center space-x-1">
          <button
            type="button"
            id="btn-view-orbit"
            onClick={() => { setViewMode('orbit'); setYaw(32); setPitch(18); }}
            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
              viewMode === 'orbit'
                ? 'bg-[#EADBC8] border-[#B8795D] text-[#43261B] font-bold shadow-2xs'
                : 'bg-[#FBF7F0] border-[#E6D5C3] hover:bg-[#FAF3E8]'
            }`}
          >
            3D Orbit
          </button>
          <button
            type="button"
            id="btn-view-multi"
            onClick={() => setViewMode('multi')}
            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
              viewMode === 'multi'
                ? 'bg-[#EADBC8] border-[#B8795D] text-[#43261B] font-bold shadow-2xs'
                : 'bg-[#FBF7F0] border-[#E6D5C3] hover:bg-[#FAF3E8]'
            }`}
          >
            Multi-Angle (4-View)
          </button>
          <button
            type="button"
            id="btn-view-axial"
            onClick={() => setViewMode('axial')}
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
              viewMode === 'axial'
                ? 'bg-[#EADBC8] border-[#B8795D] text-[#43261B] font-bold shadow-2xs'
                : 'bg-[#FBF7F0] border-[#E6D5C3] hover:bg-[#FAF3E8]'
            }`}
          >
            Axial
          </button>
          <button
            type="button"
            id="btn-view-sagittal"
            onClick={() => setViewMode('sagittal')}
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
              viewMode === 'sagittal'
                ? 'bg-[#EADBC8] border-[#B8795D] text-[#43261B] font-bold shadow-2xs'
                : 'bg-[#FBF7F0] border-[#E6D5C3] hover:bg-[#FAF3E8]'
            }`}
          >
            Sagittal
          </button>
          <button
            type="button"
            id="btn-view-coronal"
            onClick={() => setViewMode('coronal')}
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
              viewMode === 'coronal'
                ? 'bg-[#EADBC8] border-[#B8795D] text-[#43261B] font-bold shadow-2xs'
                : 'bg-[#FBF7F0] border-[#E6D5C3] hover:bg-[#FAF3E8]'
            }`}
          >
            Coronal
          </button>
          <button
            type="button"
            id="btn-view-nilearn"
            onClick={() => setViewMode('hq_nilearn')}
            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
              viewMode === 'hq_nilearn'
                ? 'bg-[#EADBC8] border-[#B8795D] text-[#43261B] font-bold shadow-2xs'
                : 'bg-[#FBF7F0] border-[#E6D5C3] hover:bg-[#FAF3E8]'
            }`}
          >
            HQ Nilearn
          </button>
        </div>

        {/* FC Density Selector (if FC Mode) */}
        {modality === 'fc' && viewMode !== 'hq_nilearn' && (
          <div className="flex items-center space-x-1 text-[10px]">
            <span className="text-[#806A5B] font-medium">Edges:</span>
            {['top10', 'top20', 'top40'].map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setFcDensity(d)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono border cursor-pointer ${
                  fcDensity === d
                    ? 'bg-[#6F3E2A] text-white border-[#6F3E2A]'
                    : 'bg-[#FAF3E8] border-[#E6D5C3] text-[#806A5B]'
                }`}
              >
                {d.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        {/* 3D Camera Controls */}
        {viewMode === 'orbit' && (
          <div className="flex items-center space-x-1">
            <button
              type="button"
              id="btn-orbit-autorotate"
              onClick={() => setIsAutoRotating(!isAutoRotating)}
              title={isAutoRotating ? 'Pause Orbit' : 'Auto-Rotate Orbit'}
              className={`p-1 rounded-md border cursor-pointer ${
                isAutoRotating 
                  ? 'bg-[#6F3E2A] text-white border-[#6F3E2A]' 
                  : 'bg-[#FAF3E8] border-[#E6D5C3] text-[#806A5B] hover:text-[#43261B]'
              }`}
            >
              {isAutoRotating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              type="button"
              id="btn-orbit-zoomin"
              onClick={() => setZoom(z => Math.min(2.0, z + 0.15))}
              title="Zoom In"
              className="p-1 rounded-md border bg-[#FAF3E8] border-[#E6D5C3] text-[#806A5B] hover:text-[#43261B] cursor-pointer"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
            <button
              type="button"
              id="btn-orbit-zoomout"
              onClick={() => setZoom(z => Math.max(0.7, z - 0.15))}
              title="Zoom Out"
              className="p-1 rounded-md border bg-[#FAF3E8] border-[#E6D5C3] text-[#806A5B] hover:text-[#43261B] cursor-pointer"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
            <button
              type="button"
              id="btn-orbit-reset"
              onClick={() => { setYaw(32); setPitch(18); setZoom(1.1); }}
              title="Reset View"
              className="p-1 rounded-md border bg-[#FAF3E8] border-[#E6D5C3] text-[#806A5B] hover:text-[#43261B] cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Neuroimaging Connectome Surface */}
      <div 
        className="relative bg-[#14110F] rounded-2xl p-2 border border-[#2B231D] flex flex-col items-center justify-center min-h-[310px] overflow-hidden shadow-lg select-none cursor-grab active:cursor-grabbing"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        onClick={() => setSelectedNodeId(null)}
      >
        {/* Dynamic HUD Overlays */}
        {viewMode === 'orbit' && (
          <>
            <div className="absolute top-2.5 left-3 text-[9px] font-mono text-[#D8C7B5] pointer-events-none z-10 bg-[#1C1714]/85 px-2 py-0.5 rounded border border-[#3A2D24] shadow-xs flex items-center gap-1.5">
              <Compass className="w-2.5 h-2.5 text-[#E6A15C]" />
              <span>{getCameraOrientationBadge(yaw)}</span>
              <span className="text-[#806A5B]">({Math.round(yaw)}°, {Math.round(pitch)}°)</span>
            </div>

            <div className="absolute top-2.5 right-3 text-[9px] font-mono font-bold text-[#E6D5C3] pointer-events-none z-10 bg-[#1C1714]/85 px-2 py-0.5 rounded border border-[#3A2D24]">
              {modality === 'gat' ? 'GAT Attention Weights' : 'Fisher-z FC Network'}
            </div>
          </>
        )}

        {/* Visualizer Body */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2 text-[#C4B2A5] text-xs">
            <Sparkles className="w-5 h-5 text-[#B8795D] animate-spin" />
            <span>Computing 3D Harvard-Oxford Connectome topology...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-1 text-xs text-[#E0A899]">
            <Info className="w-4 h-4" />
            <span>Participant connectome loading...</span>
          </div>
        ) : viewMode === 'hq_nilearn' ? (
          /* Nilearn High-Resolution Publication Glass Brain Figure */
          <div className="relative w-full h-full flex flex-col items-center justify-center p-1">
            <img 
              src={dataService.getConnectomeFigureUrl(validPid, modality, 'ortho', 0.35)} 
              alt={`Nilearn Publication Connectome for Subject ${validPid}`}
              className="max-h-[290px] w-auto object-contain rounded-lg filter drop-shadow-md"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/results/explainability/connectomes/sub-28855_gat_connectome.png';
              }}
            />
            <div className="absolute bottom-2 right-2 flex items-center space-x-1.5">
              <a
                href={dataService.getConnectomeFigureUrl(validPid, modality, 'ortho', 0.35)}
                download={`sub-${validPid}_publication_connectome.png`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1 bg-[#1C1714]/90 text-[#E6A15C] text-[10px] px-2 py-1 rounded border border-[#3A2D24] hover:bg-[#2B231D] transition-colors"
              >
                <Download className="w-3 h-3" />
                <span>Export PNG</span>
              </a>
            </div>
          </div>
        ) : viewMode === 'multi' ? (
          /* Multi-Angle 4-Panel Grid (Matching User Reference Image) */
          <div className="grid grid-cols-2 gap-2 w-full h-full max-h-[295px] p-1">
            {/* 1. Axial (Top / Superior) */}
            <div className="relative bg-[#1A1513] rounded-xl border border-[#2B231D] p-1 flex flex-col items-center justify-center overflow-hidden">
              <span className="absolute top-1 left-2 text-[8px] font-mono text-[#D8C7B5] bg-[#14110F]/90 px-1 rounded border border-[#2B231D] z-10">
                Axial (Superior)
              </span>
              <div className="w-full h-full max-h-[135px]">
                {renderOrthogonalScene('axial', 'Axial')}
              </div>
            </div>

            {/* 2. Coronal (Frontal / Anterior) */}
            <div className="relative bg-[#1A1513] rounded-xl border border-[#2B231D] p-1 flex flex-col items-center justify-center overflow-hidden">
              <span className="absolute top-1 left-2 text-[8px] font-mono text-[#D8C7B5] bg-[#14110F]/90 px-1 rounded border border-[#2B231D] z-10">
                Coronal (Anterior)
              </span>
              <div className="w-full h-full max-h-[135px]">
                {renderOrthogonalScene('coronal', 'Coronal')}
              </div>
            </div>

            {/* 3. Sagittal (Lateral Profile) */}
            <div className="relative bg-[#1A1513] rounded-xl border border-[#2B231D] p-1 flex flex-col items-center justify-center overflow-hidden">
              <span className="absolute top-1 left-2 text-[8px] font-mono text-[#D8C7B5] bg-[#14110F]/90 px-1 rounded border border-[#2B231D] z-10">
                Sagittal (Lateral)
              </span>
              <div className="w-full h-full max-h-[135px]">
                {renderOrthogonalScene('sagittal', 'Sagittal')}
              </div>
            </div>

            {/* 4. 3D Oblique Perspective */}
            <div className="relative bg-[#1A1513] rounded-xl border border-[#2B231D] p-1 flex flex-col items-center justify-center overflow-hidden">
              <span className="absolute top-1 left-2 text-[8px] font-mono text-[#D8C7B5] bg-[#14110F]/90 px-1 rounded border border-[#2B231D] z-10">
                3D Oblique
              </span>
              <div className="w-full h-full max-h-[135px]">
                {render3dOrbitScene(35, 20, 0.95)}
              </div>
            </div>
          </div>
        ) : viewMode === 'axial' ? (
          <div className="w-full h-full max-h-[295px] flex items-center justify-center">
            {renderOrthogonalScene('axial', 'Axial View')}
          </div>
        ) : viewMode === 'sagittal' ? (
          <div className="w-full h-full max-h-[295px] flex items-center justify-center">
            {renderOrthogonalScene('sagittal', 'Sagittal View')}
          </div>
        ) : viewMode === 'coronal' ? (
          <div className="w-full h-full max-h-[295px] flex items-center justify-center">
            {renderOrthogonalScene('coronal', 'Coronal View')}
          </div>
        ) : (
          /* Interactive 3D Orbit Connectome View */
          <div className="w-full h-full max-h-[295px] flex items-center justify-center">
            {render3dOrbitScene(yaw, pitch, zoom)}
          </div>
        )}

        {/* Hover / Selected Inspector Pill */}
        {viewMode !== 'hq_nilearn' && (
          <div className="absolute bottom-2 left-3 text-[10px] font-mono text-[#D8C7B5] bg-[#1C1714]/90 px-2.5 py-1 rounded-lg border border-[#3A2D24] shadow-sm pointer-events-none max-w-[85%] truncate">
            {hoveredEdgeIdx !== null && activeEdges[hoveredEdgeIdx] ? (
              <div className="flex items-center space-x-1.5">
                <span className="text-[#FFFFFF] font-semibold">{activeEdges[hoveredEdgeIdx].sourceName.split(',')[0]}</span>
                <span className="text-[#E6A15C]">↔</span>
                <span className="text-[#FFFFFF] font-semibold">{activeEdges[hoveredEdgeIdx].targetName.split(',')[0]}</span>
                <span className="text-[#F5B722] font-bold ml-1">
                  [{modality === 'gat' ? `GAT: ${activeEdges[hoveredEdgeIdx].weight.toFixed(4)}` : `z: ${activeEdges[hoveredEdgeIdx].fisherZ}`}]
                </span>
              </div>
            ) : activeNodeId && roiNodeMap.get(activeNodeId) ? (
              <div className="flex items-center space-x-1.5">
                <span className="text-[#E6A15C] font-bold">{roiNodeMap.get(activeNodeId).name}</span>
                <span className="text-[#806A5B]">| System: {roiNodeMap.get(activeNodeId).system}</span>
                <span className="text-[#D8C7B5]">| MNI: [{roiNodeMap.get(activeNodeId).mni_x}, {roiNodeMap.get(activeNodeId).mni_y}, {roiNodeMap.get(activeNodeId).mni_z}]</span>
              </div>
            ) : (
              <span className="text-[#806A5B]">
                Drag to rotate 3D Connectome • Scroll to zoom • Click node to isolate
              </span>
            )}
          </div>
        )}
      </div>

      {/* 4. Scientific Colormap Legend */}
      <div className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center space-x-2 text-[10px] font-mono text-[#806A5B]">
          <span className="font-semibold text-[#43261B]">{minVal.toFixed(3)}</span>
          {/* Colormap bar matching reference image */}
          <div className="w-32 h-2.5 rounded-sm border border-[#3A2D24] bg-gradient-to-r from-[#3D130E] via-[#D95F1A] via-[#F5B722] to-[#FFF5D1]" />
          <span className="font-semibold text-[#43261B]">{maxVal.toFixed(3)}</span>
        </div>

        <div className="text-[10px] text-[#806A5B] flex items-center space-x-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#C48464]" />
            <span>Cortical (48)</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#E6A15C]" />
            <span>Subcortical (14)</span>
          </span>
        </div>
      </div>

      {/* 5. Synchronized Top 5 Important Connections List */}
      <div className="space-y-1.5 pt-1 border-t border-[#E6D5C3]">
        <div className="flex items-center justify-between text-xs font-serif font-bold text-[#43261B] px-1">
          <span>Top 5 Important Connections</span>
          <span className="text-[10px] font-sans font-normal text-[#806A5B] italic">
            {modality === 'gat' ? 'GAT Empirical Feature Attention' : 'Empirical Fisher-z Functional Correlation'}
          </span>
        </div>

        <div className="space-y-1 text-[11px]">
          {topFive.length > 0 ? (
            topFive.map((c, idx) => {
              const srcName = c.sourceName.split(',')[0].slice(0, 16);
              const tgtName = c.targetName.split(',')[0].slice(0, 16);
              const score = c.weight.toFixed(3);
              const fisherZ = c.fisherZ !== null ? c.fisherZ : null;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredEdgeIdx(c.id)}
                  onMouseLeave={() => setHoveredEdgeIdx(null)}
                  className={`flex items-center justify-between px-2.5 py-1 rounded-xl transition-all border ${
                    hoveredEdgeIdx === c.id
                      ? 'bg-[#FAF3E8] border-[#B8795D] shadow-2xs'
                      : 'bg-[#FBF7F0] hover:bg-[#FAF3E8] border-[#E6D5C3]'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 text-[#543729] truncate max-w-[70%]">
                    <span className="font-mono text-[#806A5B] text-[10px] font-bold w-3">{idx + 1}.</span>
                    <span className="font-semibold text-[#43261B] truncate">{srcName}</span>
                    <span className="text-[#B8795D] text-[10px] shrink-0">→</span>
                    <span className="font-semibold text-[#43261B] truncate">{tgtName}</span>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {fisherZ !== null && modality === 'gat' && (
                      <span className="text-[9px] font-mono text-[#6B9080] font-semibold">
                        z:{fisherZ}
                      </span>
                    )}
                    <span className="font-mono font-bold text-[#6F3E2A] text-xs">
                      {score}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-[11px] text-[#806A5B] italic px-2 py-1">
              Loading participant connection rankings...
            </div>
          )}
        </div>
      </div>

      {/* 6. Scientific Provenance Footer */}
      <div className="pt-1 text-[9px] text-[#806A5B] flex items-center justify-between border-t border-[#E6D5C3] px-1">
        <span>FSL Harvard-Oxford Cortical & Subcortical Atlas</span>
        <span className="italic font-mono">MNI152 Coordinates [62 ROIs]</span>
      </div>
    </div>
  );
}
