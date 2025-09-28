import { useGameState } from "../lib/stores/useGameState";

export default function FastFoodDrops() {
  const { fastFoodDrops, clickFastFood } = useGameState();

  if (fastFoodDrops.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-35">
      {fastFoodDrops.map(food => (
        <div
          key={food.id}
          className="absolute pointer-events-auto cursor-pointer transform hover:scale-110 transition-transform"
          style={{
            left: `${food.x}%`,
            top: `${food.y}%`,
            transform: 'translate(-50%, -50%)'
          }}
          data-animation="drop"
          onClick={() => clickFastFood(food.id)}
        >
          {/* 食物本体 */}
          <div className="relative">
            <div className="text-5xl animate-bounce">{food.emoji}</div>
            
            {/* 发光效果 */}
            <div 
              className="absolute inset-0 rounded-full bg-yellow-400/50 animate-ping"
              style={{ 
                animation: 'ping 0.5s cubic-bezier(0, 0, 0.2, 1) infinite',
                transform: 'scale(1.5)'
              }}
            />
            
            {/* 时间倒计时 */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
              <div className={`
                px-3 py-1 rounded-full font-bold text-sm
                ${food.timeLeft <= 1 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-orange-500 text-white'
                }
              `}>
                {food.timeLeft}秒
              </div>
            </div>
            
            {/* 点击提示 */}
            <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
              <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-lg font-bold">
                快点击！+100分
              </div>
            </div>
          </div>
        </div>
      ))}
      
      {/* 快速食物出现时的提示 */}
      {fastFoodDrops.length > 0 && (
        <div className="fixed top-16 left-1/2 transform -translate-x-1/2 z-40 pointer-events-none">
          <div className="bg-green-600 text-white px-4 py-2 rounded-full font-bold animate-bounce shadow-lg">
            🍟 限时快食！3秒内点击！ 🍟
          </div>
        </div>
      )}

    </div>
  );
}