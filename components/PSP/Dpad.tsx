import React from 'react';

interface DpadProps {
  onPress: (key: 'up' | 'down' | 'left' | 'right', pressed: boolean) => void;
}

export const Dpad: React.FC<DpadProps> = ({ onPress }) => {
  const btnClass = "absolute w-8 h-8 bg-zinc-900 hover:bg-zinc-800 active:bg-black cursor-pointer flex items-center justify-center border border-zinc-800";
  const arrowClass = "text-zinc-500 text-xs select-none group-active:text-red-500";

  return (
    <div className="relative w-24 h-24 bg-black rounded-full flex items-center justify-center shadow-[inset_0_0_10px_rgba(0,0,0,1)] border border-zinc-800">
      {/* Center pivot */}
      <div className="w-4 h-4 bg-zinc-900 rounded-full z-10 opacity-50"></div>

      {/* UP */}
      <button
        className={`${btnClass} top-1 rounded-t-md group`}
        onPointerDown={() => onPress('up', true)}
        onPointerUp={() => onPress('up', false)}
        onPointerLeave={() => onPress('up', false)}
      >
        <span className={`${arrowClass} rotate-0`}>▲</span>
      </button>

      {/* DOWN */}
      <button
        className={`${btnClass} bottom-1 rounded-b-md group`}
        onPointerDown={() => onPress('down', true)}
        onPointerUp={() => onPress('down', false)}
        onPointerLeave={() => onPress('down', false)}
      >
        <span className={`${arrowClass} rotate-180`}>▲</span>
      </button>

      {/* LEFT */}
      <button
        className={`${btnClass} left-1 rounded-l-md group`}
        onPointerDown={() => onPress('left', true)}
        onPointerUp={() => onPress('left', false)}
        onPointerLeave={() => onPress('left', false)}
      >
        <span className={`${arrowClass} -rotate-90`}>▲</span>
      </button>

      {/* RIGHT */}
      <button
        className={`${btnClass} right-1 rounded-r-md group`}
        onPointerDown={() => onPress('right', true)}
        onPointerUp={() => onPress('right', false)}
        onPointerLeave={() => onPress('right', false)}
      >
        <span className={`${arrowClass} rotate-90`}>▲</span>
      </button>
    </div>
  );
};