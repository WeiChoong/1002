import { Food } from "./stores/useGameState";

const foodTypes = [
  {
    name: "Super Ramen",
    emoji: "🍜",
    requiredClicks: 100,
    basePoints: 100
  },
  {
    name: "Super Burger",
    emoji: "🍔",
    requiredClicks: 80,
    basePoints: 80
  },
  {
    name: "Super Cake",
    emoji: "🍰",
    requiredClicks: 50,
    basePoints: 50
  }
];

export function generateRandomFood(level: number = 1): Food {
  const foodType = foodTypes[Math.floor(Math.random() * foodTypes.length)];
  
  // Increase difficulty with level - more clicks required
  const difficultyMultiplier = 1 + (level - 1) * 0.1;
  const adjustedClicks = Math.floor(foodType.requiredClicks * difficultyMultiplier);
  
  // Points increase with difficulty
  const adjustedPoints = Math.floor(foodType.basePoints * difficultyMultiplier);
  
  return {
    id: `${foodType.name}-${Date.now()}-${Math.random()}`,
    name: foodType.name,
    emoji: foodType.emoji,
    requiredClicks: adjustedClicks,
    points: adjustedPoints
  };
}

export function calculateLevelTime(level: number): number {
  // Start with 15 minutes, reduce by 2 minutes each level, minimum 3 minutes
  const baseTime = 15 * 60; // 15 minutes in seconds
  const reduction = (level - 1) * 2 * 60; // 2 minutes per level
  return Math.max(3 * 60, baseTime - reduction);
}

export function shouldTriggerKeyChallenge(clickCount: number, level: number): boolean {
  // Only trigger after level 3
  if (level < 3) return false;
  
  // 20% chance every 10 clicks
  if (clickCount % 10 === 0) {
    return Math.random() < 0.2;
  }
  
  return false;
}
