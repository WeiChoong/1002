import { useState, useEffect } from "react";
import { Food, useGameState } from "../lib/stores/useGameState";
import ParticleEffects from "./ParticleEffects";

interface FoodItemProps {
  food: Food;
  progress: number;
  onClick: () => void;
}

export default function FoodItem({ food, progress, onClick }: FoodItemProps) {
  const { specialMechanic, doubleClickRequired, handleDoubleClick, level } = useGameState();
  const [previousProgress, setPreviousProgress] = useState(progress);
  const [showBiteParticles, setShowBiteParticles] = useState(false);
  const [completionParticles, setCompletionParticles] = useState(false);
  
  // Pre-calculate bite mark positions to avoid changing on every render
  const [biteMarks] = useState(() => {
    const marks = [];
    for (let i = 0; i < 20; i++) { // Max possible bite marks
      marks.push({
        width: 3 + Math.random() * 6,
        height: 3 + Math.random() * 6,
        left: 15 + (i * 8) + Math.random() * 20,
        top: 25 + (i % 3) * 15 + Math.random() * 15,
        rotation: Math.random() * 360,
        scale: 1 + Math.random() * 0.5
      });
    }
    return marks;
  });

  // Pre-calculate crumb positions
  const [crumbs] = useState(() => {
    const crumbList = [];
    for (let i = 0; i < 8; i++) { // Max possible crumbs
      crumbList.push({
        left: 10 + Math.random() * 80,
        top: 10 + Math.random() * 80,
        delay: Math.random() * 2
      });
    }
    return crumbList;
  });

  // Trigger particles when progress increases
  useEffect(() => {
    if (progress > previousProgress) {
      setShowBiteParticles(true);
      setTimeout(() => setShowBiteParticles(false), 100);
    }
    
    // Check for completion
    if (progress >= food.requiredClicks && previousProgress < food.requiredClicks) {
      setCompletionParticles(true);
      setTimeout(() => setCompletionParticles(false), 100);
    }
    
    setPreviousProgress(progress);
  }, [progress, previousProgress, food.requiredClicks]);

  const getProgressPercentage = () => {
    return (progress / food.requiredClicks) * 100;
  };

  const getSizeScale = () => {
    // Food gets smaller as it's eaten
    const remaining = 1 - (progress / food.requiredClicks);
    return Math.max(0.3, remaining);
  };

  const getShakeIntensity = () => {
    // Add shake when being clicked
    let classes = progress > 0 ? 'animate-pulse' : '';
    if (specialMechanic === 'rapid_fire') {
      classes += ' animate-bounce';
    }
    return classes;
  };

  const getSpecialEffect = () => {
    let baseEffect = '';
    
    // Level-based visual enhancements
    if (level >= 10) {
      baseEffect = 'shadow-2xl filter drop-shadow-lg ';
    } else if (level >= 7) {
      baseEffect = 'shadow-xl filter drop-shadow-md ';
    } else if (level >= 4) {
      baseEffect = 'shadow-lg ';
    }
    
    // Special mechanic effects
    switch (specialMechanic) {
      case 'double_click':
        return baseEffect + 'ring-4 ring-blue-400 ring-opacity-75';
      case 'time_pressure':
        return baseEffect + 'ring-4 ring-yellow-400 ring-opacity-75 animate-pulse';
      case 'rapid_fire':
        return baseEffect + 'ring-4 ring-red-400 ring-opacity-75';
      default:
        return baseEffect;
    }
  };

  const handleSingleClick = () => {
    if (doubleClickRequired) {
      // In double-click mode, single clicks just provide feedback
      return;
    } else {
      onClick();
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleSingleClick}
        onDoubleClick={doubleClickRequired ? handleDoubleClick : undefined}
        className={`text-8xl transition-transform duration-150 hover:scale-110 active:scale-95 ${getShakeIntensity()} ${getSpecialEffect()}`}
        style={{
          transform: `scale(${getSizeScale()})`,
          filter: progress > 0 ? 'brightness(1.2)' : 'none'
        }}
        title={`${doubleClickRequired ? 'Double-click' : 'Click'} to eat! ${progress}/${food.requiredClicks} clicks`}
      >
        {food.emoji}
      </button>
      
      {/* Special mechanic indicator */}
      {specialMechanic !== 'none' && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-center">
          <div className="bg-black/75 text-white text-xs px-2 py-1 rounded-full font-bold">
            {specialMechanic === 'double_click' && '🖱️ Double Click!'}
            {specialMechanic === 'time_pressure' && '⚡ Time Pressure!'}
            {specialMechanic === 'rapid_fire' && '🔥 Rapid Fire!'}
          </div>
        </div>
      )}
      
      {/* Enhanced bite marks and eating progression */}
      {progress > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Bite marks */}
          {biteMarks.slice(0, Math.floor(getProgressPercentage() / 10)).map((mark, i) => (
            <div
              key={`bite-${i}`}
              className="absolute rounded-full opacity-80 transition-all duration-300"
              style={{
                width: `${mark.width}px`,
                height: `${mark.height}px`,
                backgroundColor: progress > food.requiredClicks * 0.7 ? '#8B4513' : '#CD853F',
                left: `${mark.left}%`,
                top: `${mark.top}%`,
                transform: `rotate(${mark.rotation}deg) scale(${mark.scale})`
              }}
            />
          ))}
          
          {/* Eating overlay effect */}
          <div 
            className="absolute inset-0 rounded-full transition-all duration-300"
            style={{
              background: `radial-gradient(circle at center, rgba(139, 69, 19, ${getProgressPercentage() / 200}) 0%, transparent 60%)`,
              transform: `scale(${0.8 + getProgressPercentage() / 500})`
            }}
          />
          
          {/* Crumb particles for higher progress */}
          {getProgressPercentage() > 50 && crumbs.slice(0, Math.floor(getProgressPercentage() / 25)).map((crumb, i) => (
            <div
              key={`crumb-${i}`}
              className="absolute w-1 h-1 bg-yellow-600 rounded-full opacity-60 animate-pulse"
              style={{
                left: `${crumb.left}%`,
                top: `${crumb.top}%`,
                animationDelay: `${crumb.delay}s`
              }}
            />
          ))}
        </div>
      )}
      
      {/* Special effects particles */}
      {specialMechanic === 'rapid_fire' && progress > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`fire-${i}`}
              className="absolute w-2 h-2 bg-red-500 rounded-full animate-ping"
              style={{
                left: `${30 + i * 20}%`,
                top: `${20 + i * 15}%`,
                animationDelay: `${i * 0.2}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Bite particle effects */}
      <ParticleEffects 
        trigger={showBiteParticles}
        x={0}
        y={0}
        color="#FFA500"
        count={4}
      />

      {/* Enhanced completion celebration effects */}
      <ParticleEffects
        trigger={completionParticles}
        x={0}
        y={0}
        type="confetti"
        count={15}
      />
      
      <ParticleEffects
        trigger={completionParticles}
        x={0}
        y={0}
        type="food_celebration"
        foodEmoji={food.emoji}
        count={8}
      />
      
      <ParticleEffects
        trigger={completionParticles}
        x={0}
        y={-30}
        type="score_burst"
        scoreValue={food.points}
        count={1}
      />

      {/* Level-based sparkle effects for high levels */}
      {level >= 5 && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: Math.min(level - 4, 8) }).map((_, i) => (
            <div
              key={`sparkle-${i}`}
              className="absolute text-yellow-300 animate-ping opacity-60"
              style={{
                left: `${15 + i * 12}%`,
                top: `${10 + (i % 3) * 25}%`,
                animationDelay: `${i * 0.4}s`,
                animationDuration: '2s'
              }}
            >
              ✨
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
