import { useState, useEffect } from "react";
import { useGameState } from "../lib/stores/useGameState";

interface MantouManProps {
  isEating: boolean;
}

export default function MantouMan({ isEating }: MantouManProps) {
  const { specialMechanic, clickProgress, currentFood, level } = useGameState();
  const [eatingState, setEatingState] = useState<'hungry' | 'eating' | 'satisfied' | 'special'>('hungry');
  const [showSpecialMove, setShowSpecialMove] = useState(false);

  // Determine eating state based on progress and special mechanics
  useEffect(() => {
    if (specialMechanic !== 'none') {
      setEatingState('special');
    } else if (isEating) {
      setEatingState('eating');
    } else if (currentFood && clickProgress > currentFood.requiredClicks * 0.7) {
      setEatingState('satisfied');
    } else {
      setEatingState('hungry');
    }
  }, [isEating, specialMechanic, clickProgress, currentFood]);

  // Trigger special move animation
  useEffect(() => {
    if (specialMechanic !== 'none') {
      setShowSpecialMove(true);
      const timer = setTimeout(() => setShowSpecialMove(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [specialMechanic]);
  const getMainAnimation = () => {
    switch (eatingState) {
      case 'hungry':
        return 'hover:scale-105 transition-transform duration-500';
      case 'eating':
        return 'animate-bounce';
      case 'satisfied':
        return 'animate-pulse scale-110';
      case 'special':
        return specialMechanic === 'rapid_fire' ? 'animate-spin' : 
               specialMechanic === 'time_pressure' ? 'animate-pulse' : 
               'animate-bounce';
      default:
        return '';
    }
  };

  const getEyeAnimation = () => {
    switch (eatingState) {
      case 'hungry':
        return 'w-2 h-2 bg-gray-700';
      case 'eating':
        return 'w-3 h-3 bg-black animate-pulse';
      case 'satisfied':
        return 'w-2 h-1 bg-black'; // Happy squinting eyes
      case 'special':
        return 'w-3 h-3 bg-red-500 animate-ping';
      default:
        return 'w-2 h-2 bg-black';
    }
  };

  const getMouthAnimation = () => {
    switch (eatingState) {
      case 'hungry':
        return 'w-3 h-1 bg-gray-500 rounded-full';
      case 'eating':
        return 'w-6 h-3 bg-red-800 rounded-full animate-pulse';
      case 'satisfied':
        return 'w-5 h-2 bg-pink-500 rounded-full'; // Happy smile
      case 'special':
        return 'w-6 h-4 bg-yellow-500 rounded-full animate-bounce';
      default:
        return 'w-4 h-2 bg-red-600 rounded-full';
    }
  };

  const getArmAnimation = (side: 'left' | 'right') => {
    const baseRotation = side === 'left' ? 'rotate-12' : '-rotate-12';
    switch (eatingState) {
      case 'hungry':
        return 'text-lg opacity-70';
      case 'eating':
        return `text-xl ${baseRotation} animate-pulse`;
      case 'satisfied':
        return 'text-2xl rotate-0 animate-bounce';
      case 'special':
        return `text-2xl ${side === 'left' ? 'rotate-45' : '-rotate-45'} animate-spin`;
      default:
        return 'text-xl';
    }
  };

  return (
    <div className="relative">
      {/* Main character */}
      <div className={`text-6xl transition-all duration-300 ${getMainAnimation()}`}>
        🥟
      </div>
      
      {/* Eating effects */}
      {eatingState === 'eating' && (
        <div className="absolute -top-2 -right-2">
          <div className="text-2xl animate-ping">💨</div>
        </div>
      )}
      
      {/* Special move effects */}
      {showSpecialMove && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 text-xs font-bold text-white bg-purple-600 px-2 py-1 rounded-full animate-bounce">
            {specialMechanic === 'double_click' && '🖱️ DOUBLE!'}
            {specialMechanic === 'time_pressure' && '⚡ SPEED!'}
            {specialMechanic === 'rapid_fire' && '🔥 FIRE!'}
          </div>
          {/* Special aura */}
          <div className="absolute inset-0 rounded-full border-4 border-yellow-400 animate-ping opacity-75" />
        </div>
      )}
      
      {/* Level indicator when high level */}
      {level >= 5 && (
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-bold text-yellow-600">
          LV.{level}
        </div>
      )}
      
      {/* Eyes */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-1">
          <div className={`rounded-full transition-all duration-300 ${getEyeAnimation()}`} />
          <div className={`rounded-full transition-all duration-300 ${getEyeAnimation()}`} />
        </div>
      </div>
      
      {/* Mouth */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
        <div className={`transition-all duration-300 ${getMouthAnimation()}`} />
      </div>
      
      {/* Arms */}
      <div className="absolute top-6 -left-4">
        <div className={`transition-transform duration-300 ${getArmAnimation('left')}`}>🤏</div>
      </div>
      <div className="absolute top-6 -right-4">
        <div className={`transition-transform duration-300 ${getArmAnimation('right')}`}>🤏</div>
      </div>
      
      {/* Special celebration particles for satisfied state */}
      {eatingState === 'satisfied' && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`star-${i}`}
              className="absolute text-yellow-500 animate-ping"
              style={{
                left: `${20 + i * 30}%`,
                top: `${10 + i * 15}%`,
                animationDelay: `${i * 0.3}s`
              }}
            >
              ⭐
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
