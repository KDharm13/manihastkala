import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import './ImageLightbox.css';

const ImageLightbox = ({ images, initialIndex = 0, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleZoomIn = (e) => {
    e.stopPropagation();
    setScale(prev => Math.min(prev + 0.4, 4));
  };

  const handleZoomOut = (e) => {
    e.stopPropagation();
    setScale(prev => {
      const next = Math.max(prev - 0.4, 1);
      if (next === 1) {
        setPosition({ x: 0, y: 0 }); // reset pan position if scale is 1
      }
      return next;
    });
  };

  const handleReset = (e) => {
    e.stopPropagation();
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev + 1) % images.length);
    handleReset(e);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev - 1 + images.length) % images.length);
    handleReset(e);
  };

  // Dragging/Panning event handlers
  const handleMouseDown = (e) => {
    e.preventDefault();
    if (scale <= 1) return; // only allow panning when zoomed in
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="image-lightbox-overlay" onClick={onClose}>
      {/* Lightbox Toolbar */}
      <div className="lightbox-header" onClick={e => e.stopPropagation()}>
        <div className="lightbox-controls">
          <button className="control-btn" onClick={handleZoomOut} disabled={scale <= 1} title="Zoom Out">
            <ZoomOut size={20} />
          </button>
          <span className="zoom-indicator">{Math.round(scale * 100)}%</span>
          <button className="control-btn" onClick={handleZoomIn} disabled={scale >= 4} title="Zoom In">
            <ZoomIn size={20} />
          </button>
          {scale > 1 && (
            <button className="control-btn reset" onClick={handleReset} title="Reset View">
              <RotateCcw size={18} />
            </button>
          )}
        </div>
        <button className="close-btn" onClick={onClose} title="Close Image Overlay">
          <X size={24} />
        </button>
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <button className="lightbox-nav-btn prev-btn" onClick={handlePrev} aria-label="Previous image">
            <ChevronLeft size={36} />
          </button>
          <button className="lightbox-nav-btn next-btn" onClick={handleNext} aria-label="Next image">
            <ChevronRight size={36} />
          </button>
        </>
      )}

      {/* Lightbox Main Image Area */}
      <div 
        className="lightbox-img-viewport" 
        onClick={onClose}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
      >
        <div 
          className="lightbox-image-wrapper"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.15s ease-out'
          }}
          onClick={e => e.stopPropagation()}
        >
          <img 
            src={images[currentIndex]} 
            alt="Detail view of product" 
            className="lightbox-active-img"
          />
        </div>
      </div>
      
      {/* Help Overlay when zoomed */}
      {scale > 1 && (
        <div className="lightbox-help-hint" onClick={e => e.stopPropagation()}>
          Drag / pan the image to view different detailing areas.
        </div>
      )}
    </div>
  );
};

export default ImageLightbox;
