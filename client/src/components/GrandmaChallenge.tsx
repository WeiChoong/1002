import { useGameState } from "../lib/stores/useGameState";

export default function GrandmaChallenge() {
  const { 
    isGrandmaChallenge, 
    grandmaClicksNeeded, 
    grandmaClicksDone, 
    grandmaTimeLeft, 
    grandmaKeysPressed, 
    grandmaKeysRequired, 
    handleGrandmaClick 
  } = useGameState();

  if (!isGrandmaChallenge) return null;

  const progress = (grandmaClicksDone / grandmaClicksNeeded) * 100;
  const nextKey = grandmaKeysRequired[grandmaKeysPressed.length];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-gradient-to-b from-orange-400 to-red-500 p-8 rounded-3xl border-4 border-yellow-300 shadow-2xl max-w-md w-full mx-4">
        {/* 奶奶角色 */}
        <div className="text-center mb-6">
          <div className="text-8xl mb-2">👵</div>
          <h2 className="text-2xl font-bold text-white mb-2">奶奶特制汤挑战！</h2>
          <div className="text-6xl">🍲</div>
        </div>

        {/* 挑战指示 */}
        <div className="bg-white/90 p-4 rounded-xl mb-4">
          <div className="text-center mb-4">
            <div className="text-xl font-bold text-gray-800 mb-2">
              在 {grandmaTimeLeft} 秒内完成挑战！
            </div>
            <div className="text-lg text-gray-600">
              点击 {grandmaClicksNeeded} 次 + 按键顺序
            </div>
          </div>

          {/* 点击进度条 */}
          <div className="mb-4">
            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
              <span>点击进度</span>
              <span>{grandmaClicksDone}/{grandmaClicksNeeded}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* 按键序列 */}
          <div className="mb-4">
            <div className="text-sm font-semibold text-gray-700 mb-2">按键序列：GRANDMA</div>
            <div className="flex justify-center space-x-1">
              {grandmaKeysRequired.map((key, index) => (
                <div
                  key={index}
                  className={`
                    w-8 h-8 rounded-lg border-2 flex items-center justify-center text-sm font-bold
                    ${index < grandmaKeysPressed.length 
                      ? 'bg-green-500 text-white border-green-600' 
                      : index === grandmaKeysPressed.length 
                        ? 'bg-yellow-400 text-black border-yellow-500 animate-pulse' 
                        : 'bg-gray-200 text-gray-600 border-gray-300'
                    }
                  `}
                >
                  {key}
                </div>
              ))}
            </div>
            {nextKey && (
              <div className="text-center mt-2 text-sm font-semibold text-blue-600">
                下一个按键: {nextKey}
              </div>
            )}
          </div>

          {/* 大汤碗点击区域 */}
          <div 
            className="w-32 h-32 mx-auto bg-gradient-to-br from-orange-300 to-orange-500 rounded-full border-4 border-orange-600 cursor-pointer transform hover:scale-105 transition-transform active:scale-95 shadow-lg flex items-center justify-center"
            onClick={handleGrandmaClick}
          >
            <div className="text-4xl">🍲</div>
          </div>
          
          <div className="text-center mt-2 text-sm text-gray-600">
            点击汤碗并按键！
          </div>
        </div>

        {/* 时间警告 */}
        {grandmaTimeLeft <= 5 && (
          <div className="text-center text-red-600 font-bold text-lg animate-pulse">
            ⚠️ 时间快到了！⚠️
          </div>
        )}
      </div>
    </div>
  );
}