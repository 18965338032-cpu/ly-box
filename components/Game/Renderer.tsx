import React from 'react';
import { EntityState, PlayerAction, GameState } from '../../types';
import { SCREEN_HEIGHT, PLAYER_DIMENSIONS, COLORS } from '../../constants';

interface RendererProps {
  p1: EntityState;
  p2: EntityState;
  gameState: GameState;
  message: string;
  subMessage?: string;
  battleTip?: string;
  shake?: number;
}

// --- SVG Sprites ---

const FighterSprite: React.FC<{ 
  entity: EntityState; 
  isP2?: boolean; 
  primaryColor: string;
  secondaryColor: string;
}> = ({ entity, isP2, primaryColor, secondaryColor }) => {
  const { action, actionFrame, direction } = entity;
  const isHit = action === PlayerAction.HIT;
  const isKO = action === PlayerAction.KO;
  const isAttack = action === PlayerAction.PUNCH || action === PlayerAction.KICK;
  const isCrouch = action === PlayerAction.CROUCH;

  // Animation offsets
  const breatheY = isKO ? 0 : Math.sin(Date.now() / 200) * 2;
  const walkBob = action === PlayerAction.WALK_FORWARD || action === PlayerAction.WALK_BACKWARD 
    ? Math.sin(Date.now() / 100) * 3 
    : 0;

  // Body rotation/position based on state
  let bodyRotate = 0;
  let bodyY = breatheY + walkBob;
  let armLeftPath = "M -15 10 Q -20 20 -15 30"; // Idle arm
  let armRightPath = "M 15 10 Q 20 20 15 30";
  let legLeftPath = "M -10 40 L -10 60";
  let legRightPath = "M 10 40 L 10 60";
  let faceExpression = "M -5 5 Q 0 8 5 5"; // Smile/Neutral

  // --- Dynamic Posing ---
  if (action === PlayerAction.PUNCH) {
    armRightPath = "M 15 10 L 45 10"; // Extended punch
    bodyRotate = 10;
    faceExpression = "M -5 8 L 5 8"; // Grunt
  } else if (action === PlayerAction.KICK) {
    legRightPath = "M 10 40 L 40 30"; // High kick
    bodyRotate = -10;
    bodyY -= 5;
    faceExpression = "M -5 8 L 5 8";
  } else if (isCrouch) {
    bodyY += 15;
    legLeftPath = "M -10 40 L -15 50";
    legRightPath = "M 10 40 L 15 50";
  } else if (action === PlayerAction.JUMP) {
    legLeftPath = "M -10 40 L -10 50 L -15 45"; // Bent knee
    legRightPath = "M 10 40 L 10 55";
    armLeftPath = "M -15 10 L -20 0"; // Arms up
    armRightPath = "M 15 10 L 20 0";
  } else if (isHit) {
    bodyRotate = -20;
    faceExpression = "M -6 6 Q 0 2 6 6"; // Pain (O mouth)
    armLeftPath = "M -15 10 L -25 5"; // Flail
    armRightPath = "M 15 10 L 25 20";
  } else if (isKO) {
    bodyRotate = -90;
    bodyY += 30;
    faceExpression = "M -5 5 L 5 5 M -5 7 L 5 7"; // X eyes handled below
  }

  // Facing direction flip
  const transform = `scaleX(${direction}) translate(${0}px, ${bodyY}px) rotate(${bodyRotate}deg)`;

  return (
    <div
      className="absolute top-0 left-0 w-full h-full pointer-events-none"
      style={{
        left: entity.x - 10, // Center visually
        top: entity.y,
        width: 60, 
        height: 80,
        zIndex: 10,
      }}
    >
      {/* Shadow */}
      {!isKO && (
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-3 bg-black/40 rounded-full blur-sm" 
               style={{ transform: `scale(${entity.isGrounded ? 1 : 0.6})` }}></div>
      )}

      <svg viewBox="-40 -20 80 100" className="overflow-visible drop-shadow-lg" style={{ transform }}>
        <g>
           {/* Back Arm/Leg */}
           <path d={legLeftPath} stroke="#222" strokeWidth="12" strokeLinecap="round" fill="none" />
           <path d={armLeftPath} stroke={secondaryColor} strokeWidth="10" strokeLinecap="round" fill="none" />
           <circle cx="-15" cy="30" r="6" fill="#fca" /> {/* Hand */}

           {/* Body */}
           <rect x="-18" y="10" width="36" height="35" rx="10" fill={primaryColor} />
           {/* Belt */}
           <rect x="-18" y="35" width="36" height="6" fill="#111" />

           {/* Front Leg */}
           <path d={legRightPath} stroke="#333" strokeWidth="12" strokeLinecap="round" fill="none" />
           
           {/* Head */}
           <g transform="translate(0, -10)">
              <circle cx="0" cy="0" r="16" fill="#fca" />
              {/* Hair/Bandana */}
              <path d="M -16 -4 Q 0 -20 16 -4 L 16 2 Q 0 -10 -16 2 Z" fill={isP2 ? '#eab308' : '#ef4444'} />
              {isP2 && <path d="M 16 -4 L 25 5 L 20 15 Z" fill="#eab308" />} {/* Ponytail for P2 */}
              {!isP2 && <path d="M -14 -5 L -25 5 L -22 12 Z" fill="#ef4444" />} {/* Bandana knot P1 */}
              
              {/* Face */}
              {isKO ? (
                <>
                   <path d="M -8 -2 L -2 4 M -2 -2 L -8 4" stroke="#333" strokeWidth="2" />
                   <path d="M 2 -2 L 8 4 M 8 -2 L 2 4" stroke="#333" strokeWidth="2" />
                </>
              ) : (
                <>
                   <circle cx="-6" cy="-2" r="1.5" fill="#000" />
                   <circle cx="6" cy="-2" r="1.5" fill="#000" />
                   <path d={faceExpression} stroke="#553322" strokeWidth="1.5" fill="none" />
                </>
              )}
           </g>

           {/* Front Arm */}
           <path d={armRightPath} stroke={primaryColor} strokeWidth="10" strokeLinecap="round" fill="none" />
           <circle cx={action === PlayerAction.PUNCH ? 45 : 15} cy={action === PlayerAction.PUNCH ? 10 : 30} r="7" fill="#fca" stroke="#dba" strokeWidth="1"/>
           <circle cx={action === PlayerAction.PUNCH ? 45 : 15} cy={action === PlayerAction.PUNCH ? 10 : 30} r="3" fill="none" stroke="rgba(0,0,0,0.1)" /> {/* Knuckle detail */}

           {/* Impact Flash */}
           {isAttack && entity.actionFrame < 5 && (
               <circle cx={action === PlayerAction.PUNCH ? 45 : 20} cy={action === PlayerAction.PUNCH ? 10 : 40} r="15" fill="white" opacity="0.5" />
           )}
        </g>
      </svg>

      {/* VFX: Sweat/Confusion */}
      {entity.hp < 30 && !isKO && (
         <div className="absolute -top-4 left-1/2 text-blue-400 text-xs animate-bounce">💧</div>
      )}
    </div>
  );
};

const BackgroundLayer = () => (
    <div className="absolute inset-0 overflow-hidden bg-[#1a0b2e]">
        {/* Moon & Sky */}
        <div className="absolute top-0 w-full h-1/2 bg-gradient-to-b from-[#0f0518] to-[#2d1b4e]"></div>
        <div className="absolute top-6 right-16 w-24 h-24 rounded-full bg-pink-500 blur-[40px] opacity-40"></div>
        <div className="absolute top-8 right-20 w-12 h-12 rounded-full bg-yellow-100 blur-[1px] shadow-[0_0_20px_#fdf2f8]"></div>

        {/* Far Buildings (Parallax 1) */}
        <div className="absolute bottom-[52px] left-[-20%] w-[140%] h-48 flex items-end opacity-60 grayscale contrast-125">
             {Array.from({ length: 20 }).map((_, i) => (
                 <div key={i} 
                      className="mx-1 bg-[#0c0a1f]"
                      style={{ 
                          width: 20 + Math.random() * 40, 
                          height: 60 + Math.random() * 100,
                          boxShadow: '0 0 10px #000'
                      }} 
                 >
                     {/* Windows */}
                     <div className="flex flex-wrap gap-[2px] p-1 content-start">
                         {Math.random() > 0.5 && <div className="w-1 h-1 bg-yellow-500/50"></div>}
                         {Math.random() > 0.5 && <div className="w-1 h-1 bg-blue-500/50"></div>}
                     </div>
                 </div>
             ))}
        </div>

        {/* Near Buildings (Parallax 2) */}
        <div className="absolute bottom-[52px] left-[-10%] w-[120%] h-64 flex items-end space-x-4">
             <div className="w-24 h-56 bg-[#1e1335] relative border-r border-white/5">
                 <div className="absolute top-10 left-2 text-[8px] text-cyan-400 font-mono [text-shadow:0_0_5px_cyan] animate-pulse vertical-rl">ARCADE</div>
             </div>
             <div className="w-32 h-40 bg-[#251640] relative">
                 <div className="absolute -top-8 left-2 w-28 h-8 border-2 border-pink-500 rounded-lg flex items-center justify-center bg-black/50 shadow-[0_0_10px_#ec4899]">
                     <span className="text-[8px] text-pink-500 font-bold drop-shadow-[0_0_2px_#ec4899]">RAMEN</span>
                 </div>
             </div>
             <div className="w-10 h-full bg-[#111] flex flex-col items-center justify-start pt-10 gap-8">
                  <div className="w-16 h-1 bg-black blur-sm"></div> {/* Wire */}
             </div>
             <div className="flex-1"></div>
             <div className="w-40 h-48 bg-[#1a0f2e] relative border-l border-white/5">
                 <div className="absolute top-20 right-4 text-[10px] text-green-400 font-bold [text-shadow:0_0_5px_green] border border-green-500 p-1 rounded">OPEN 24h</div>
             </div>
        </div>

        {/* Ground */}
        <div className="absolute bottom-0 w-full h-[52px] bg-[#18181b] border-t-2 border-[#3f3f46]">
            {/* Perspective Grid */}
            <div className="absolute inset-0 opacity-20" 
                 style={{ 
                     backgroundImage: 'linear-gradient(90deg, transparent 49%, #555 50%, transparent 51%)', 
                     backgroundSize: '100px 100%',
                     transform: 'perspective(200px) rotateX(40deg) scaleY(2) translateY(-10px)'
                 }}>
            </div>
            {/* Street shadow */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-transparent"></div>
        </div>
    </div>
);

const HitSpark: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <div className="absolute w-20 h-20 pointer-events-none z-50" 
         style={{ left: x - 40, top: y - 40 }}>
        <svg viewBox="0 0 100 100" className="w-full h-full animate-ping-fast">
            <path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" fill="#fef08a" />
            <circle cx="50" cy="50" r="10" fill="white" />
        </svg>
    </div>
);

export const GameRenderer: React.FC<RendererProps> = ({ p1, p2, gameState, message, subMessage, battleTip, shake = 0 }) => {
  const isHit = p1.action === PlayerAction.HIT || p2.action === PlayerAction.HIT;
  const hitX = p1.action === PlayerAction.HIT ? p1.x : p2.x;
  const hitY = p1.y + 20;

  return (
    <div className="relative w-full h-full font-['Press_Start_2P'] overflow-hidden select-none bg-black">
      <div className="w-full h-full" style={{ transform: `translate(${Math.random() * shake}px, ${Math.random() * shake}px)` }}>
          
          <BackgroundLayer />

          {/* Main Game Layer */}
          <div className="relative w-full h-full">
             <FighterSprite entity={p1} primaryColor="#cbd5e1" secondaryColor="#3b82f6" />
             <FighterSprite entity={p2} isP2 primaryColor="#ef4444" secondaryColor="#111" />

             {/* Hit Spark */}
             {isHit && <HitSpark x={hitX} y={hitY} />}
          </div>
      </div>

      {/* HUD Layer */}
      <div className="absolute top-0 left-0 right-0 p-2 z-30">
        <div className="flex justify-between items-start gap-2">
            
            {/* P1 Bar */}
            <div className="flex-1 relative group">
                 <div className="flex items-end gap-2 mb-1">
                     <div className="w-8 h-8 bg-blue-600 border-2 border-white shadow-md rounded overflow-hidden relative">
                         <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 bg-stone-300 rounded-full"></div> {/* Face Placeholder */}
                         <div className="absolute bottom-0 left-0 w-full h-2 bg-blue-800"></div>
                     </div>
                     <div className="text-[8px] text-blue-300 mb-1">RYUJI</div>
                 </div>
                 <div className="h-4 bg-zinc-800 skew-x-[-15deg] border-2 border-zinc-600 relative overflow-hidden shadow-[0_0_5px_black]">
                     <div className="absolute inset-0 bg-red-900/50"></div>
                     <div 
                        className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-200 border-r-2 border-white/50" 
                        style={{ width: `${Math.max(0, p1.hp)}%` }}
                     ></div>
                 </div>
            </div>

            {/* Timer */}
            <div className="w-12 text-center relative">
                <div className="text-2xl font-bold text-yellow-400 drop-shadow-[2px_2px_0_#b45309] z-10 relative">99</div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-8 bg-black/50 blur-md"></div>
            </div>

            {/* P2 Bar */}
            <div className="flex-1 relative group">
                 <div className="flex items-end gap-2 mb-1 flex-row-reverse">
                     <div className="w-8 h-8 bg-red-600 border-2 border-white shadow-md rounded overflow-hidden relative">
                         <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 bg-stone-300 rounded-full"></div> 
                         <div className="absolute bottom-0 left-0 w-full h-2 bg-red-800"></div>
                     </div>
                     <div className="text-[8px] text-red-300 mb-1">KENJI</div>
                 </div>
                 <div className="h-4 bg-zinc-800 skew-x-[15deg] border-2 border-zinc-600 relative overflow-hidden shadow-[0_0_5px_black]">
                     <div className="absolute inset-0 bg-red-900/50"></div>
                     <div 
                        className="h-full bg-gradient-to-l from-yellow-400 to-yellow-600 transition-all duration-200 border-l-2 border-white/50 float-right" 
                        style={{ width: `${Math.max(0, p2.hp)}%` }}
                     ></div>
                 </div>
            </div>
        </div>
      </div>

      {/* Battle Tip Toast */}
      {gameState === GameState.PLAYING && battleTip && (
         <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center animate-fade-in-up pointer-events-none z-40 w-full">
            <div className="bg-black/80 border border-yellow-500/50 px-3 py-2 rounded-lg shadow-[0_0_15px_rgba(234,179,8,0.3)] flex items-center gap-3 backdrop-blur-sm">
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-ping"></div>
                <span className="text-[7px] text-yellow-200 uppercase tracking-widest max-w-[200px] text-center leading-4">
                    {battleTip}
                </span>
            </div>
         </div>
      )}

      {/* Overlays */}
      {gameState !== GameState.PLAYING && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
          {gameState === GameState.GAME_OVER ? (
               <>
                <h1 className="text-6xl text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-800 font-black tracking-tighter italic drop-shadow-[4px_4px_0_white] animate-bounce">
                    K.O.
                </h1>
                <div className="mt-4 text-xl text-white font-bold uppercase tracking-widest text-center drop-shadow-md">
                    {message}
                </div>
                <div className="mt-6 bg-gradient-to-r from-transparent via-blue-900/90 to-transparent px-8 py-2 border-y border-blue-500/30">
                    <p className="text-[8px] text-cyan-200 font-mono text-center italic">
                        "{subMessage}"
                    </p>
                </div>
               </>
          ) : (
               <>
                <div className="text-4xl text-yellow-400 font-bold tracking-widest drop-shadow-[4px_4px_0_#c0392b] mb-4 rotate-[-5deg]">
                    POCKET FIGHTER
                </div>
                <div className="animate-pulse text-[10px] text-white bg-red-600 px-2 py-1 rounded">
                    PRESS START
                </div>
               </>
          )}
        </div>
      )}
    </div>
  );
};