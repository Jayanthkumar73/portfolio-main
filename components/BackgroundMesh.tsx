import React from 'react';

interface BackgroundMeshProps {
  isDarkMode: boolean;
}

export const BackgroundMesh: React.FC<BackgroundMeshProps> = ({ isDarkMode }) => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Subtle radial accent — top left */}
      <div
        className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.12]"
        style={{
          background: isDarkMode
            ? 'radial-gradient(circle, #818cf8 0%, transparent 70%)'
            : 'radial-gradient(circle, #6366f1 0%, transparent 70%)',
        }}
      />
      {/* Subtle radial accent — bottom right */}
      <div
        className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.08]"
        style={{
          background: isDarkMode
            ? 'radial-gradient(circle, #a78bfa 0%, transparent 70%)'
            : 'radial-gradient(circle, #a78bfa 0%, transparent 70%)',
        }}
      />
    </div>
  );
};
