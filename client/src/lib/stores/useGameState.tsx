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
  
  // New mechanics
  isGrandmaChallenge: boolean;
  grandmaClicksNeeded: number;
  grandmaClicksDone: number;
  grandmaTimeLeft: number;
  grandmaKeysPressed: string[];
  grandmaKeysRequired: string[];
  
  flies: { id: string; x: number; y: number; life: number }[];
  
  hasSpeedGloves: boolean;
  speedGlovesTimeLeft: number;
  
  fastFoodDrops: { id: string; x: number; y: number; timeLeft: number; emoji: string }[];
  isFrozen: boolean;
  frozenTimeLeft: number;
  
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
  
  // New mechanics actions
  startGrandmaChallenge: () => void;
  handleGrandmaClick: () => void;
  handleGrandmaKey: (key: string) => void;
  spawnFly: () => void;
  clickFly: (flyId: string) => void;
  activateSpeedGloves: () => void;
  spawnFastFood: () => void;
  clickFastFood: (foodId: string) => void;
  handleGameKeyPress: (key: string) => void;
  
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
    timeLeft: 5 * 60, // 第一关5分钟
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
    
    // New mechanics initial state
    isGrandmaChallenge: false,
    grandmaClicksNeeded: 30,
    grandmaClicksDone: 0,
    grandmaTimeLeft: 15,
    grandmaKeysPressed: [],
    grandmaKeysRequired: ['G', 'R', 'A', 'N', 'D', 'M', 'A'],
    
    flies: [],
    
    hasSpeedGloves: false,
    speedGlovesTimeLeft: 0,
    
    fastFoodDrops: [],
    isFrozen: false,
    frozenTimeLeft: 0,
    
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
        timeLeft: 5 * 60, // 第一关5分钟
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
        totalSpecialChallengesCompleted: 0,
        
        // 重置新功能状态
        isGrandmaChallenge: false,
        grandmaClicksDone: 0,
        grandmaTimeLeft: 15,
        grandmaKeysPressed: [],
        flies: [],
        hasSpeedGloves: false,
        speedGlovesTimeLeft: 0,
        fastFoodDrops: [],
        isFrozen: false,
        frozenTimeLeft: 0
      });
    },

    resetGame: () => {
      set({
        gamePhase: "menu",
        level: 1,
        score: 0,
        timeLeft: 5 * 60, // 第一关5分钟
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
        
        // 重置新功能状态
        isGrandmaChallenge: false,
        grandmaClicksDone: 0,
        grandmaTimeLeft: 15,
        grandmaKeysPressed: [],
        flies: [],
        hasSpeedGloves: false,
        speedGlovesTimeLeft: 0,
        fastFoodDrops: [],
        isFrozen: false,
        frozenTimeLeft: 0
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

      let updates: Partial<GameState> = { timeLeft: newTimeLeft };

      // 处理奶奶挑战计时器
      if (state.isGrandmaChallenge) {
        const newGrandmaTimeLeft = state.grandmaTimeLeft - 1;
        if (newGrandmaTimeLeft <= 0) {
          // 奶奶挑战时间结束，失败
          updates = {
            ...updates,
            isGrandmaChallenge: false,
            grandmaClicksDone: 0,
            grandmaTimeLeft: 15,
            grandmaKeysPressed: []
          };
          // 进入下一个食物
          setTimeout(() => get().nextFood(), 100);
        } else {
          updates.grandmaTimeLeft = newGrandmaTimeLeft;
        }
      }

      // 处理苍蝇生命
      if (state.flies.length > 0) {
        const updatedFlies = state.flies.map(fly => ({
          ...fly,
          life: fly.life - 1
        })).filter(fly => {
          if (fly.life <= 0) {
            // 苍蝇消失，扣除60秒
            updates.timeLeft = Math.max(0, (updates.timeLeft || newTimeLeft) - 60);
            return false;
          }
          return true;
        });
        updates.flies = updatedFlies;
      }

      // 处理加速手套计时器
      if (state.hasSpeedGloves) {
        const newSpeedGlovesTimeLeft = state.speedGlovesTimeLeft - 1;
        if (newSpeedGlovesTimeLeft <= 0) {
          updates.hasSpeedGloves = false;
          updates.speedGlovesTimeLeft = 0;
        } else {
          updates.speedGlovesTimeLeft = newSpeedGlovesTimeLeft;
        }
      }

      // 处理快速食物计时器
      if (state.fastFoodDrops.length > 0) {
        const updatedFastFoodDrops = state.fastFoodDrops.map(food => ({
          ...food,
          timeLeft: food.timeLeft - 1
        })).filter(food => {
          if (food.timeLeft <= 0) {
            // 快速食物过期，冻结玩家6秒
            updates.isFrozen = true;
            updates.frozenTimeLeft = 6;
            return false;
          }
          return true;
        });
        updates.fastFoodDrops = updatedFastFoodDrops;
      }

      // 处理冻结计时器
      if (state.isFrozen) {
        const newFrozenTimeLeft = state.frozenTimeLeft - 1;
        if (newFrozenTimeLeft <= 0) {
          updates.isFrozen = false;
          updates.frozenTimeLeft = 0;
        } else {
          updates.frozenTimeLeft = newFrozenTimeLeft;
        }
      }

      // 随机生成苍蝇（5%几率每秒）
      if (Math.random() < 0.05 && state.flies.length === 0) {
        get().spawnFly();
      }

      // 随机生成快速食物（3%几率每秒）
      if (Math.random() < 0.03 && state.fastFoodDrops.length === 0 && !state.isGrandmaChallenge) {
        get().spawnFastFood();
      }

      // 随机生成加速手套（2%几率每秒）
      if (Math.random() < 0.02 && !state.hasSpeedGloves && !state.isGrandmaChallenge) {
        get().activateSpeedGloves();
      }

      set(updates);
    },

    applyClick: (clickValue: number, skipSound: boolean = false) => {
      const state = get();
      if (!state.currentFood || state.isKeyChallengeActive || state.isFrozen) return;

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
      
      // 检查是否冻结
      if (state.isFrozen) return;
      
      // Calculate click value based on special mechanics
      let clickValue = 1;
      if (state.specialMechanic === 'rapid_fire') {
        clickValue = state.rapidFireMultiplier;
      } else if (state.specialMechanic === 'time_pressure') {
        clickValue = state.timePressureBonus;
      }
      
      // 加速手套效果：点击次数翻倍
      if (state.hasSpeedGloves) {
        clickValue *= 2;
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
      
      // 每个食物完成就是一关
      const newLevel = newCompletedFoods + 1;
      
      // Play level completion sound
      const { playLevelComplete } = useAudio.getState();
      playLevelComplete();
      
      // 计算新关卡时间：第一关5分钟，每关减少30秒，最少30秒
      const baseTime = 5 * 60; // 5分钟
      const reductionPerLevel = 30; // 每关减少30秒
      const minTime = 30; // 最少30秒
      const newTimeLeft = Math.max(minTime, baseTime - (newLevel - 1) * reductionPerLevel);
      
      // 检查是否是奶奶挑战关卡（每2关）
      const shouldTriggerGrandmaChallenge = newLevel % 2 === 0;
      
      set({ 
        level: newLevel,
        timeLeft: newTimeLeft,
        score: newScore,
        completedFoods: newCompletedFoods,
        isGrandmaChallenge: shouldTriggerGrandmaChallenge,
        grandmaClicksDone: shouldTriggerGrandmaChallenge ? 0 : state.grandmaClicksDone,
        grandmaTimeLeft: shouldTriggerGrandmaChallenge ? 15 : state.grandmaTimeLeft,
        grandmaKeysPressed: shouldTriggerGrandmaChallenge ? [] : state.grandmaKeysPressed,
      });

      const updatedState = get();
      
      // 如果是奶奶挑战关卡，启动奶奶挑战，否则进入下一个食物
      if (shouldTriggerGrandmaChallenge) {
        updatedState.startGrandmaChallenge();
      } else {
        updatedState.nextFood();
      }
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
    },

    // 新功能方法实现
    startGrandmaChallenge: () => {
      const { playSpecialMechanic } = useAudio.getState();
      playSpecialMechanic('grandma_challenge');
      
      set({
        isGrandmaChallenge: true,
        grandmaClicksDone: 0,
        grandmaTimeLeft: 15,
        grandmaKeysPressed: [],
        currentFood: {
          emoji: '🍲',
          name: '奶奶特制汤',
          requiredClicks: 30,
          points: 500,
          size: 3, // 比饅頭人大两倍
          color: '#D2691E'
        }
      });
    },

    handleGrandmaClick: () => {
      const state = get();
      if (!state.isGrandmaChallenge || state.isFrozen) return;
      
      const { playHit } = useAudio.getState();
      playHit();
      
      // 计算点击值（考虑加速手套）
      const clickValue = state.hasSpeedGloves ? 2 : 1;
      const newClicksDone = state.grandmaClicksDone + clickValue;
      
      set({ grandmaClicksDone: newClicksDone });
      
      // 检查是否完成奶奶挑战
      if (newClicksDone >= 30 && state.grandmaKeysPressed.length >= 7) {
        get().completeGrandmaChallenge();
      }
    },

    handleGrandmaKey: (key: string) => {
      const state = get();
      if (!state.isGrandmaChallenge || state.isFrozen) return;
      
      const nextRequiredKey = state.grandmaKeysRequired[state.grandmaKeysPressed.length];
      if (key.toUpperCase() === nextRequiredKey) {
        const { playHit } = useAudio.getState();
        playHit('key', 'key_press');
        
        const newKeysPressed = [...state.grandmaKeysPressed, key.toUpperCase()];
        set({ grandmaKeysPressed: newKeysPressed });
        
        // 检查是否完成奶奶挑战
        if (state.grandmaClicksDone >= 30 && newKeysPressed.length >= 7) {
          get().completeGrandmaChallenge();
        }
      }
    },

    completeGrandmaChallenge: () => {
      const { playSuccess } = useAudio.getState();
      playSuccess();
      
      const bonusScore = 1000; // 奶奶挑战额外分数
      
      set(state => ({
        isGrandmaChallenge: false,
        score: state.score + bonusScore,
        totalSpecialChallengesCompleted: state.totalSpecialChallengesCompleted + 1
      }));
      
      // 进入下一个食物
      get().nextFood();
    },

    spawnFly: () => {
      const state = get();
      if (state.flies.length >= 1) return; // 最多1只苍蝇
      
      const newFly = {
        id: Date.now().toString(),
        x: Math.random() * 80 + 10, // 10-90% screen width
        y: Math.random() * 80 + 10, // 10-90% screen height
        life: 10 // 10秒后自动消失
      };
      
      set(state => ({
        flies: [...state.flies, newFly]
      }));
    },

    clickFly: (flyId: string) => {
      const { playHit } = useAudio.getState();
      playHit('fly', 'swat');
      
      set(state => ({
        flies: state.flies.filter(fly => fly.id !== flyId)
      }));
    },

    activateSpeedGloves: () => {
      const { playSpecialMechanic } = useAudio.getState();
      playSpecialMechanic('power_up');
      
      set({
        hasSpeedGloves: true,
        speedGlovesTimeLeft: 10
      });
    },

    spawnFastFood: () => {
      const fastFoodEmojis = ['🍟', '🍔', '🌭', '🍕', '🥪'];
      const newFastFood = {
        id: Date.now().toString(),
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 10,
        timeLeft: 3,
        emoji: fastFoodEmojis[Math.floor(Math.random() * fastFoodEmojis.length)]
      };
      
      set(state => ({
        fastFoodDrops: [...state.fastFoodDrops, newFastFood]
      }));
    },

    clickFastFood: (foodId: string) => {
      const state = get();
      const food = state.fastFoodDrops.find(f => f.id === foodId);
      if (!food) return;
      
      const { playSuccess } = useAudio.getState();
      playSuccess();
      
      // 获得额外分数
      const bonusScore = 100;
      
      set(state => ({
        fastFoodDrops: state.fastFoodDrops.filter(f => f.id !== foodId),
        score: state.score + bonusScore
      }));
    },

    handleGameKeyPress: (key: string) => {
      const state = get();
      
      // 如果是奶奶挑战，处理奶奶按键
      if (state.isGrandmaChallenge) {
        get().handleGrandmaKey(key);
        return;
      }
      
      // 其他按键处理
      if (state.keyChallengeRequired) {
        get().handleKeyPress();
      }
    }
  }))
);
