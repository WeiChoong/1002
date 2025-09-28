import { useGameState } from "../lib/stores/useGameState";

export default function DynamicBackground() {
  const { level, gamePhase } = useGameState();

  const getBackgroundStyle = () => {
    if (gamePhase === 'menu') {
      return 'bg-gradient-to-b from-orange-200 to-yellow-100';
    }

    // Different backgrounds for different level ranges
    if (level >= 10) {
      return 'bg-gradient-to-br from-purple-900 via-purple-700 to-indigo-800'; // Master level
    } else if (level >= 7) {
      return 'bg-gradient-to-br from-red-600 via-orange-500 to-yellow-400'; // Expert level
    } else if (level >= 4) {
      return 'bg-gradient-to-br from-blue-500 via-teal-400 to-green-400'; // Advanced level
    } else if (level >= 2) {
      return 'bg-gradient-to-br from-green-400 via-emerald-300 to-cyan-300'; // Intermediate level
    } else {
      return 'bg-gradient-to-b from-orange-200 to-yellow-100'; // Beginner level
    }
  };

  const getFloatingElements = () => {
    const elements = [];
    const count = Math.min(level * 2, 12); // More elements at higher levels

    for (let i = 0; i < count; i++) {
      elements.push(
        <div
          key={`float-${i}`}
          className="absolute opacity-20 animate-pulse pointer-events-none"
          style={{
            left: `${(i * 23 + 10) % 90}%`,
            top: `${(i * 17 + 15) % 80}%`,
            animationDelay: `${i * 0.5}s`,
            animationDuration: `${3 + (i % 3)}s`
          }}
        >
          {level >= 10 ? '⭐' : 
           level >= 7 ? '🔥' : 
           level >= 4 ? '💎' : 
           level >= 2 ? '🌟' : '✨'}
        </div>
      );
    }
    return elements;
  };

  const getLevelThemeName = () => {
    if (level >= 10) return 'Master Chef Arena';
    if (level >= 7) return 'Fire Kitchen';
    if (level >= 4) return 'Crystal Dining Hall';
    if (level >= 2) return 'Emerald Garden';
    return 'Cozy Kitchen';
  };

  return (
    <div className={`absolute inset-0 transition-all duration-1000 ${getBackgroundStyle()}`}>
      {/* Floating decorative elements */}
      {gamePhase === 'playing' && getFloatingElements()}
      
      {/* Level theme indicator */}
      {gamePhase === 'playing' && level >= 2 && (
        <div className="absolute top-2 left-2 text-xs font-bold text-white/80 bg-black/30 px-2 py-1 rounded-full">
          {getLevelThemeName()}
        </div>
      )}
      
      {/* Subtle pattern overlay for higher levels */}
      {level >= 7 && (
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, white 2px, transparent 2px)',
            backgroundSize: '30px 30px'
          }} />
        </div>
      )}
    </div>
  );
}