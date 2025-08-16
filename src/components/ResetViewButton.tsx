import React from 'react';

interface ResetViewButtonProps {
  onReset: () => void;
}

export const ResetViewButton: React.FC<ResetViewButtonProps> = ({ onReset }) => (
  <button
    onClick={onReset}
    className="absolute top-4 right-4 px-4 py-2 bg-amber-500 text-black font-semibold rounded-lg z-10 hover:bg-amber-400 transition"
  >
    back
  </button>
);
