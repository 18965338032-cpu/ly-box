import React from 'react';

interface ActionButtonsProps {
  onPress: (key: 'triangle' | 'circle' | 'cross' | 'square', pressed: boolean) => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ onPress }) => {
  const btnBase = "absolute w-10 h-10 rounded-full shadow-md border-b-4 border-black/80 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center bg-opacity-90 backdrop-blur-sm";
  
  return (
    <div className="relative w-28 h-28">
      {/* Triangle (Top) */}
      <button
        className={`${btnBase} top-0 left-1/2 -translate-x-1/2 bg-green-500/20 text-green-400 font-bold`}
        onPointerDown={() => onPress('triangle', true)}
        onPointerUp={() => onPress('triangle', false)}
        onPointerLeave={() => onPress('triangle', false)}
      >
        ▲
      </button>

      {/* Circle (Right) */}
      <button
        className={`${btnBase} right-0 top-1/2 -translate-y-1/2 bg-red-500/20 text-red-400 font-bold`}
        onPointerDown={() => onPress('circle', true)}
        onPointerUp={() => onPress('circle', false)}
        onPointerLeave={() => onPress('circle', false)}
      >
        ●
      </button>

      {/* Cross (Bottom) */}
      <button
        className={`${btnBase} bottom-0 left-1/2 -translate-x-1/2 bg-blue-500/20 text-blue-400 font-bold`}
        onPointerDown={() => onPress('cross', true)}
        onPointerUp={() => onPress('cross', false)}
        onPointerLeave={() => onPress('cross', false)}
      >
        ✖
      </button>

      {/* Square (Left) */}
      <button
        className={`${btnBase} left-0 top-1/2 -translate-y-1/2 bg-pink-500/20 text-pink-400 font-bold`}
        onPointerDown={() => onPress('square', true)}
        onPointerUp={() => onPress('square', false)}
        onPointerLeave={() => onPress('square', false)}
      >
        ■
      </button>
    </div>
  );
};