import { useGameState } from "../lib/stores/useGameState";

export default function FlyComponent() {
  const { flies, clickFly } = useGameState();

  if (flies.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      {flies.map(fly => (
        <div
          key={fly.id}
          className="absolute pointer-events-auto cursor-pointer transform hover:scale-110 transition-transform animate-bounce"
          style={{
            left: `${fly.x}%`,
            top: `${fly.y}%`,
            transform: 'translate(-50%, -50%)'
          }}
          onClick={() => clickFly(fly.id)}
        >
          {/* 苍蝇本体 */}
          <div className="relative">
            <div className="text-3xl animate-pulse">🪰</div>
            
            {/* 苍蝇周围的警告圈 */}
            <div 
              className="absolute inset-0 rounded-full border-2 border-red-500 animate-ping"
              style={{ 
                animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
                transform: 'scale(1.5)'
              }}
            />
            
            {/* 生命倒计时指示器 */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
              <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold min-w-8 text-center">
                {fly.life}
              </div>
            </div>
            
            {/* 点击提示 */}
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
              <div className="bg-yellow-400 text-black text-xs px-2 py-1 rounded-lg font-bold animate-bounce">
                快点击！-60秒
              </div>
            </div>
          </div>
        </div>
      ))}
      
      {/* 苍蝇出现时的全屏警告 */}
      {flies.length > 0 && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 pointer-events-none">
          <div className="bg-red-600 text-white px-6 py-3 rounded-full font-bold text-lg animate-pulse shadow-lg">
            ⚠️ 苍蝇出现！快速点击驱赶！ ⚠️
          </div>
        </div>
      )}
    </div>
  );
}