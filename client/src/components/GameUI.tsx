import { useGameState } from "../lib/stores/useGameState";
import { useAudio } from "../lib/stores/useAudio";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Card, CardContent } from "./ui/card";

export default function GameUI() {
  const { 
    level, 
    score, 
    timeLeft, 
    currentFood, 
    clickProgress,
    resetGame 
  } = useGameState();
  
  const { toggleMute, isMuted } = useAudio();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!currentFood) return 0;
    return (clickProgress / currentFood.requiredClicks) * 100;
  };

  return (
    <>
      {/* Top UI Bar */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <Card className="bg-white/90 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex space-x-6 text-sm">
              <div>
                <span className="text-gray-600">Level:</span>
                <span className="font-bold text-orange-600 ml-1">{level}</span>
              </div>
              <div>
                <span className="text-gray-600">Score:</span>
                <span className="font-bold text-orange-600 ml-1">{score}</span>
              </div>
              <div>
                <span className="text-gray-600">Time:</span>
                <span className={`font-bold ml-1 ${timeLeft < 60 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex space-x-2">
          <Button 
            onClick={toggleMute}
            variant="outline"
            size="sm"
            className="bg-white/90 backdrop-blur-sm"
          >
            {isMuted ? '🔇' : '🔊'}
          </Button>
          <Button 
            onClick={resetGame}
            variant="outline"
            size="sm"
            className="bg-white/90 backdrop-blur-sm"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Food Progress Bar */}
      {currentFood && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-80 z-10">
          <Card className="bg-white/90 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="text-center mb-2">
                <h3 className="font-bold text-lg text-gray-800">{currentFood.name}</h3>
                <p className="text-sm text-gray-600">
                  {clickProgress} / {currentFood.requiredClicks} clicks
                </p>
              </div>
              <Progress 
                value={getProgressPercentage()} 
                className="h-3"
              />
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
