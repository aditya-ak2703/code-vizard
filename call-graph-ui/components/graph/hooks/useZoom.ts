import { useCallback, useState, useRef } from 'react';

interface TouchState {
  touches: React.TouchList | null;
  distance: number;
  center: { x: number; y: number };
}

interface UseZoomOptions {
  minZoom?: number;
  maxZoom?: number;
  initialZoom?: number;
}

interface UseZoomReturn {
  zoom: number;
  pan: { x: number; y: number };
  isDragging: boolean;
  svgRef: React.RefObject<SVGSVGElement | null>;
  zoomHandlers: {
    onWheel: (e: React.WheelEvent) => void;
    onMouseDown: (e: React.MouseEvent) => void;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseUp: () => void;
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: () => void;
  };
  zoomActions: {
    zoomIn: () => void;
    zoomOut: () => void;
    resetZoom: () => void;
    setZoom: (zoom: number) => void;
    setPan: (pan: { x: number; y: number }) => void;
  };
  transformStyle: React.CSSProperties;
}

export const useZoom = (options: UseZoomOptions = {}): UseZoomReturn => {
  const {
    minZoom = 0.1,
    maxZoom = 5,
    initialZoom = 1
  } = options;

  const svgRef = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(initialZoom);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [lastPan, setLastPan] = useState({ x: 0, y: 0 });
  const [touchStart, setTouchStart] = useState<TouchState>({
    touches: null,
    distance: 0,
    center: { x: 0, y: 0 }
  });

  // Utility functions
  const getDistance = (touch1: React.Touch, touch2: React.Touch) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getCenter = (touch1: React.Touch, touch2: React.Touch) => {
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2
    };
  };

  const clampZoom = useCallback((newZoom: number) => {
    return Math.max(minZoom, Math.min(maxZoom, newZoom));
  }, [minZoom, maxZoom]);

  // Mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    
    // Check if the event target is a group element (rect with group class)
    const target = e.target as HTMLElement;
    if (target.classList.contains('groupRect') || target.closest('.groupRect')) {
      return; // Don't zoom when interacting with groups
    }
    
    const delta = e.deltaY > 0 ? 0.98 : 1.02;
    const newZoom = clampZoom(zoom * delta);
    
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const zoomPointX = (mouseX - pan.x) / zoom;
      const zoomPointY = (mouseY - pan.y) / zoom;
      
      const newPanX = mouseX - zoomPointX * newZoom;
      const newPanY = mouseY - zoomPointY * newZoom;
      
      setZoom(newZoom);
      setPan({ x: newPanX, y: newPanY });
    }
  }, [zoom, pan, clampZoom]);

  // Mouse drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only handle panning if the target is the SVG itself, not child elements
    if (e.target === e.currentTarget && e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      setLastPan(pan);
    }
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      setPan({
        x: lastPan.x + deltaX,
        y: lastPan.y + deltaY
      });
    }
  }, [isDragging, dragStart, lastPan]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const distance = getDistance(e.touches[0], e.touches[1]);
      const center = getCenter(e.touches[0], e.touches[1]);
      setTouchStart({
        touches: e.touches,
        distance,
        center
      });
    } else if (e.touches.length === 1) {
      setTouchStart({
        touches: e.touches,
        distance: 0,
        center: { x: e.touches[0].clientX, y: e.touches[0].clientY }
      });
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    
    if (e.touches.length === 2 && touchStart.touches) {
      const distance = getDistance(e.touches[0], e.touches[1]);
      const center = getCenter(e.touches[0], e.touches[1]);
      
      // Reduce pinch zoom sensitivity by dampening the scale factor
      const rawScale = distance / touchStart.distance;
      const dampenedScale = 1 + (rawScale - 1) * 0.5; // Reduce sensitivity by 50%
      const newZoom = clampZoom(zoom * dampenedScale);
      
      const rect = svgRef.current?.getBoundingClientRect();
      if (rect) {
        const centerX = center.x - rect.left;
        const centerY = center.y - rect.top;
        
        const zoomPointX = (centerX - pan.x) / zoom;
        const zoomPointY = (centerY - pan.y) / zoom;
        
        const newPanX = centerX - zoomPointX * newZoom;
        const newPanY = centerY - zoomPointY * newZoom;
        
        setZoom(newZoom);
        setPan({ x: newPanX, y: newPanY });
      }
      
      setTouchStart({
        touches: e.touches,
        distance,
        center
      });
    } else if (e.touches.length === 1) {
      const touch = e.touches[0];
      const rect = svgRef.current?.getBoundingClientRect();
      if (rect && touchStart.touches && touchStart.touches.length === 1) {
        const deltaX = touch.clientX - touchStart.touches[0].clientX;
        const deltaY = touch.clientY - touchStart.touches[0].clientY;
        setPan({
          x: pan.x + deltaX,
          y: pan.y + deltaY
        });
        setTouchStart({
          touches: e.touches,
          distance: 0,
          center: { x: touch.clientX, y: touch.clientY }
        });
      }
    }
  }, [zoom, pan, touchStart, clampZoom]);

  const handleTouchEnd = useCallback(() => {
    setTouchStart({
      touches: null,
      distance: 0,
      center: { x: 0, y: 0 }
    });
  }, []);

  // Zoom actions
  const zoomIn = useCallback(() => {
    setZoom(prev => clampZoom(prev * 1.05));
  }, [clampZoom]);

  const zoomOut = useCallback(() => {
    setZoom(prev => clampZoom(prev * 0.95));
  }, [clampZoom]);

  const resetZoom = useCallback(() => {
    setZoom(initialZoom);
    setPan({ x: 0, y: 0 });
  }, [initialZoom]);

  const setZoomValue = useCallback((newZoom: number) => {
    setZoom(clampZoom(newZoom));
  }, [clampZoom]);

  const setPanValue = useCallback((newPan: { x: number; y: number }) => {
    setPan(newPan);
  }, []);

  return {
    zoom,
    pan,
    isDragging,
    svgRef,
    zoomHandlers: {
      onWheel: handleWheel,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
    zoomActions: {
      zoomIn,
      zoomOut,
      resetZoom,
      setZoom: setZoomValue,
      setPan: setPanValue,
    },
    transformStyle: {
      cursor: isDragging ? 'grabbing' : 'grab',
      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
      transformOrigin: '0 0'
    }
  };
};
