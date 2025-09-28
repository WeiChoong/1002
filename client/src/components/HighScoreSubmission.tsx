import { useState } from "react";
import { useGameState } from "../lib/stores/useGameState";

interface HighScoreSubmissionProps {
  visible: boolean;
  onSubmitted: () => void;
  onSkip: () => void;
}

export default function HighScoreSubmission({ visible, onSubmitted, onSkip }: HighScoreSubmissionProps) {
  const { score, level, completedFoods, submitHighScore } = useGameState();
  const [playerName, setPlayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!visible) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await submitHighScore(playerName.trim());
      onSubmitted();
    } catch (error) {
      console.error("Failed to submit high score:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">🎉 恭喜你！</h2>
          <p className="text-gray-600">你的分数足够上榜了！</p>
        </div>

        <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-orange-600">{score.toLocaleString()}</div>
              <div className="text-sm text-gray-600">分数</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{level}</div>
              <div className="text-sm text-gray-600">等级</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{completedFoods}</div>
              <div className="text-sm text-gray-600">食物</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">⭐</div>
              <div className="text-sm text-gray-600">成就</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="playerName" className="block text-sm font-medium text-gray-700 mb-1">
              你的名字:
            </label>
            <input
              type="text"
              id="playerName"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="输入你的游戏昵称"
              maxLength={20}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={!playerName.trim() || isSubmitting}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-bold transition-colors"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin mr-2">🥟</div>
                  提交中...
                </span>
              ) : (
                "🏆 提交分数"
              )}
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-bold transition-colors"
              disabled={isSubmitting}
            >
              跳过
            </button>
          </div>
        </form>

        <p className="text-xs text-gray-500 text-center mt-4">
          你的分数将被保存到排行榜中
        </p>
      </div>
    </div>
  );
}