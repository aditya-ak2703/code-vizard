import React from 'react';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  currentZoom: number;
  style?: React.CSSProperties;
  className?: string;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onReset,
  currentZoom,
  style,
  className
}) => {
  const defaultStyle: React.CSSProperties = {
    position: 'fixed',
    top: '10px',
    right: '10px',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    ...style
  };

  return (
    <div style={defaultStyle} className={className}>
      <button 
        onClick={onZoomIn}
        style={{ 
          padding: '8px 12px', 
          fontSize: '16px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          backgroundColor: 'white',
          cursor: 'pointer'
        }}
        title="Zoom In"
      >
        +
      </button>
      <button 
        onClick={onZoomOut}
        style={{ 
          padding: '8px 12px', 
          fontSize: '16px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          backgroundColor: 'white',
          cursor: 'pointer'
        }}
        title="Zoom Out"
      >
        -
      </button>
      <button 
        onClick={onReset}
        style={{ 
          padding: '8px 12px', 
          fontSize: '12px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          backgroundColor: 'white',
          cursor: 'pointer'
        }}
        title="Reset View"
      >
        Reset
      </button>
      <div style={{
        padding: '4px 8px',
        fontSize: '12px',
        textAlign: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: '4px',
        border: '1px solid #ccc'
      }}>
        {Math.round(currentZoom * 100)}%
      </div>
    </div>
  );
};
