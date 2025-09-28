import { useEffect, useState } from "react";
import { Card, CardContent } from "./ui/card";

export default function KeyChallenge() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Auto-hide after 3 seconds if not completed
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="bg-yellow-100 border-4 border-yellow-500 animate-pulse">
        <CardContent className="p-8 text-center">
          <h2 className="text-3xl font-bold text-yellow-800 mb-4">
            ⚡ SPECIAL CHALLENGE! ⚡
          </h2>
          <p className="text-xl text-yellow-700 mb-4">
            Press W key to continue eating!
          </p>
          <div className="text-6xl font-bold text-yellow-600 animate-bounce">
            W
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
