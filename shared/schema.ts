import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const highScores = pgTable("high_scores", {
  id: serial("id").primaryKey(),
  playerName: varchar("player_name", { length: 50 }).notNull(),
  score: integer("score").notNull(),
  levelReached: integer("level_reached").notNull(),
  foodsEaten: integer("foods_eaten").notNull(),
  timePlayedSeconds: integer("time_played_seconds").notNull(),
  specialChallengesCompleted: integer("special_challenges_completed").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertHighScoreSchema = createInsertSchema(highScores).pick({
  playerName: true,
  score: true,
  levelReached: true,
  foodsEaten: true,
  timePlayedSeconds: true,
  specialChallengesCompleted: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertHighScore = z.infer<typeof insertHighScoreSchema>;
export type HighScore = typeof highScores.$inferSelect;
