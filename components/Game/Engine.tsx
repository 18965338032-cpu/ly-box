import React, { useEffect, useRef, useState } from 'react';
import { GameRenderer } from './Renderer';
import { ButtonState, EntityState, GameState, PlayerAction } from '../../types';
import { PHYSICS, SCREEN_WIDTH, PLAYER_DIMENSIONS, GROUND_Y, MAX_HP } from '../../constants';
import { generateTaunt, generateBattleTip } from '../../services/gemini';

interface GameEngineProps {
  inputs: ButtonState;
  onGameStateChange: (state: GameState) => void;
}

const INITIAL_ENTITY: EntityState = {
  x: 50,
  y: GROUND_Y - PLAYER_DIMENSIONS.HEIGHT,
  vx: 0,
  vy: 0,
  hp: MAX_HP,
  maxHp: MAX_HP,
  direction: 1,
  action: PlayerAction.IDLE,
  actionFrame: 0,
  isGrounded: true,
  width: PLAYER_DIMENSIONS.WIDTH,
  height: PLAYER_DIMENSIONS.HEIGHT,
};

export const GameEngine: React.FC<GameEngineProps> = ({ inputs, onGameStateChange }) => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [p1, setP1] = useState<EntityState>({ ...INITIAL_ENTITY, x: 80 });
  const [p2, setP2] = useState<EntityState>({ ...INITIAL_ENTITY, x: 350, direction: -1 });
  const [message, setMessage] = useState("POCKET FIGHTER");
  const [commentary, setCommentary] = useState<string>("");
  const [battleTip, setBattleTip] = useState<string>("");
  const [shake, setShake] = useState(0);

  // Refs for Loop
  const requestRef = useRef<number>(0);
  const p1Ref = useRef<EntityState>(p1);
  const p2Ref = useRef<EntityState>(p2);
  const inputsRef = useRef<ButtonState>(inputs);
  const stateRef = useRef<GameState>(gameState);
  const shakeRef = useRef<number>(0);
  const gameOverTriggeredRef = useRef<boolean>(false);

  // Sync refs
  useEffect(() => { inputsRef.current = inputs; }, [inputs]);
  useEffect(() => { 
    p1Ref.current = p1; 
    p2Ref.current = p2;
    stateRef.current = gameState;
  }, [p1, p2, gameState]);

  // Battle Tip Loop
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (gameState === GameState.PLAYING) {
        const fetchTip = async () => {
            if (p1Ref.current.hp > 0 && p2Ref.current.hp > 0) {
                const tip = await generateBattleTip(p1Ref.current.hp, p2Ref.current.hp);
                setBattleTip(tip);
            }
        };
        fetchTip();
        intervalId = setInterval(fetchTip, 8000);
    } else {
        setBattleTip("");
    }
    return () => { if (intervalId) clearInterval(intervalId); };
  }, [gameState]);

  // AI Logic
  const updateAI = (me: EntityState, target: EntityState) => {
    if (stateRef.current !== GameState.PLAYING) return me;
    
    const dist = Math.abs(target.x - me.x);
    let moveInput = 0;
    let jumpInput = false;
    let attackInput = false;

    // Simple AI
    if (dist > 60) {
      moveInput = target.x > me.x ? 1 : -1;
    } else {
      if (Math.random() < 0.05) attackInput = true;
      if (Math.random() < 0.01) jumpInput = true;
    }

    let newVx = me.vx;
    let newVy = me.vy;
    let newAction = me.action;
    let newFrame = me.actionFrame;

    if (me.action === PlayerAction.HIT || me.action === PlayerAction.KO) {
        if (me.action === PlayerAction.HIT && me.actionFrame > 20) {
            newAction = PlayerAction.IDLE;
            newFrame = 0;
        } else {
            newFrame++;
        }
        return { ...me, vx: newVx, vy: newVy, action: newAction, actionFrame: newFrame };
    }

    if (me.action === PlayerAction.PUNCH || me.action === PlayerAction.KICK) {
         newFrame++;
         if (newFrame > 20) {
             newAction = PlayerAction.IDLE;
             newFrame = 0;
         }
         return { ...me, vx: newVx * 0.5, vy: newVy, action: newAction, actionFrame: newFrame };
    }

    if (moveInput !== 0) {
        newVx += moveInput * 0.5;
        if (newVx > PHYSICS.WALK_SPEED) newVx = PHYSICS.WALK_SPEED;
        if (newVx < -PHYSICS.WALK_SPEED) newVx = -PHYSICS.WALK_SPEED;
        me.direction = moveInput as 1 | -1;
        newAction = PlayerAction.WALK_FORWARD;
    } else {
        newVx *= PHYSICS.FRICTION;
        newAction = PlayerAction.IDLE;
    }

    if (jumpInput && me.isGrounded) {
        newVy = PHYSICS.JUMP_FORCE;
        me.isGrounded = false;
    }

    if (attackInput) {
        newAction = Math.random() > 0.5 ? PlayerAction.PUNCH : PlayerAction.KICK;
        newFrame = 0;
    }

    return { ...me, vx: newVx, vy: newVy, action: newAction, actionFrame: newFrame };
  };

  const updatePhysics = (entity: EntityState) => {
    let { x, y, vx, vy, isGrounded } = entity;
    vy += PHYSICS.GRAVITY;
    y += vy;
    x += vx;
    const floor = GROUND_Y - entity.height;
    if (y > floor) {
      y = floor;
      vy = 0;
      isGrounded = true;
    } else {
      isGrounded = false;
    }
    if (x < 0) { x = 0; vx = 0; }
    if (x > SCREEN_WIDTH - entity.width) { x = SCREEN_WIDTH - entity.width; vx = 0; }
    return { ...entity, x, y, vx, vy, isGrounded };
  };

  const checkHit = (attacker: EntityState, defender: EntityState) => {
      if (attacker.action !== PlayerAction.PUNCH && attacker.action !== PlayerAction.KICK) return defender;
      if (attacker.actionFrame !== 5) return defender; // Hit on specific frame (faster now)

      const hitRange = 50;
      const dist = Math.abs(attacker.x - defender.x);
      const facingCorrectly = (attacker.direction === 1 && defender.x > attacker.x) || (attacker.direction === -1 && defender.x < attacker.x);

      if (dist < hitRange && facingCorrectly && Math.abs(attacker.y - defender.y) < 50) {
          const damage = attacker.action === PlayerAction.KICK ? 15 : 8;
          const newHp = defender.hp - damage;
          const knockback = attacker.direction * 15;
          
          // Trigger Shake
          shakeRef.current = 5;

          return {
              ...defender,
              hp: newHp,
              vx: knockback,
              vy: -5,
              action: newHp <= 0 ? PlayerAction.KO : PlayerAction.HIT,
              actionFrame: 0
          };
      }
      return defender;
  };

  const gameLoop = () => {
    const currentInputs = inputsRef.current;
    let p1Next = { ...p1Ref.current };
    let p2Next = { ...p2Ref.current };

    if (shakeRef.current > 0) {
        shakeRef.current *= 0.9;
        if (shakeRef.current < 0.5) shakeRef.current = 0;
    }

    if (stateRef.current === GameState.MENU) {
        if (currentInputs.start) {
            setGameState(GameState.PLAYING);
            onGameStateChange(GameState.PLAYING);
            setMessage("");
            setCommentary("");
            setP1({ ...INITIAL_ENTITY, x: 80 });
            setP2({ ...INITIAL_ENTITY, x: 350, direction: -1 });
            gameOverTriggeredRef.current = false;
        }
    } else if (stateRef.current === GameState.GAME_OVER) {
         if (currentInputs.start) {
            setGameState(GameState.MENU);
            setMessage("POCKET FIGHTER");
            setCommentary("");
         }
    } else if (stateRef.current === GameState.PLAYING) {
        // P1 Update
        if (p1Next.action === PlayerAction.HIT || p1Next.action === PlayerAction.KO) {
            if (p1Next.action !== PlayerAction.KO) {
               if (p1Next.actionFrame > 20) p1Next.action = PlayerAction.IDLE;
               else p1Next.actionFrame++;
            }
        } else if (p1Next.action === PlayerAction.PUNCH || p1Next.action === PlayerAction.KICK) {
            p1Next.actionFrame++;
            if (p1Next.actionFrame > 20) {
                p1Next.action = PlayerAction.IDLE;
                p1Next.actionFrame = 0;
            }
            p1Next.vx *= 0.5;
        } else {
            if (currentInputs.right) {
                p1Next.vx += 1;
                p1Next.direction = 1;
                p1Next.action = PlayerAction.WALK_FORWARD;
            } else if (currentInputs.left) {
                p1Next.vx -= 1;
                p1Next.direction = -1;
                p1Next.action = PlayerAction.WALK_FORWARD;
            } else {
                p1Next.vx *= PHYSICS.FRICTION;
                p1Next.action = PlayerAction.IDLE;
            }
            if (p1Next.vx > PHYSICS.WALK_SPEED) p1Next.vx = PHYSICS.WALK_SPEED;
            if (p1Next.vx < -PHYSICS.WALK_SPEED) p1Next.vx = -PHYSICS.WALK_SPEED;
            
            if (currentInputs.cross && p1Next.isGrounded) {
                p1Next.vy = PHYSICS.JUMP_FORCE;
                p1Next.isGrounded = false;
                p1Next.action = PlayerAction.JUMP;
            }
            if (currentInputs.square) {
                p1Next.action = PlayerAction.PUNCH;
                p1Next.actionFrame = 0;
            } else if (currentInputs.triangle) {
                p1Next.action = PlayerAction.KICK;
                p1Next.actionFrame = 0;
            }
        }

        p2Next = updateAI(p2Next, p1Next);
        p1Next = updatePhysics(p1Next);
        p2Next = updatePhysics(p2Next);
        p2Next = checkHit(p1Next, p2Next);
        p1Next = checkHit(p2Next, p1Next);

        if (p1Next.hp <= 0 || p2Next.hp <= 0) {
            if (!gameOverTriggeredRef.current) {
                gameOverTriggeredRef.current = true;
                setGameState(GameState.GAME_OVER);
                
                const winner = p1Next.hp > 0 ? "P1" : "CPU";
                setMessage(winner === "P1" ? "YOU WIN" : "YOU LOSE");
                
                const wName = winner === "P1" ? "Ryuji" : "Kenji";
                const lName = winner === "P1" ? "Kenji" : "Ryuji";
                const hp = Math.max(0, Math.floor(winner === "P1" ? p1Next.hp : p2Next.hp));
                
                generateTaunt(wName, lName, hp).then(text => setCommentary(text));
            }
        }

        setP1(p1Next);
        setP2(p2Next);
        setShake(shakeRef.current);
    }
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, []);

  return (
    <GameRenderer 
        p1={p1} 
        p2={p2} 
        gameState={gameState} 
        message={message} 
        subMessage={commentary} 
        battleTip={battleTip}
        shake={shake}
    />
  );
};