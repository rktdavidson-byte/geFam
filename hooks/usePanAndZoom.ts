import React, { useState, useEffect, useRef, useCallback } from 'react';

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 8;
const ZOOM_SENSITIVITY = 0.001;

export const usePanAndZoom = (containerRef: React.RefObject<HTMLDivElement>) => {
  const [view, setView] = useState({ zoom: 1, panX: 0 });
  const isPanning = useRef(false);
  const lastMousePos = useRef({ x: 0 });
  // Fix: Explicitly initialize useRef with null. The error "Expected 1 arguments, but got 0"
  // likely points to this line, as `useRef<number>()` can be ambiguous for some tools.
  const animationFrameId = useRef<number | null>(null);

  const handleZoom = useCallback((delta: number, mouseX?: number) => {
    setView(prev => {
      const container = containerRef.current;
      if (!container) return prev;
      
      let clientX = mouseX;
      if (clientX === undefined) {
        clientX = container.clientWidth / 2;
      }

      const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * (1 - delta)));
      
      const worldX = (clientX - prev.panX) / prev.zoom;
      const newPanX = clientX - worldX * newZoom;

      return { zoom: newZoom, panX: newPanX };
    });
  }, [containerRef]);

  const handleWheel = useCallback((event: WheelEvent) => {
    event.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    handleZoom(event.deltaY * ZOOM_SENSITIVITY, event.clientX - rect.left);
  }, [containerRef, handleZoom]);

  const handleMouseDown = useCallback((event: MouseEvent | TouchEvent) => {
    isPanning.current = true;
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    lastMousePos.current = { x: clientX };
    if (containerRef.current) containerRef.current.style.cursor = 'grabbing';
    if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
  }, [containerRef]);

  const handleMouseMove = useCallback((event: MouseEvent | TouchEvent) => {
    if (!isPanning.current) return;

    animationFrameId.current = requestAnimationFrame(() => {
        const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
        const deltaX = clientX - lastMousePos.current.x;
        
        setView(prev => ({ ...prev, panX: prev.panX + deltaX }));
        lastMousePos.current = { x: clientX };
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    isPanning.current = false;
    if (containerRef.current) containerRef.current.style.cursor = 'grab';
    if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
  }, [containerRef]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('mousedown', handleMouseDown);
    container.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseleave', handleMouseUp); // Stop panning if mouse leaves window
    
    container.addEventListener('touchstart', handleMouseDown, { passive: true });
    container.addEventListener('touchmove', handleMouseMove, { passive: true });
    window.addEventListener('touchend', handleMouseUp);
    
    return () => {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        container.removeEventListener('wheel', handleWheel);
        container.removeEventListener('mousedown', handleMouseDown);
        container.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('mouseleave', handleMouseUp);
        container.removeEventListener('touchstart', handleMouseDown);
        container.removeEventListener('touchmove', handleMouseMove);
        window.removeEventListener('touchend', handleMouseUp);
    };
  }, [containerRef, handleWheel, handleMouseDown, handleMouseMove, handleMouseUp]);
  
  const handleZoomIn = () => handleZoom(-0.25);
  const handleZoomOut = () => handleZoom(0.25);
  
  return { ...view, handleZoomIn, handleZoomOut };
};