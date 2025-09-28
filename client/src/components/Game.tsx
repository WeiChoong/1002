import { useEffect, useCallback } from "react";
import { useGameState } from "../lib/stores/useGameState";
import { useAudio } from "../lib/stores/useAudio";
import GameUI from "./GameUI";
import MantouMan from "./MantouMan";
import FoodItem from "./FoodItem";
import KeyChallenge from "./KeyChallenge";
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
    resetGame
  } = useGameState();

  const { toggleMute, isMuted } = useAudio();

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
      if (event.code === 'KeyW') {
        handleKeyPress();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress]);

  const handleFoodClick = useCallback(() => {
    if (gamePhase === 'playing' && currentFood && !isKeyChallengeActive) {
      handleClick();
    }
  }, [gamePhase, currentFood, isKeyChallengeActive, handleClick]);

  if (gamePhase === 'menu') {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Card className="w-96 bg-white/90 backdrop-blur-sm shadow-2xl">
          <CardContent className="p-8 text-center">
            <h1 className="text-4xl font-bold text-orange-800 mb-4">
              🥟 Mantou Man
            </h1>
            <h2 className="text-2xl font-semibold text-orange-600 mb-6">
              Big Eater Challenge
            </h2>
            <p className="text-gray-700 mb-6">
              Click to eat foods as fast as possible! Watch out for special W-key challenges!
            </p>
            <div className="space-y-4">
              <Button 
                onClick={startGame}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white text-lg py-3"
              >
                Start Game
              </Button>
              <Button 
                onClick={toggleMute}
                variant="outline"
                className="w-full"
              >
                {isMuted ? '🔇 Unmute' : '🔊 Mute'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === 'gameOver') {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Card className="w-96 bg-white/90 backdrop-blur-sm shadow-2xl">
          <CardContent className="p-8 text-center">
            <h1 className="text-3xl font-bold text-red-600 mb-4">
              Game Over!
            </h1>
            <div className="space-y-2 mb-6">
              <p className="text-xl">Final Score: <span className="font-bold text-orange-600">{score}</span></p>
              <p className="text-lg">Level Reached: <span className="font-bold text-orange-600">{level}</span></p>
            </div>
            <div className="space-y-3">
              <Button 
                onClick={resetGame}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                Play Again
              </Button>
              <Button 
                onClick={toggleMute}
                variant="outline"
                className="w-full"
              >
                {isMuted ? '🔇 Unmute' : '🔊 Mute'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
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
          
          {currentFood && (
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

      {isKeyChallengeActive && <div className="relative z-30"><KeyChallenge /></div>}
    </div>
  );
}
