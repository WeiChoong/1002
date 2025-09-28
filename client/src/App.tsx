import { Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Game from "./components/Game";
import DynamicBackground from "./components/DynamicBackground";
import { useAudio } from "./lib/stores/useAudio";
import "@fontsource/inter";
import "./index.css";

const queryClient = new QueryClient();

function App() {
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    // Initialize audio
    const bgMusic = new Audio("/sounds/background.mp3");
    const hitAudio = new Audio("/sounds/hit.mp3");
    const successAudio = new Audio("/sounds/success.mp3");

    bgMusic.loop = true;
    bgMusic.volume = 0.3;

    setBackgroundMusic(bgMusic);
    setHitSound(hitAudio);
    setSuccessSound(successAudio);

    // Start background music
    const startMusic = () => {
      bgMusic.play().catch(console.log);
      document.removeEventListener('click', startMusic);
    };
    document.addEventListener('click', startMusic);

    return () => {
      document.removeEventListener('click', startMusic);
    };
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="w-full h-screen relative overflow-hidden">
        <DynamicBackground />
        <Suspense fallback={
          <div className="w-full h-full flex items-center justify-center relative z-10">
            <div className="text-2xl font-bold text-orange-800">Loading...</div>
          </div>
        }>
          <Game />
        </Suspense>
      </div>
    </QueryClientProvider>
  );
}

export default App;
