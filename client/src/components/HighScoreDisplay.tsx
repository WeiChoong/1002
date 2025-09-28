import { useGameState } from "../lib/stores/useGameState";
import { useEffect, useState } from "react";

interface HighScoreDisplayProps {
  visible: boolean;
  onClose: () => void;
}

export default function HighScoreDisplay({ visible, onClose }: HighScoreDisplayProps) {
  const { 
    topHighScores, 
    recentHighScores, 
    isLoadingHighScores,
    loadTopHighScores,
    loadRecentHighScores 
  } = useGameState();
  
  const [activeTab, setActiveTab] = useState<'top' | 'recent'>('top');

  useEffect(() => {
    if (visible) {
      loadTopHighScores();
      loadRecentHighScores();
    }
  }, [visible, loadTopHighScores, loadRecentHighScores]);

  if (!visible) return null;

  const currentScores = activeTab === 'top' ? topHighScores : recentHighScores;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">🏆 排行榜</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex mb-4 border-b">
          <button
            onClick={() => setActiveTab('top')}
            className={`flex-1 py-2 px-4 text-center font-medium ${
              activeTab === 'top'
                ? 'border-b-2 border-orange-500 text-orange-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            🥇 最高分
          </button>
          <button
            onClick={() => setActiveTab('recent')}
            className={`flex-1 py-2 px-4 text-center font-medium ${
              activeTab === 'recent'
                ? 'border-b-2 border-orange-500 text-orange-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            🕐 最新记录
          </button>
        </div>

        {/* Loading State */}
        {isLoadingHighScores && (
          <div className="text-center py-8">
            <div className="animate-spin text-4xl">🥟</div>
            <p className="text-gray-600 mt-2">载入中...</p>
          </div>
        )}

        {/* High Scores List */}
        {!isLoadingHighScores && (
          <div className="space-y-2">
            {currentScores.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">🍽️</div>
                <p>还没有记录呢！</p>
                <p className="text-sm">成为第一个上榜的馒头人吧！</p>
              </div>
            ) : (
              currentScores.map((score, index) => (
                <div
                  key={score.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    index === 0 
                      ? 'bg-gradient-to-r from-yellow-200 to-yellow-300 border-2 border-yellow-400'
                      : index === 1
                      ? 'bg-gradient-to-r from-gray-200 to-gray-300 border-2 border-gray-400'
                      : index === 2
                      ? 'bg-gradient-to-r from-orange-200 to-orange-300 border-2 border-orange-400'
                      : 'bg-gray-100 border border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-lg font-bold">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                    </div>
                    <div>
                      <div className="font-bold text-gray-800">{score.playerName}</div>
                      <div className="text-sm text-gray-600">
                        等级 {score.levelReached} • 吃了 {score.foodsEaten} 个食物
                      </div>
                      {score.specialChallengesCompleted > 0 && (
                        <div className="text-xs text-purple-600">
                          ⭐ 完成了 {score.specialChallengesCompleted} 个特殊挑战
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-gray-800">
                      {score.score.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {Math.floor(score.timePlayedSeconds / 60)}:{(score.timePlayedSeconds % 60).toString().padStart(2, '0')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-bold transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}