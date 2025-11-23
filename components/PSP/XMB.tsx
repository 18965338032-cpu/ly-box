import React, { useEffect, useRef, useState } from 'react';
import { ButtonState } from '../../types';

interface XMBProps {
  inputs: ButtonState;
  onLaunchGame: () => void;
  volume: number;
}

// --- Icons (SVG) ---
const Icons = {
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M2 12l2-2 2 2-2 2-2-2zm20 0l-2-2-2 2 2 2 2-2zm-10-8l2 2-2 2-2-2 2-2zm0 16l2 2-2 2-2-2 2-2z" />
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
    </svg>
  ),
  Game: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
    </svg>
  ),
  Network: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
    </svg>
  ),
  UMD: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full opacity-50">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z" />
    </svg>
  ),
  MemoryStick: () => (
     <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M6 2h8v6h-2v-4h-6v16h12v-10h2v12h-16z"/>
        <rect x="8" y="12" width="2" height="2"/>
        <rect x="8" y="15" width="2" height="2"/>
     </svg>
  ),
  File: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
    </svg>
  )
};

// --- Wave Background ---
const WaveBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let t = 0;
    const draw = () => {
      if (!ctx) return;
      t += 0.01;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Gradiant Back
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0f0f0f');
      grad.addColorStop(1, '#222');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Waves
      const drawWave = (phase: number, color: string, speed: number, amp: number) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        for (let x = 0; x < w; x++) {
          const y = h / 2 + Math.sin(x * 0.01 + t * speed + phase) * amp + Math.sin(x * 0.02 + t) * (amp/2);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawWave(0, 'rgba(255, 255, 255, 0.1)', 1, 40);
      drawWave(2, 'rgba(255, 255, 255, 0.05)', 1.5, 30);
      drawWave(4, 'rgba(255, 255, 255, 0.03)', 0.5, 60);

      requestAnimationFrame(draw);
    };
    const animation = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animation);
  }, []);

  return <canvas ref={canvasRef} width={480} height={272} className="absolute inset-0 z-0" />;
};

// --- Data ---
const MENU_STRUCTURE = [
  { id: 'settings', label: 'Settings', icon: Icons.Settings, items: [] },
  { 
    id: 'game', 
    label: 'Game', 
    icon: Icons.Game, 
    items: [
        { id: 'umd', label: 'UMD', subLabel: 'No Disc Inserted', icon: Icons.UMD, active: false },
        { id: 'ms', label: 'Memory Stick', subLabel: '768 MB Free', icon: Icons.MemoryStick, active: true, 
          children: [
              { id: 'fighter', label: 'Retro Pocket Fighter', subLabel: 'Version 1.0', icon: Icons.File, playable: true }
          ]
        }
    ] 
  },
  { id: 'network', label: 'Network', icon: Icons.Network, items: [] },
];

export const XMB: React.FC<XMBProps> = ({ inputs, onLaunchGame, volume }) => {
  const [catIndex, setCatIndex] = useState(1); // Start at Game
  const [itemIndex, setItemIndex] = useState(0); // Start at top item
  const [subMenuIndex, setSubMenuIndex] = useState<number | null>(null); // If expanded
  const [showGamePreview, setShowGamePreview] = useState(false);
  
  // Edge detection refs
  const prevInputs = useRef(inputs);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Init Audio
  useEffect(() => {
      try {
          const Ctx = window.AudioContext || (window as any).webkitAudioContext;
          if (!Ctx) return;
          
          const ctx = new Ctx();
          audioContextRef.current = ctx;
          
          const masterGain = ctx.createGain();
          masterGain.gain.value = volume * 0.15; // Lower base volume for ambient
          masterGain.connect(ctx.destination);
          gainNodeRef.current = masterGain;

          // Create an ethereal pad chord (F Major 7 add 9)
          const frequencies = [174.61, 220.00, 261.63, 349.23]; // F3, A3, C4, F4
          
          frequencies.forEach((freq, i) => {
              const osc = ctx.createOscillator();
              osc.type = 'sine';
              osc.frequency.value = freq;
              
              // Individual gain to balance
              const oscGain = ctx.createGain();
              oscGain.gain.value = 0.2 / (i + 1);
              
              // Slight detuning for warmth
              osc.detune.value = Math.random() * 10 - 5;

              osc.connect(oscGain);
              oscGain.connect(masterGain);
              osc.start();
          });

      } catch (e) {
          console.error("Audio init failed", e);
      }

      return () => {
          if (audioContextRef.current) {
              audioContextRef.current.close();
          }
      };
  }, []);

  // Update Volume
  useEffect(() => {
      if (gainNodeRef.current && audioContextRef.current) {
          // Smooth volume transition
          gainNodeRef.current.gain.setTargetAtTime(volume * 0.15, audioContextRef.current.currentTime, 0.1);
      }
  }, [volume]);

  useEffect(() => {
    const prev = prevInputs.current;
    
    // Horizontal (Categories)
    if (subMenuIndex === null) {
        if (inputs.right && !prev.right) {
            setCatIndex(c => Math.min(c + 1, MENU_STRUCTURE.length - 1));
            setItemIndex(0);
        }
        if (inputs.left && !prev.left) {
            setCatIndex(c => Math.max(c - 1, 0));
            setItemIndex(0);
        }
    }

    // Vertical (Items)
    const currentCategory = MENU_STRUCTURE[catIndex];
    if (currentCategory.items.length > 0 && subMenuIndex === null) {
        if (inputs.down && !prev.down) {
            setItemIndex(i => Math.min(i + 1, currentCategory.items.length - 1));
        }
        if (inputs.up && !prev.up) {
            setItemIndex(i => Math.max(i - 1, 0));
        }
    }

    // Sub-menu nav (Selecting a game inside Memory Stick)
    if (subMenuIndex !== null) {
         // If we are deep in menu
         const parentItem = currentCategory.items[itemIndex];
         const children = parentItem.children || [];
         
         if (inputs.down && !prev.down) {
            setSubMenuIndex(i => Math.min((i || 0) + 1, children.length - 1));
         }
         if (inputs.up && !prev.up) {
            setSubMenuIndex(i => Math.max((i || 0) - 1, 0));
         }
         if (inputs.circle && !prev.circle) {
             // Back
             setSubMenuIndex(null);
             setShowGamePreview(false);
         }
         if (inputs.cross && !prev.cross) {
             // Select Game
             const selected = children[subMenuIndex || 0];
             if (selected && selected.playable) {
                 // Stop audio before launching
                 if (audioContextRef.current) {
                     const now = audioContextRef.current.currentTime;
                     gainNodeRef.current?.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
                     setTimeout(onLaunchGame, 500);
                 } else {
                    onLaunchGame();
                 }
             }
         }
    } else {
        // Top level interaction
        if (inputs.cross && !prev.cross) {
            const item = currentCategory.items[itemIndex];
            if (item && item.children) {
                setSubMenuIndex(0);
                setShowGamePreview(true);
            }
        }
    }

    prevInputs.current = inputs;
  }, [inputs, catIndex, itemIndex, subMenuIndex, onLaunchGame]);

  const category = MENU_STRUCTURE[catIndex];
  const items = category.items;

  return (
    <div className="w-full h-full relative overflow-hidden font-sans text-white select-none">
      <WaveBackground />

      {/* Time Top Right */}
      <div className="absolute top-2 right-4 text-xs text-zinc-300 drop-shadow-md font-mono">
        10:45 PM
      </div>
      
      {/* Battery Top Right */}
      <div className="absolute top-2 right-20 flex gap-1 items-center">
          <div className="w-4 h-2 border border-zinc-300 flex p-[1px]">
              <div className="h-full w-[80%] bg-white"></div>
          </div>
      </div>

      {/* Main Cross Axis */}
      <div className="absolute inset-0 flex flex-col justify-center">
          
          {/* Horizontal Categories */}
          <div className="flex items-center transition-all duration-300" 
               style={{ transform: `translateX(calc(50% - ${catIndex * 80 + 40}px))` }}>
             {MENU_STRUCTURE.map((cat, idx) => (
                 <div key={cat.id} className={`w-20 flex flex-col items-center transition-all duration-300 ${idx === catIndex ? 'opacity-100 scale-110' : 'opacity-40 scale-90'}`}>
                     <div className="w-12 h-12 drop-shadow-lg">
                         <cat.icon />
                     </div>
                     {idx === catIndex && subMenuIndex === null && (
                         <span className="text-[10px] mt-1 tracking-widest uppercase drop-shadow-md">{cat.label}</span>
                     )}
                 </div>
             ))}
          </div>
          
          {/* Vertical Items */}
          <div className="absolute top-[55%] left-1/2 transform -translate-x-1/2 w-64">
             {items.map((item, idx) => (
                 <div key={item.id} 
                      className={`flex items-center py-2 transition-all duration-200 ${
                          idx === itemIndex && subMenuIndex === null ? 'opacity-100 translate-x-4' : 
                          subMenuIndex !== null && idx === itemIndex ? 'opacity-80 -translate-y-24 scale-75' :
                          'opacity-0' 
                      }`}
                      style={{ display: Math.abs(idx - itemIndex) > 1 && subMenuIndex === null ? 'none' : 'flex' }}
                 >
                     <div className="w-10 h-10 mr-4 drop-shadow-md">
                         <item.icon />
                     </div>
                     <div>
                         <div className="text-sm font-bold drop-shadow-md">{item.label}</div>
                         <div className="text-[9px] text-zinc-300 drop-shadow-md">{item.subLabel}</div>
                     </div>
                 </div>
             ))}
          </div>

          {/* Sub Menu (Expanded Memory Stick) */}
          {subMenuIndex !== null && category.items[itemIndex]?.children && (
             <div className="absolute top-[50%] left-1/2 ml-8 transform w-64 flex flex-col gap-4 animate-slide-in">
                  {category.items[itemIndex].children!.map((child, idx) => (
                      <div key={child.id} 
                           className={`flex items-center transition-all duration-200 ${idx === subMenuIndex ? 'scale-110 ml-4' : 'opacity-60'}`}>
                           {/* Game Icon Box */}
                           <div className="w-16 h-10 bg-zinc-800 rounded border border-zinc-600 flex items-center justify-center mr-3 shadow-lg overflow-hidden relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-900 opacity-80"></div>
                                <span className="relative z-10 text-[8px] font-bold text-center leading-tight">POCKET<br/>FIGHTER</span>
                           </div>
                           <div>
                               <div className="text-sm font-bold text-white drop-shadow-md">{child.label}</div>
                               <div className="text-[9px] text-zinc-300">{child.subLabel}</div>
                           </div>
                      </div>
                  ))}
             </div>
          )}
          
          {/* Big Background Preview for Game */}
          {showGamePreview && (
              <div className="absolute top-20 left-10 w-40 h-24 bg-transparent pointer-events-none opacity-0 animate-fade-in-slow" style={{ opacity: 1 }}>
                 {/* Simulated loading video/image preview */}
                 <div className="text-6xl font-bold text-white/5 absolute -top-10 -left-10 whitespace-nowrap">FIGHT</div>
              </div>
          )}
      </div>
    </div>
  );
};