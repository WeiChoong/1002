import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  // High Score API endpoints
  app.post("/api/highscores", async (req, res) => {
    try {
      // Validate input data
      const { playerName, score, levelReached, foodsEaten, timePlayedSeconds, specialChallengesCompleted } = req.body;
      
      // Input validation
      if (!playerName || typeof playerName !== 'string' || playerName.trim().length === 0 || playerName.length > 50) {
        return res.status(400).json({ error: "Player name is required and must be 1-50 characters" });
      }
      
      if (typeof score !== 'number' || score < 0 || score > 1000000) {
        return res.status(400).json({ error: "Score must be a positive number less than 1,000,000" });
      }
      
      if (typeof levelReached !== 'number' || levelReached < 1 || levelReached > 100) {
        return res.status(400).json({ error: "Level reached must be between 1 and 100" });
      }
      
      if (typeof foodsEaten !== 'number' || foodsEaten < 0 || foodsEaten > 1000) {
        return res.status(400).json({ error: "Foods eaten must be between 0 and 1000" });
      }
      
      if (typeof timePlayedSeconds !== 'number' || timePlayedSeconds < 0 || timePlayedSeconds > 7200) {
        return res.status(400).json({ error: "Time played must be between 0 and 7200 seconds (2 hours)" });
      }
      
      if (typeof specialChallengesCompleted !== 'number' || specialChallengesCompleted < 0 || specialChallengesCompleted > 100) {
        return res.status(400).json({ error: "Special challenges completed must be between 0 and 100" });
      }
      
      // Sanitize and create validated data object
      const validatedData = {
        playerName: playerName.trim(),
        score,
        levelReached,
        foodsEaten,
        timePlayedSeconds,
        specialChallengesCompleted
      };
      
      const highScore = await storage.addHighScore(validatedData);
      res.json(highScore);
    } catch (error) {
      console.error("Error adding high score:", error);
      res.status(500).json({ error: "Failed to add high score" });
    }
  });

  app.get("/api/highscores/top", async (req, res) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
      const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
      const topScores = await storage.getTopHighScores(limit, offset);
      res.json(topScores);
    } catch (error) {
      console.error("Error getting top scores:", error);
      res.status(500).json({ error: "Failed to get top scores" });
    }
  });

  app.get("/api/highscores/recent", async (req, res) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
      const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
      const recentScores = await storage.getRecentHighScores(limit, offset);
      res.json(recentScores);
    } catch (error) {
      console.error("Error getting recent scores:", error);
      res.status(500).json({ error: "Failed to get recent scores" });
    }
  });

  app.get("/api/highscores/player/:name", async (req, res) => {
    try {
      const playerName = req.params.name;
      const bestScore = await storage.getPlayerBestScore(playerName);
      if (bestScore) {
        res.json(bestScore);
      } else {
        res.status(404).json({ error: "Player not found" });
      }
    } catch (error) {
      console.error("Error getting player best score:", error);
      res.status(500).json({ error: "Failed to get player best score" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
