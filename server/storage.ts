import {
  users,
  goals,
  timeSessions,
  achievements,
  type User,
  type UpsertUser,
  type UpdateUserProfile,
  type Goal,
  type InsertGoal,
  type TimeSession,
  type InsertTimeSession,
  type Achievement,
  type UpdateGoal,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, gte, lte, sum } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, updates: UpdateUserProfile): Promise<User>;
  updateUserLevel(id: string, experience: number): Promise<User>;
  
  // Goal operations
  createGoal(userId: string, goal: InsertGoal): Promise<Goal>;
  getUserGoals(userId: string): Promise<Goal[]>;
  getGoalById(id: string): Promise<Goal | undefined>;
  updateGoal(id: string, updates: UpdateGoal): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;
  
  // Time session operations
  startTimeSession(userId: string, session: InsertTimeSession): Promise<TimeSession>;
  endTimeSession(sessionId: string, endTime: Date, duration: number): Promise<TimeSession>;
  getUserTimeSessions(userId: string, startDate?: Date, endDate?: Date): Promise<TimeSession[]>;
  getActiveSession(userId: string): Promise<TimeSession | undefined>;
  
  // Analytics operations
  getUserDailyStats(userId: string, date: Date): Promise<{
    totalHours: number;
    completedGoals: number;
    totalGoals: number;
    streak: number;
  }>;
  
  getUserWeeklyStats(userId: string, startDate: Date): Promise<{
    date: string;
    hours: number;
  }[]>;
  
  // Leaderboard operations
  getLeaderboard(category?: string, limit?: number): Promise<{
    user: User;
    todayHours: number;
    streak: number;
    totalPoints: number;
    rank: number;
  }[]>;
  
  // Achievement operations
  getUserAchievements(userId: string): Promise<Achievement[]>;
  createAchievement(userId: string, achievement: {
    title: string;
    description: string;
    type: string;
    points: number;
  }): Promise<Achievement>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, updates: UpdateUserProfile): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserLevel(id: string, experience: number): Promise<User> {
    // Calculate new level based on experience (every 1000 XP = 1 level)
    const newLevel = Math.floor(experience / 1000) + 1;
    
    const [user] = await db
      .update(users)
      .set({ 
        totalExperience: experience, 
        currentLevel: newLevel,
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Goal operations
  async createGoal(userId: string, goal: InsertGoal): Promise<Goal> {
    const [newGoal] = await db
      .insert(goals)
      .values({ ...goal, userId })
      .returning();
    return newGoal;
  }

  async getUserGoals(userId: string): Promise<Goal[]> {
    return await db
      .select()
      .from(goals)
      .where(eq(goals.userId, userId))
      .orderBy(desc(goals.createdAt));
  }

  async getGoalById(id: string): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal;
  }

  async updateGoal(id: string, updates: UpdateGoal): Promise<Goal> {
    const [updatedGoal] = await db
      .update(goals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(goals.id, id))
      .returning();
    return updatedGoal;
  }

  async deleteGoal(id: string): Promise<void> {
    await db.delete(goals).where(eq(goals.id, id));
  }

  // Time session operations
  async startTimeSession(userId: string, session: InsertTimeSession): Promise<TimeSession> {
    // End any active sessions first
    await db
      .update(timeSessions)
      .set({ isActive: false })
      .where(and(eq(timeSessions.userId, userId), eq(timeSessions.isActive, true)));

    const [newSession] = await db
      .insert(timeSessions)
      .values({ ...session, userId, isActive: true })
      .returning();
    return newSession;
  }

  async endTimeSession(sessionId: string, endTime: Date, duration: number): Promise<TimeSession> {
    const [session] = await db
      .update(timeSessions)
      .set({ endTime, duration, isActive: false })
      .where(eq(timeSessions.id, sessionId))
      .returning();
    
    // Update goal progress
    if (session.goalId) {
      await db
        .update(goals)
        .set({
          completedHours: sql`${goals.completedHours} + ${duration / 60}`,
          updatedAt: new Date(),
        })
        .where(eq(goals.id, session.goalId));
    }
    
    return session;
  }

  async getUserTimeSessions(userId: string, startDate?: Date, endDate?: Date): Promise<TimeSession[]> {
    let whereConditions = [eq(timeSessions.userId, userId)];
    
    if (startDate && endDate) {
      whereConditions.push(
        gte(timeSessions.startTime, startDate),
        lte(timeSessions.startTime, endDate)
      );
    }
    
    return await db
      .select()
      .from(timeSessions)
      .where(and(...whereConditions))
      .orderBy(desc(timeSessions.startTime));
  }

  async getActiveSession(userId: string): Promise<TimeSession | undefined> {
    const [session] = await db
      .select()
      .from(timeSessions)
      .where(and(eq(timeSessions.userId, userId), eq(timeSessions.isActive, true)));
    return session;
  }

  // Analytics operations
  async getUserDailyStats(userId: string, date: Date): Promise<{
    totalHours: number;
    completedGoals: number;
    totalGoals: number;
    streak: number;
  }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get today's time sessions
    const sessions = await db
      .select()
      .from(timeSessions)
      .where(
        and(
          eq(timeSessions.userId, userId),
          gte(timeSessions.startTime, startOfDay),
          lte(timeSessions.startTime, endOfDay),
          eq(timeSessions.isActive, false)
        )
      );

    const totalHours = sessions.reduce((sum, session) => sum + (session.duration || 0), 0) / 60;

    // Get today's goals
    const userGoals = await db
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.userId, userId),
          eq(goals.type, 'daily'),
          eq(goals.status, 'active')
        )
      );

    const completedGoals = userGoals.filter(goal => 
      parseFloat(goal.completedHours || '0') >= parseFloat(goal.targetHours)
    ).length;

    // Get user data for streak
    const userData = await this.getUser(userId);
    const streak = userData?.streak || 0;

    return {
      totalHours,
      completedGoals,
      totalGoals: userGoals.length,
      streak,
    };
  }

  async getUserWeeklyStats(userId: string, startDate: Date): Promise<{
    date: string;
    hours: number;
  }[]> {
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const sessions = await db
      .select()
      .from(timeSessions)
      .where(
        and(
          eq(timeSessions.userId, userId),
          gte(timeSessions.startTime, startDate),
          lte(timeSessions.startTime, endDate),
          eq(timeSessions.isActive, false)
        )
      );

    // Group by date
    const dailyStats = new Map<string, number>();
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      dailyStats.set(dateStr, 0);
    }

    sessions.forEach(session => {
      const dateStr = session.startTime.toISOString().split('T')[0];
      const hours = (session.duration || 0) / 60;
      dailyStats.set(dateStr, (dailyStats.get(dateStr) || 0) + hours);
    });

    return Array.from(dailyStats.entries()).map(([date, hours]) => ({
      date,
      hours,
    }));
  }

  // Leaderboard operations
  async getLeaderboard(category?: string, limit = 50): Promise<{
    user: User;
    todayHours: number;
    streak: number;
    totalPoints: number;
    rank: number;
  }[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Get users with their today's hours
    let baseQuery = db
      .select({
        user: users,
        todayHours: sql<number>`COALESCE(SUM(${timeSessions.duration}), 0) / 60`,
      })
      .from(users)
      .leftJoin(
        timeSessions,
        and(
          eq(users.id, timeSessions.userId),
          gte(timeSessions.startTime, today),
          lte(timeSessions.startTime, tomorrow),
          eq(timeSessions.isActive, false)
        )
      )
      .groupBy(users.id);

    if (category) {
      baseQuery = baseQuery.where(eq(users.goalCategory, category));
    }

    const results = await baseQuery
      .orderBy(sql`COALESCE(SUM(${timeSessions.duration}), 0) DESC`)
      .limit(limit);

    return results.map((result, index) => ({
      user: result.user,
      todayHours: result.todayHours,
      streak: result.user.streak || 0,
      totalPoints: (result.user.totalExperience || 0) + Math.floor(result.todayHours * 100),
      rank: index + 1,
    }));
  }

  // Achievement operations
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.userId, userId))
      .orderBy(desc(achievements.createdAt));
  }

  async createAchievement(userId: string, achievement: {
    title: string;
    description: string;
    type: string;
    points: number;
  }): Promise<Achievement> {
    const [newAchievement] = await db
      .insert(achievements)
      .values({ ...achievement, userId })
      .returning();
    return newAchievement;
  }
}

export const storage = new DatabaseStorage();
