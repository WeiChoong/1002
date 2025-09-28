import { useEffect, useState } from "react";

interface CelebrationFlashProps {
  trigger: boolean;
  type?: 'food_complete' | 'level_up' | 'special_challenge';
  duration?: number;
}

export default function CelebrationFlash({ 
  trigger, 
  type = 'food_complete', 
  duration = 500 
}: CelebrationFlashProps) {
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (!trigger) return;

    setIsFlashing(true);
    const timer = setTimeout(() => {
      setIsFlashing(false);
    }, duration);

    return () => clearTimeout(timer);
  }, [trigger, duration]);

  if (!isFlashing) return null;

  const getFlashConfig = () => {
    switch (type) {
      case 'level_up':
        return {
          gradient: 'from-yellow-400/30 via-orange-300/20 to-red-400/30',
          pulseColor: 'bg-yellow-300/40',
          borderColor: 'border-yellow-400'
        };
      case 'special_challenge':
        return {
          gradient: 'from-purple-400/30 via-blue-300/20 to-cyan-400/30',
          pulseColor: 'bg-purple-300/40',
          borderColor: 'border-purple-400'
        };
      default: // 'food_complete'
        return {
          gradient: 'from-green-400/30 via-emerald-300/20 to-teal-400/30',
          pulseColor: 'bg-green-300/40',
          borderColor: 'border-green-400'
        };
    }
  };

  const { gradient, pulseColor, borderColor } = getFlashConfig();

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* Main flash overlay */}
      <div 
        className={`absolute inset-0 bg-gradient-to-br ${gradient}`}
        style={{
          animation: `celebrationFlash ${duration}ms ease-out forwards`
        }}
      />
      
      {/* Radial pulse effect */}
      <div 
        className={`absolute inset-0 ${pulseColor} opacity-0`}
        style={{
          animation: `celebrationPulse ${duration}ms ease-out forwards`,
          borderRadius: '50%',
          transform: 'scale(0.8)'
        }}
      />
      
      {/* Border flash */}
      <div 
        className={`absolute inset-0 border-4 ${borderColor} opacity-0`}
        style={{
          animation: `celebrationBorder ${duration}ms ease-out forwards`
        }}
      />
    </div>
  );
}