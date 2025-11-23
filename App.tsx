import React, { useState, useEffect, useRef } from 'react';
import { Dpad } from './components/PSP/Dpad';
import { ActionButtons } from './components/PSP/ActionButtons';
import { GameEngine } from './components/Game/Engine';
import { XMB } from './components/PSP/XMB';
import { ButtonState, GameState, SystemState } from './types';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<ButtonState>({
    up: false, down: false, left: false, right: false,
    triangle: false, circle: false, cross: false, square: false,
    start: false, select: false
  });
  
  const [powerOn, setPowerOn] = useState(false);
  const [systemState, setSystemState] = useState<SystemState>(SystemState.OFF);
  const [bootProgress, setBootProgress] = useState(0);
  
  // Audio / Volume State
  const [volume, setVolume] = useState(0.5);
  const [showVolumeOSD, setShowVolumeOSD] = useState(false);
  const volumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keyboard mappings
  useEffect(() => {
    const handleKey = (e: KeyboardEvent, isDown: boolean) => {
      const key = e.key.toLowerCase();
      const newInputs = { ...inputs };
      let changed = false;

      switch(key) {
        case 'w': case 'arrowup': newInputs.up = isDown; changed = true; break;
        case 's': case 'arrowdown': newInputs.down = isDown; changed = true; break;
        case 'a': case 'arrowleft': newInputs.left = isDown; changed = true; break;
        case 'd': case 'arrowright': newInputs.right = isDown; changed = true; break;
        case 'k': newInputs.cross = isDown; changed = true; break; // Jump / Select
        case 'j': newInputs.square = isDown; changed = true; break; // Punch
        case 'i': newInputs.triangle = isDown; changed = true; break; // Kick
        case 'l': newInputs.circle = isDown; changed = true; break; // Special / Back
        case 'enter': newInputs.start = isDown; changed = true; break;
      }

      if (changed) setInputs(prev => ({ ...prev, ...newInputs }));
    };

    const down = (e: KeyboardEvent) => handleKey(e, true);
    const up = (e: KeyboardEvent) => handleKey(e, false);

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
        window.removeEventListener('keydown', down);
        window.removeEventListener('keyup', up);
    };
  }, []);

  // Power Cycle Logic
  useEffect(() => {
    if (powerOn) {
        setSystemState(SystemState.BOOT_LOGO);
        // Simulate Boot Sequence
        let p = 0;
        const interval = setInterval(() => {
            p += 2;
            setBootProgress(p);
            if (p >= 100) {
                clearInterval(interval);
                setSystemState(SystemState.XMB);
            }
        }, 30);
        return () => clearInterval(interval);
    } else {
        setSystemState(SystemState.OFF);
        setBootProgress(0);
    }
  }, [powerOn]);

  const handleLaunchGame = () => {
      // Boot Animation
      setSystemState(SystemState.GAME_BOOT);
      setTimeout(() => {
          setSystemState(SystemState.GAME_RUNNING);
      }, 2500); // 2.5s PSP White Screen
  };

  const handleVolumeChange = () => {
      setVolume(prev => {
          if (prev >= 1) return 0;
          if (prev >= 0.6) return 1;
          if (prev >= 0.3) return 0.6;
          return 0.3;
      });
      
      setShowVolumeOSD(true);
      if (volumeTimeoutRef.current) clearTimeout(volumeTimeoutRef.current);
      volumeTimeoutRef.current = setTimeout(() => {
          setShowVolumeOSD(false);
      }, 2000);
  };

  const handleButtonPress = (key: keyof ButtonState, pressed: boolean) => {
    setInputs(prev => ({ ...prev, [key]: pressed }));
  };

  const renderScreenContent = () => {
      switch (systemState) {
          case SystemState.OFF:
              return (
                <div className="w-full h-full bg-black flex items-center justify-center">
                    <span className="text-zinc-800 text-xs font-mono tracking-widest opacity-20">SYSTEM OFF</span>
                </div>
              );
          case SystemState.BOOT_LOGO:
              return (
                 <div className="w-full h-full bg-white flex items-center justify-center animate-fade-in">
                     <div className="text-4xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500 animate-pulse">
                         SONY
                     </div>
                     <div className="absolute bottom-4 text-[10px] text-black tracking-widest font-bold opacity-50">
                         Computer Entertainment
                     </div>
                 </div>
              );
          case SystemState.XMB:
              return <XMB inputs={inputs} onLaunchGame={handleLaunchGame} volume={volume} />;
          case SystemState.GAME_BOOT:
              return (
                  <div className="w-full h-full bg-white flex items-center justify-center animate-fade-in relative overflow-hidden">
                      {/* The PSP Game Boot Logo */}
                      <div className="relative z-10">
                          <div className="text-5xl font-bold italic tracking-tighter text-black transform -skew-x-12">
                              PSP
                          </div>
                          <div className="text-[8px] text-black text-center tracking-[0.5em] mt-1">PlayStation Portable</div>
                      </div>
                      {/* Fancy ethereal swoosh */}
                      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-pink-200/30 to-blue-200/30 animate-pulse"></div>
                  </div>
              );
          case SystemState.GAME_RUNNING:
              return (
                <div className="w-full h-full relative bg-black">
                    <div className="scanlines"></div>
                    <GameEngine inputs={inputs} onGameStateChange={(state) => {}} />
                </div>
              );
          default:
              return null;
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-900 p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-800 via-zinc-900 to-black opacity-50"></div>
      
      {/* Instructions */}
      <div className="absolute top-4 left-4 text-zinc-500 text-xs font-mono hidden md:block">
        <p className="font-bold text-zinc-400 mb-2">CONTROLS (KEYBOARD):</p>
        <ul className="space-y-1">
            <li>WASD / Arrows : Move/Nav</li>
            <li>J : Square (Punch)</li>
            <li>K : Cross (Jump / Select)</li>
            <li>I : Triangle (Kick)</li>
            <li>L : Circle (Back)</li>
            <li>Enter : Start</li>
        </ul>
      </div>

      {/* PSP Body - Red & Black Edition */}
      <div className="relative w-[760px] h-[340px] bg-gradient-to-br from-red-700 via-red-800 to-red-950 rounded-[60px] shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_2px_3px_rgba(255,255,255,0.3)] border-b-8 border-red-950 flex flex-col items-center justify-center z-10 transition-transform duration-300 hover:scale-[1.01]">
        
        {/* Top Shoulder Buttons (Visual) - Black for contrast */}
        <div className="absolute -top-3 left-16 w-32 h-6 bg-zinc-950 rounded-t-xl border-t border-zinc-700 shadow-lg"></div>
        <div className="absolute -top-3 right-16 w-32 h-6 bg-zinc-950 rounded-t-xl border-t border-zinc-700 shadow-lg"></div>

        <div className="flex w-full h-full px-8 py-6 justify-between items-center relative">
            
            {/* Left Side Controls */}
            <div className="flex flex-col items-center justify-center space-y-6 w-40">
                <Dpad onPress={handleButtonPress} />
                {/* Analog Nub - Black */}
                <div className="w-12 h-12 bg-black rounded-full shadow-inner border border-zinc-800 grid place-items-center">
                   <div className="w-10 h-10 bg-zinc-900 rounded-full border-2 border-zinc-700 opacity-90 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                </div>
            </div>

            {/* Screen Container */}
            <div className="relative flex-1 mx-4 bg-black rounded-lg overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,1)] border-[14px] border-black/60 aspect-[16/9] max-w-[480px]">
                 {/* Glossy Reflection */}
                 <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none z-50 rounded-lg"></div>
                 
                 {/* Volume OSD */}
                 {showVolumeOSD && powerOn && (
                     <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[60] bg-black/60 backdrop-blur-md border border-white/20 px-4 py-1 rounded-full flex items-center gap-2 animate-fade-in">
                         <span className="text-[8px] text-white font-bold">VOL</span>
                         <div className="flex gap-[2px]">
                             {[0.3, 0.6, 1.0].map((v, i) => (
                                 <div key={i} className={`w-2 h-3 rounded-sm ${volume >= v ? 'bg-white shadow-[0_0_5px_white]' : 'bg-white/20'}`}></div>
                             ))}
                         </div>
                     </div>
                 )}

                 {/* Display Content */}
                 {renderScreenContent()}
            </div>

            {/* Right Side Controls */}
            <div className="flex flex-col items-center justify-center space-y-8 w-40 relative">
                <ActionButtons onPress={handleButtonPress} />
                
                {/* Power LED */}
                <div className="absolute bottom-0 right-4 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${powerOn ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-green-900'}`}></div>
                    <span className="text-[8px] text-red-200 font-bold tracking-widest">POWER</span>
                </div>
            </div>
        </div>

        {/* Bottom Bar - Dark Red/Black blend */}
        <div className="absolute bottom-4 w-1/2 h-8 flex justify-center items-center gap-8 border-t border-red-950/50 pt-2">
            <div className="flex gap-4">
                <button 
                    className="w-8 h-4 bg-black/30 hover:bg-black/50 rounded-full border border-red-900/30 flex justify-center items-center cursor-pointer active:scale-95"
                    onClick={() => setSystemState(SystemState.XMB)} // Home Button Logic
                >
                    <span className="text-[6px] text-red-200/70 font-bold">HOME</span>
                </button>
                <button 
                    className="w-8 h-4 bg-black/30 hover:bg-black/50 rounded-full border border-red-900/30 flex justify-center items-center cursor-pointer active:scale-95"
                    onClick={handleVolumeChange}
                >
                     <span className="text-[6px] text-red-200/70 font-bold">VOL</span>
                </button>
            </div>
            
            <div className="flex gap-4 ml-8">
                 <button 
                    className="w-10 h-4 bg-black/60 rounded-full shadow-inner border-b border-black active:translate-y-[1px] flex justify-center items-center"
                    onPointerDown={() => handleButtonPress('select', true)}
                    onPointerUp={() => handleButtonPress('select', false)}
                 >
                    <span className="text-[6px] text-zinc-300 font-bold">SELECT</span>
                </button>
                <button 
                    className="w-10 h-4 bg-black/60 rounded-full shadow-inner border-b border-black active:translate-y-[1px] flex justify-center items-center"
                    onPointerDown={() => handleButtonPress('start', true)}
                    onPointerUp={() => handleButtonPress('start', false)}
                >
                    <span className="text-[6px] text-zinc-300 font-bold">START</span>
                </button>
            </div>
        </div>
        
        {/* Power Switch */}
        <div className="absolute right-[-6px] top-24 w-2 h-12 bg-zinc-900 rounded-r border-l border-black cursor-pointer hover:bg-zinc-800"
             onClick={() => setPowerOn(!powerOn)}
             title="Toggle Power"
        >
            <div className={`absolute top-1 left-[2px] w-[4px] h-4 bg-zinc-600 rounded-sm transition-transform duration-300 ${powerOn ? 'translate-y-0 bg-green-500' : 'translate-y-6'}`}></div>
        </div>

        {/* Logo */}
        <div className="absolute bottom-2 text-white/20 font-bold italic tracking-widest text-sm">PSP</div>
        <div className="absolute top-2 text-white/20 text-[8px]">Sony Computer Entertainment</div>
      </div>
    </div>
  );
};

export default App;