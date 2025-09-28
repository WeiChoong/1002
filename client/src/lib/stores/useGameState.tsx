import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { useAudio } from "./useAudio";
import { generateRandomFood } from "../gameLogic";
import { highScoreAPI, type HighScore, type InsertHighScore } from "../api/highScores";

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
  gameStartTime: number;
  totalSpecialChallengesCompleted: number;
  
  // High Score data
  topHighScores: HighScore[];
  recentHighScores: HighScore[];
  playerBestScore: HighScore | null;
  isLoadingHighScores: boolean;
  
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
  
  // High Score actions
  submitHighScore: (playerName: string) => Promise<void>;
  loadTopHighScores: () => Promise<void>;
  loadRecentHighScores: () => Promise<void>;
  loadPlayerBestScore: (playerName: string) => Promise<void>;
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
    gameStartTime: 0,
    totalSpecialChallengesCompleted: 0,
    
    // High Score initial state
    topHighScores: [],
    recentHighScores: [],
    playerBestScore: null,
    isLoadingHighScores: false,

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
        rapidFireMultiplier: 1,
        gameStartTime: Date.now(),
        totalSpecialChallengesCompleted: 0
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
        rapidFireMultiplier: 1,
        gameStartTime: 0,
        totalSpecialChallengesCompleted: 0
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
        keyChallengeRequired: false,
        totalSpecialChallengesCompleted: state.totalSpecialChallengesCompleted + 1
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
      
      // Track special challenge completion
      set({ totalSpecialChallengesCompleted: state.totalSpecialChallengesCompleted + 1 });
      
      // Double click counts as 2 clicks, skip regular sound since we played double click sound
      get().applyClick(2, true);
    },

    // High Score action implementations
    submitHighScore: async (playerName: string) => {
      const state = get();
      if (state.gamePhase !== "gameOver") return;

      const timePlayedSeconds = Math.floor((Date.now() - state.gameStartTime) / 1000);
      
      const highScoreData: InsertHighScore = {
        playerName,
        score: state.score,
        levelReached: state.level,
        foodsEaten: state.completedFoods,
        timePlayedSeconds,
        specialChallengesCompleted: state.totalSpecialChallengesCompleted
      };

      try {
        const newHighScore = await highScoreAPI.addHighScore(highScoreData);
        
        // Update the high score lists
        set(state => ({
          topHighScores: [...state.topHighScores, newHighScore].sort((a, b) => b.score - a.score).slice(0, 10),
          recentHighScores: [newHighScore, ...state.recentHighScores].slice(0, 10),
          playerBestScore: !state.playerBestScore || newHighScore.score > state.playerBestScore.score ? newHighScore : state.playerBestScore
        }));
      } catch (error) {
        console.error("Failed to submit high score:", error);
      }
    },

    loadTopHighScores: async () => {
      set({ isLoadingHighScores: true });
      try {
        const topScores = await highScoreAPI.getTopHighScores(10);
        set({ topHighScores: topScores, isLoadingHighScores: false });
      } catch (error) {
        console.error("Failed to load top high scores:", error);
        set({ isLoadingHighScores: false });
      }
    },

    loadRecentHighScores: async () => {
      set({ isLoadingHighScores: true });
      try {
        const recentScores = await highScoreAPI.getRecentHighScores(10);
        set({ recentHighScores: recentScores, isLoadingHighScores: false });
      } catch (error) {
        console.error("Failed to load recent high scores:", error);
        set({ isLoadingHighScores: false });
      }
    },

    loadPlayerBestScore: async (playerName: string) => {
      try {
        const bestScore = await highScoreAPI.getPlayerBestScore(playerName);
        set({ playerBestScore: bestScore });
      } catch (error) {
        console.error("Failed to load player best score:", error);
      }
    }
  }))
);
