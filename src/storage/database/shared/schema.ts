import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

// 用户表
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    username: varchar("username", { length: 100 }).notNull().unique(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(), // 存储加密后的密码
    role: varchar("role", { length: 20 })
      .notNull()
      .default("user"), // user: 普通用户(发布人), developer: 开发者, admin: 管理员
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    usernameIdx: index("users_username_idx").on(table.username),
    emailIdx: index("users_email_idx").on(table.email),
    roleIdx: index("users_role_idx").on(table.role),
  })
);

// 需求表
export const requirements = pgTable(
  "requirements",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    status: varchar("status", { length: 50 })
      .notNull()
      .default("pending"), // pending: 待开发, developing: 开发中, reviewing: 待验收, completed: 已完成
    originalPrompt: text("original_prompt").notNull(), // 用户输入的一句话
    conversationHistory: jsonb("conversation_history"), // 对话历史
    creatorId: varchar("creator_id", { length: 36 }).notNull(), // 发布人ID
    developerId: varchar("developer_id", { length: 255 }), // 开发者ID
    delivery: jsonb("delivery"), // 交付内容
    reviewerId: varchar("reviewer_id", { length: 255 }), // 验收人ID
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }), // 验收时间
    reviewComment: text("review_comment"), // 验收意见
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    statusIdx: index("requirements_status_idx").on(table.status),
    creatorIdIdx: index("requirements_creator_id_idx").on(table.creatorId),
    developerIdIdx: index("requirements_developer_id_idx").on(table.developerId),
    createdAtIdx: index("requirements_created_at_idx").on(table.createdAt),
  })
);

// 使用 createSchemaFactory 配置 date coercion
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

// Zod schemas for validation - Users
export const insertUserSchema = createCoercedInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  role: true,
});

export const updateUserSchema = createCoercedInsertSchema(users)
  .pick({
    username: true,
    email: true,
    password: true,
    role: true,
  })
  .partial();

// Zod schemas for validation - Requirements
export const insertRequirementSchema = createCoercedInsertSchema(requirements).pick({
  title: true,
  description: true,
  status: true,
  originalPrompt: true,
  conversationHistory: true,
  developerId: true,
  delivery: true,
  creatorId: true,
});

export const updateRequirementSchema = createCoercedInsertSchema(requirements)
  .pick({
    title: true,
    description: true,
    status: true,
    developerId: true,
    delivery: true,
    conversationHistory: true,
    reviewerId: true,
    reviewedAt: true,
    reviewComment: true,
  })
  .partial();

// TypeScript types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type Requirement = typeof requirements.$inferSelect;
export type InsertRequirement = z.infer<typeof insertRequirementSchema>;
export type UpdateRequirement = z.infer<typeof updateRequirementSchema>;
