import { Food } from "../lib/stores/useGameState";

interface FoodItemProps {
  food: Food;
  progress: number;
  onClick: () => void;
}

export default function FoodItem({ food, progress, onClick }: FoodItemProps) {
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
    return progress > 0 ? 'animate-pulse' : '';
  };

  return (
    <div className="relative">
      <button
        onClick={onClick}
        className={`text-8xl transition-transform duration-150 hover:scale-110 active:scale-95 ${getShakeIntensity()}`}
        style={{
          transform: `scale(${getSizeScale()})`,
          filter: progress > 0 ? 'brightness(1.2)' : 'none'
        }}
        title={`Click to eat! ${progress}/${food.requiredClicks} clicks`}
      >
        {food.emoji}
      </button>
      
      {/* Bite marks or eating effect */}
      {progress > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: Math.floor(getProgressPercentage() / 20) }).map((_, i) => (
            <div
              key={i}
              className="absolute w-4 h-4 bg-orange-200 rounded-full opacity-70"
              style={{
                left: `${20 + i * 15}%`,
                top: `${30 + (i % 2) * 20}%`,
                transform: 'rotate(45deg)'
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
