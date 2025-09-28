export interface HighScore {
  id: number;
  playerName: string;
  score: number;
  levelReached: number;
  foodsEaten: number;
  timePlayedSeconds: number;
  specialChallengesCompleted: number;
  createdAt: Date | null;
}

export interface InsertHighScore {
  playerName: string;
  score: number;
  levelReached: number;
  foodsEaten: number;
  timePlayedSeconds: number;
  specialChallengesCompleted: number;
}

class HighScoreAPI {
  private baseUrl = '/api/highscores';

  async addHighScore(highScore: InsertHighScore): Promise<HighScore> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(highScore),
    });

    if (!response.ok) {
      throw new Error('Failed to add high score');
    }

    return response.json();
  }

  async getTopHighScores(limit: number = 10): Promise<HighScore[]> {
    const response = await fetch(`${this.baseUrl}/top?limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch top high scores');
    }

    return response.json();
  }

  async getRecentHighScores(limit: number = 10): Promise<HighScore[]> {
    const response = await fetch(`${this.baseUrl}/recent?limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch recent high scores');
    }

    return response.json();
  }

  async getPlayerBestScore(playerName: string): Promise<HighScore | null> {
    const response = await fetch(`${this.baseUrl}/player/${encodeURIComponent(playerName)}`);
    
    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch player best score');
    }

    return response.json();
  }
}

export const highScoreAPI = new HighScoreAPI();