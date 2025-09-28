import { useGameState } from "../lib/stores/useGameState";

export default function SpeedGlovesIndicator() {
  const { hasSpeedGloves, speedGlovesTimeLeft } = useGameState();

  if (!hasSpeedGloves) return null;

  const progress = (speedGlovesTimeLeft / 10) * 100;

  return (
    <div className="fixed top-20 right-4 z-40">
      <div className="bg-gradient-to-br from-purple-500 to-blue-600 p-4 rounded-2xl border-3 border-yellow-300 shadow-2xl">
        {/* 手套图标和标题 */}
        <div className="text-center mb-3">
          <div className="text-4xl mb-1 animate-pulse">🧤</div>
          <div className="text-white font-bold text-sm">加速手套</div>
        </div>

        {/* 时间进度条 */}
        <div className="mb-2">
          <div className="flex justify-between text-xs text-white font-semibold mb-1">
            <span>剩余时间</span>
            <span>{speedGlovesTimeLeft}秒</span>
          </div>
          <div className="w-full bg-white/30 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* 效果说明 */}
        <div className="text-center">
          <div className="text-yellow-300 text-xs font-bold animate-bounce">
            ⚡ 双倍点击效果！⚡
          </div>
        </div>

        {/* 时间警告 */}
        {speedGlovesTimeLeft <= 3 && (
          <div className="text-center mt-2">
            <div className="text-red-300 text-xs font-bold animate-pulse">
              ⚠️ 即将结束！⚠️
            </div>
          </div>
        )}
      </div>
    </div>
  );
}