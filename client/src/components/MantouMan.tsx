interface MantouManProps {
  isEating: boolean;
}

export default function MantouMan({ isEating }: MantouManProps) {
  return (
    <div className="relative">
      <div className={`text-6xl transition-transform duration-300 ${isEating ? 'animate-bounce' : ''}`}>
        🥟
      </div>
      
      {/* Eating animation */}
      {isEating && (
        <div className="absolute -top-2 -right-2">
          <div className="text-2xl animate-ping">💨</div>
        </div>
      )}
      
      {/* Eyes */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-1">
          <div className={`w-2 h-2 bg-black rounded-full transition-transform duration-300 ${isEating ? 'scale-150' : ''}`} />
          <div className={`w-2 h-2 bg-black rounded-full transition-transform duration-300 ${isEating ? 'scale-150' : ''}`} />
        </div>
      </div>
      
      {/* Mouth */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
        <div className={`w-4 h-2 bg-red-600 rounded-full transition-all duration-300 ${isEating ? 'scale-150 bg-red-800' : ''}`} />
      </div>
      
      {/* Arms */}
      <div className="absolute top-6 -left-4">
        <div className={`text-xl transition-transform duration-300 ${isEating ? 'rotate-12' : ''}`}>🤏</div>
      </div>
      <div className="absolute top-6 -right-4">
        <div className={`text-xl transition-transform duration-300 ${isEating ? '-rotate-12' : ''}`}>🤏</div>
      </div>
    </div>
  );
}
