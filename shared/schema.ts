import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  goalCategory: varchar("goal_category"),
  dailyTargetHours: decimal("daily_target_hours", { precision: 4, scale: 2 }).default('8'),
  currentLevel: integer("current_level").default(1),
  totalExperience: integer("total_experience").default(0),
  streak: integer("streak").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const goalStatusEnum = pgEnum('goal_status', ['active', 'completed', 'paused']);
export const goalTypeEnum = pgEnum('goal_type', ['daily', 'weekly', 'monthly']);

export const goals = pgTable("goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  targetHours: decimal("target_hours", { precision: 4, scale: 2 }).notNull(),
  completedHours: decimal("completed_hours", { precision: 4, scale: 2 }).default('0'),
  type: goalTypeEnum("type").notNull(),
  status: goalStatusEnum("status").default('active'),
  category: varchar("category").notNull(),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const timeSessions = pgTable("time_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  goalId: varchar("goal_id").references(() => goals.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in minutes
  description: text("description"),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // streak, goal_completion, leaderboard_rank
  points: integer("points").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  goals: many(goals),
  timeSessions: many(timeSessions),
  achievements: many(achievements),
}));

export const goalsRelations = relations(goals, ({ one, many }) => ({
  user: one(users, { fields: [goals.userId], references: [users.id] }),
  timeSessions: many(timeSessions),
}));

export const timeSessionsRelations = relations(timeSessions, ({ one }) => ({
  user: one(users, { fields: [timeSessions.userId], references: [users.id] }),
  goal: one(goals, { fields: [timeSessions.goalId], references: [goals.id] }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, { fields: [achievements.userId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  goalCategory: true,
  dailyTargetHours: true,
});

export const updateUserProfileSchema = createInsertSchema(users).pick({
  goalCategory: true,
  dailyTargetHours: true,
}).partial();

export const insertGoalSchema = createInsertSchema(goals).pick({
  title: true,
  description: true,
  targetHours: true,
  type: true,
  category: true,
  dueDate: true,
});

export const insertTimeSessionSchema = createInsertSchema(timeSessions).pick({
  goalId: true,
  startTime: true,
  endTime: true,
  duration: true,
  description: true,
});

export const updateGoalSchema = createInsertSchema(goals).pick({
  title: true,
  description: true,
  targetHours: true,
  status: true,
  completedHours: true,
}).partial();

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Goal = typeof goals.$inferSelect;
export type InsertTimeSession = z.infer<typeof insertTimeSessionSchema>;
export type TimeSession = typeof timeSessions.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type UpdateGoal = z.infer<typeof updateGoalSchema>;
