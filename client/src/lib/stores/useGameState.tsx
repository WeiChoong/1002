import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { useAudio } from "./useAudio";
import { generateRandomFood } from "../gameLogic";

export interface Food {
  id: string;
  name: string;
  emoji: string;
  requiredClicks: number;
  points: number;
}

export type GamePhase = "menu" | "playing" | "gameOver";

interface GameState {
  gamePhase: GamePhase;
  level: number;
  score: number;
  timeLeft: number;
  currentFood: Food | null;
  clickProgress: number;
  isKeyChallengeActive: boolean;
  keyChallengeRequired: boolean;
  completedFoods: number;
  specialMechanic: 'none' | 'double_click' | 'time_pressure' | 'rapid_fire';
  doubleClickRequired: boolean;
  timePressureBonus: number;
  rapidFireMultiplier: number;
  
  // Actions
  startGame: () => void;
  resetGame: () => void;
  tick: () => void;
  applyClick: (clickValue: number, skipSound?: boolean) => void;
  handleClick: () => void;
  handleKeyPress: () => void;
  nextFood: () => void;
  completeFood: () => void;
  handleDoubleClick: () => void;
}

export const useGameState = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    gamePhase: "menu",
    level: 1,
    score: 0,
    timeLeft: 15 * 60, // 15 minutes in seconds
    currentFood: null,
    clickProgress: 0,
    isKeyChallengeActive: false,
    keyChallengeRequired: false,
    completedFoods: 0,
    specialMechanic: 'none',
    doubleClickRequired: false,
    timePressureBonus: 0,
    rapidFireMultiplier: 1,

    startGame: () => {
      const firstFood = generateRandomFood();
      set({
        gamePhase: "playing",
        level: 1,
        score: 0,
        timeLeft: 15 * 60,
        currentFood: firstFood,
        clickProgress: 0,
        isKeyChallengeActive: false,
        keyChallengeRequired: false,
        completedFoods: 0,
        specialMechanic: 'none',
        doubleClickRequired: false,
        timePressureBonus: 0,
        rapidFireMultiplier: 1
      });
    },

    resetGame: () => {
      set({
        gamePhase: "menu",
        level: 1,
        score: 0,
        timeLeft: 15 * 60,
        currentFood: null,
        clickProgress: 0,
        isKeyChallengeActive: false,
        keyChallengeRequired: false,
        completedFoods: 0,
        specialMechanic: 'none',
        doubleClickRequired: false,
        timePressureBonus: 0,
        rapidFireMultiplier: 1
      });
    },

    tick: () => {
      const state = get();
      if (state.gamePhase !== "playing") return;

      const newTimeLeft = state.timeLeft - 1;
      
      if (newTimeLeft <= 0) {
        set({ gamePhase: "gameOver", timeLeft: 0 });
        return;
      }

      set({ timeLeft: newTimeLeft });
    },

    applyClick: (clickValue: number, skipSound: boolean = false) => {
      const state = get();
      if (!state.currentFood || state.isKeyChallengeActive) return;

      if (!skipSound) {
        const { playHit } = useAudio.getState();
        playHit(state.currentFood.name, state.specialMechanic);
      }

      let newProgress = state.clickProgress + clickValue;

      // Random chance for key challenge (20% chance after every 10 clicks)
      const shouldTriggerKeyChallenge = 
        newProgress % 10 === 0 && 
        Math.random() < 0.2 && 
        state.level >= 3; // Only after level 3

      if (shouldTriggerKeyChallenge) {
        set({
          isKeyChallengeActive: true,
          keyChallengeRequired: true
        });
        return;
      }

      // Check if food is completed
      if (newProgress >= state.currentFood.requiredClicks) {
        get().completeFood();
      } else {
        set({ clickProgress: newProgress });
      }
    },

    handleClick: () => {
      const state = get();
      
      // Calculate click value based on special mechanics
      let clickValue = 1;
      if (state.specialMechanic === 'rapid_fire') {
        clickValue = state.rapidFireMultiplier;
      } else if (state.specialMechanic === 'time_pressure') {
        clickValue = state.timePressureBonus;
      }

      get().applyClick(clickValue);
    },

    handleKeyPress: () => {
      const state = get();
      if (!state.isKeyChallengeActive || !state.keyChallengeRequired) return;

      const { playSuccess } = useAudio.getState();
      playSuccess();

      set({
        isKeyChallengeActive: false,
        keyChallengeRequired: false
      });

      // Continue with the click after successful key challenge
      const newProgress = state.clickProgress + 1;
      if (state.currentFood && newProgress >= state.currentFood.requiredClicks) {
        get().completeFood();
      } else {
        set({ clickProgress: newProgress });
      }
    },

    completeFood: () => {
      const state = get();
      if (!state.currentFood) return;

      const { playSuccess } = useAudio.getState();
      playSuccess();

      const newScore = state.score + state.currentFood.points;
      const newCompletedFoods = state.completedFoods + 1;
      
      // Check for level up (every 3 foods)
      const newLevel = Math.floor(newCompletedFoods / 3) + 1;
      const leveledUp = newLevel > state.level;

      if (leveledUp) {
        // Play level completion sound
        const { playLevelComplete } = useAudio.getState();
        playLevelComplete();
        
        // Reduce time limit by 2 minutes each level, minimum 3 minutes
        const maxTime = Math.max(3 * 60, 15 * 60 - (newLevel - 1) * 2 * 60);
        set({ 
          level: newLevel,
          timeLeft: maxTime,
          score: newScore,
          completedFoods: newCompletedFoods
        });
      } else {
        set({ 
          score: newScore,
          completedFoods: newCompletedFoods
        });
      }

      // Generate next food
      get().nextFood();
    },

    nextFood: () => {
      const state = get();
      const newFood = generateRandomFood(state.level);
      
      // Determine special mechanic based on level
      let specialMechanic: 'none' | 'double_click' | 'time_pressure' | 'rapid_fire' = 'none';
      if (state.level >= 3 && state.level % 3 === 0) {
        const mechanics = ['double_click', 'time_pressure', 'rapid_fire'] as const;
        specialMechanic = mechanics[Math.floor(Math.random() * mechanics.length)];
        
        // Play special mechanic announcement sound
        const { playSpecialMechanic } = useAudio.getState();
        setTimeout(() => playSpecialMechanic(specialMechanic), 500); // Delay slightly for better UX
      }
      
      set({
        currentFood: newFood,
        clickProgress: 0,
        isKeyChallengeActive: false,
        keyChallengeRequired: false,
        specialMechanic,
        doubleClickRequired: specialMechanic === 'double_click',
        timePressureBonus: specialMechanic === 'time_pressure' ? 2 : 1,
        rapidFireMultiplier: specialMechanic === 'rapid_fire' ? 2 : 1
      });
    },

    handleDoubleClick: () => {
      const state = get();
      if (!state.currentFood || !state.doubleClickRequired) return;
      
      // Play special double click sound
      const { playDoubleClick } = useAudio.getState();
      playDoubleClick();
      
      // Double click counts as 2 clicks, skip regular sound since we played double click sound
      get().applyClick(2, true);
    }
  }))
);
