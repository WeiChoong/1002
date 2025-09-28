import { useEffect, useCallback, useState } from "react";
import { useGameState } from "../lib/stores/useGameState";
import { useAudio } from "../lib/stores/useAudio";
import GameUI from "./GameUI";
import MantouMan from "./MantouMan";
import FoodItem from "./FoodItem";
import KeyChallenge from "./KeyChallenge";
import HighScoreDisplay from "./HighScoreDisplay";
import HighScoreSubmission from "./HighScoreSubmission";
import GrandmaChallenge from "./GrandmaChallenge";
import FlyComponent from "./FlyComponent";
import SpeedGlovesIndicator from "./SpeedGlovesIndicator";
import FastFoodDrops from "./FastFoodDrops";
import CelebrationFlash from "./CelebrationFlash";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

export default function Game() {
  const {
    gamePhase,
    level,
    score,
    timeLeft,
    currentFood,
    clickProgress,
    isKeyChallengeActive,
    startGame,
    tick,
    handleClick,
    handleKeyPress,
    resetGame,
    handleGameKeyPress,
    isGrandmaChallenge,
    isFrozen
  } = useGameState();

  const { toggleMute, isMuted } = useAudio();
  
  // High score modal state
  const [showHighScoreSubmission, setShowHighScoreSubmission] = useState(false);
  const [showHighScoreDisplay, setShowHighScoreDisplay] = useState(false);
  const [hasSubmittedScore, setHasSubmittedScore] = useState(false);

  // Show high score submission when game ends
  useEffect(() => {
    if (gamePhase === 'gameOver' && !hasSubmittedScore) {
      setShowHighScoreSubmission(true);
    }
  }, [gamePhase, hasSubmittedScore]);

  // Reset high score states when starting a new game
  useEffect(() => {
    if (gamePhase === 'playing') {
      setHasSubmittedScore(false);
      setShowHighScoreSubmission(false);
      setShowHighScoreDisplay(false);
    }
  }, [gamePhase]);

  // Game loop
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [gamePhase, tick]);

  // Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (gamePhase !== 'playing') return;
      
      // 处理传统的W键挑战
      if (event.code === 'KeyW') {
        handleKeyPress();
        return;
      }
      
      // 处理奶奶挑战键盘序列：G, R, A, N, D, M, A
      const grandmaKeys = ['KeyG', 'KeyR', 'KeyA', 'KeyN', 'KeyD', 'KeyM'];
      if (grandmaKeys.includes(event.code)) {
        const key = event.code.replace('Key', ''); // 移除'Key'前缀
        handleGameKeyPress(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress, handleGameKeyPress, gamePhase]);

  const handleFoodClick = useCallback(() => {
    if (gamePhase === 'playing' && currentFood && !isKeyChallengeActive && !isFrozen) {
      handleClick();
    }
  }, [gamePhase, currentFood, isKeyChallengeActive, isFrozen, handleClick]);

  if (gamePhase === 'menu') {
    return (
      <>
        <div className="w-full h-full flex items-center justify-center">
          <Card className="w-96 bg-white/90 backdrop-blur-sm shadow-2xl">
            <CardContent className="p-8 text-center">
              <h1 className="text-4xl font-bold text-orange-800 mb-4">
                🥟 馒头人
              </h1>
              <h2 className="text-2xl font-semibold text-orange-600 mb-6">
                快手吃货挑战
              </h2>
              <p className="text-gray-700 mb-6">
                疯狂点击吃美食！小心特殊的W键挑战！
              </p>
              <div className="space-y-4">
                <Button 
                  onClick={startGame}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white text-lg py-3"
                >
                  开始游戏
                </Button>
                <Button 
                  onClick={() => setShowHighScoreDisplay(true)}
                  variant="outline"
                  className="w-full border-orange-500 text-orange-600 hover:bg-orange-50"
                >
                  🏆 排行榜
                </Button>
                <Button 
                  onClick={toggleMute}
                  variant="outline"
                  className="w-full"
                >
                  {isMuted ? '🔇 开启声音' : '🔊 关闭声音'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* High Score Display Modal */}
        <HighScoreDisplay
          visible={showHighScoreDisplay}
          onClose={() => setShowHighScoreDisplay(false)}
        />
      </>
    );
  }

  if (gamePhase === 'gameOver') {
    return (
      <>
        <div className="w-full h-full flex items-center justify-center">
          <Card className="w-96 bg-white/90 backdrop-blur-sm shadow-2xl">
            <CardContent className="p-8 text-center">
              <h1 className="text-3xl font-bold text-red-600 mb-4">
                🥟 游戏结束！
              </h1>
              <div className="space-y-2 mb-6">
                <p className="text-xl">最终分数: <span className="font-bold text-orange-600">{score.toLocaleString()}</span></p>
                <p className="text-lg">到达等级: <span className="font-bold text-orange-600">{level}</span></p>
              </div>
              <div className="space-y-3">
                <Button 
                  onClick={resetGame}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                >
                  再来一局
                </Button>
                <Button 
                  onClick={() => setShowHighScoreDisplay(true)}
                  variant="outline"
                  className="w-full border-orange-500 text-orange-600 hover:bg-orange-50"
                >
                  🏆 查看排行榜
                </Button>
                {!hasSubmittedScore && (
                  <Button 
                    onClick={() => setShowHighScoreSubmission(true)}
                    variant="outline"
                    className="w-full border-blue-500 text-blue-600 hover:bg-blue-50"
                  >
                    📤 提交分数
                  </Button>
                )}
                <Button 
                  onClick={toggleMute}
                  variant="outline"
                  className="w-full"
                >
                  {isMuted ? '🔇 开启声音' : '🔊 关闭声音'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* High Score Modals */}
        <HighScoreSubmission
          visible={showHighScoreSubmission}
          onSubmitted={() => {
            setShowHighScoreSubmission(false);
            setHasSubmittedScore(true);
            setShowHighScoreDisplay(true);
          }}
          onSkip={() => {
            setShowHighScoreSubmission(false);
            setHasSubmittedScore(true);
          }}
        />
        
        <HighScoreDisplay
          visible={showHighScoreDisplay}
          onClose={() => setShowHighScoreDisplay(false)}
        />
      </>
    );
  }

  return (
    <div className="w-full h-full relative z-10">
      <GameUI />
      
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex items-center space-x-8 relative">
          <div className="relative z-20">
            <MantouMan isEating={clickProgress > 0} />
          </div>
          
          {currentFood && !isGrandmaChallenge && (
            <div className="relative z-20">
              <FoodItem 
                food={currentFood}
                progress={clickProgress}
                onClick={handleFoodClick}
              />
            </div>
          )}
        </div>
      </div>

      {/* 传统按键挑战 */}
      {isKeyChallengeActive && <div className="relative z-30"><KeyChallenge /></div>}
      
      {/* 奶奶挑战 */}
      <GrandmaChallenge />
      
      {/* 苍蝇 */}
      <FlyComponent />
      
      {/* 加速手套指示器 */}
      <SpeedGlovesIndicator />
      
      {/* 快速掉落食物 */}
      <FastFoodDrops />
      
      {/* 庆祝闪光效果 */}
      <CelebrationFlash 
        trigger={false} // 暂时设为false，稍后添加触发逻辑
        type="food_complete" 
      />
      
      {/* 冻结覆盖层 */}
      {isFrozen && (
        <div className="fixed inset-0 bg-blue-500/30 z-45 flex items-center justify-center">
          <div className="bg-white/90 p-6 rounded-xl border-4 border-blue-500 text-center">
            <div className="text-4xl mb-2">❄️</div>
            <div className="text-xl font-bold text-blue-700">冻结中...</div>
            <div className="text-sm text-blue-600">错过快速食物的惩罚</div>
          </div>
        </div>
      )}
    </div>
  );
}
