import { users, type User, type InsertUser, highScores, type HighScore, type InsertHighScore } from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { desc, eq } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // High score methods
  addHighScore(highScore: InsertHighScore): Promise<HighScore>;
  getTopHighScores(limit?: number, offset?: number): Promise<HighScore[]>;
  getRecentHighScores(limit?: number, offset?: number): Promise<HighScore[]>;
  getPlayerBestScore(playerName: string): Promise<HighScore | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private highScores: Map<number, HighScore>;
  currentId: number;
  currentHighScoreId: number;

  constructor() {
    this.users = new Map();
    this.highScores = new Map();
    this.currentId = 1;
    this.currentHighScoreId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async addHighScore(insertHighScore: InsertHighScore): Promise<HighScore> {
    const id = this.currentHighScoreId++;
    const highScore: HighScore = { 
      ...insertHighScore, 
      specialChallengesCompleted: insertHighScore.specialChallengesCompleted ?? 0,
      id,
      createdAt: new Date()
    };
    this.highScores.set(id, highScore);
    return highScore;
  }

  async getTopHighScores(limit: number = 10, offset: number = 0): Promise<HighScore[]> {
    return Array.from(this.highScores.values())
      .sort((a, b) => b.score - a.score)
      .slice(offset, offset + limit);
  }

  async getRecentHighScores(limit: number = 10, offset: number = 0): Promise<HighScore[]> {
    return Array.from(this.highScores.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(offset, offset + limit);
  }

  async getPlayerBestScore(playerName: string): Promise<HighScore | undefined> {
    const playerScores = Array.from(this.highScores.values())
      .filter(score => score.playerName === playerName)
      .sort((a, b) => b.score - a.score);
    return playerScores[0];
  }
}

// Database-backed storage implementation
export class DatabaseStorage implements IStorage {
  private db;

  constructor() {
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);
  }

  async getUser(id: number): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async addHighScore(insertHighScore: InsertHighScore): Promise<HighScore> {
    const result = await this.db.insert(highScores).values(insertHighScore).returning();
    return result[0];
  }

  async getTopHighScores(limit: number = 10, offset: number = 0): Promise<HighScore[]> {
    return await this.db.select().from(highScores)
      .orderBy(desc(highScores.score))
      .limit(limit)
      .offset(offset);
  }

  async getRecentHighScores(limit: number = 10, offset: number = 0): Promise<HighScore[]> {
    return await this.db.select().from(highScores)
      .orderBy(desc(highScores.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPlayerBestScore(playerName: string): Promise<HighScore | undefined> {
    const result = await this.db.select().from(highScores)
      .where(eq(highScores.playerName, playerName))
      .orderBy(desc(highScores.score))
      .limit(1);
    return result[0];
  }
}

export const storage = new DatabaseStorage();
