import { eq, and, SQL, desc, sql } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  requirements,
  insertRequirementSchema,
  updateRequirementSchema,
} from "./shared/schema";
import type {
  Requirement,
  InsertRequirement,
  UpdateRequirement,
} from "./shared/schema";

export class RequirementManager {
  async createRequirement(data: InsertRequirement): Promise<Requirement> {
    const db = await getDb();
    const validated = insertRequirementSchema.parse(data);
    const [requirement] = await db
      .insert(requirements)
      .values(validated)
      .returning();
    return requirement;
  }

  async getRequirements(options: {
    skip?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<Requirement[]> {
    const { skip = 0, limit = 100, status } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    if (status !== undefined) {
      conditions.push(eq(requirements.status, status));
    }

    if (conditions.length > 0) {
      return db
        .select()
        .from(requirements)
        .where(and(...conditions))
        .orderBy(desc(requirements.createdAt))
        .limit(limit)
        .offset(skip);
    }

    return db
      .select()
      .from(requirements)
      .orderBy(desc(requirements.createdAt))
      .limit(limit)
      .offset(skip);
  }

  /**
   * 根据创建人（发布人）获取需求
   */
  async getRequirementsByCreator(
    creatorId: string,
    options: {
      skip?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<Requirement[]> {
    const { skip = 0, limit = 100, status } = options;
    const db = await getDb();

    const conditions: SQL[] = [eq(requirements.creatorId, creatorId)];
    if (status !== undefined) {
      conditions.push(eq(requirements.status, status));
    }

    return db
      .select()
      .from(requirements)
      .where(and(...conditions))
      .orderBy(desc(requirements.createdAt))
      .limit(limit)
      .offset(skip);
  }

  /**
   * 根据开发者获取需求
   */
  async getRequirementsByDeveloper(
    developerId: string,
    options: {
      skip?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<Requirement[]> {
    const { skip = 0, limit = 100, status } = options;
    const db = await getDb();

    const conditions: SQL[] = [eq(requirements.developerId, developerId)];
    if (status !== undefined) {
      conditions.push(eq(requirements.status, status));
    }

    return db
      .select()
      .from(requirements)
      .where(and(...conditions))
      .orderBy(desc(requirements.createdAt))
      .limit(limit)
      .offset(skip);
  }

  /**
   * 获取用户作为创建者或开发者的需求
   */
  async getRequirementsByCreatorOrDeveloper(
    userId: string,
    options: {
      skip?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<Requirement[]> {
    const { skip = 0, limit = 100, status } = options;
    const db = await getDb();

    // 使用 OR 条件：creatorId = userId OR developerId = userId
    const conditions: SQL[] = [];
    if (status !== undefined) {
      conditions.push(eq(requirements.status, status));
    }

    // 手动构建 OR 条件
    let query = db
      .select()
      .from(requirements)
      .where(
        and(
          ...conditions,
          // creatorId = userId OR developerId = userId
          // Drizzle 不直接支持 OR，需要使用 sql 模板
          sql`${requirements.creatorId} = ${userId} OR ${requirements.developerId} = ${userId}`
        )
      )
      .orderBy(desc(requirements.createdAt))
      .limit(limit)
      .offset(skip);

    return query;
  }

  async getRequirementById(id: string): Promise<Requirement | null> {
    const db = await getDb();
    const [requirement] = await db
      .select()
      .from(requirements)
      .where(eq(requirements.id, id));
    return requirement || null;
  }

  async updateRequirement(
    id: string,
    data: UpdateRequirement
  ): Promise<Requirement | null> {
    const db = await getDb();
    const validated = updateRequirementSchema.parse(data);
    const [requirement] = await db
      .update(requirements)
      .set({ ...validated, updatedAt: new Date() })
      .where(eq(requirements.id, id))
      .returning();
    return requirement || null;
  }

  async deleteRequirement(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(requirements).where(eq(requirements.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 更新对话历史
   */
  async updateConversationHistory(
    id: string,
    conversationHistory: any[]
  ): Promise<Requirement | null> {
    return this.updateRequirement(id, { conversationHistory });
  }

  /**
   * 提交需求（将状态从 pending 改为 developing）
   */
  async startDevelopment(
    id: string,
    developerId: string
  ): Promise<Requirement | null> {
    return this.updateRequirement(id, {
      status: "developing",
      developerId,
    });
  }

  /**
   * 完成需求（将状态从 developing 改为 reviewing，并填写交付内容）
   */
  async completeRequirement(
    id: string,
    delivery: any
  ): Promise<Requirement | null> {
    return this.updateRequirement(id, {
      status: "reviewing",
      delivery,
    });
  }

  /**
   * 验收通过（将状态从 reviewing 改为 completed）
   */
  async approveRequirement(
    id: string,
    reviewerId: string,
    reviewComment?: string
  ): Promise<Requirement | null> {
    return this.updateRequirement(id, {
      status: "completed",
      reviewerId,
      reviewedAt: new Date(),
      reviewComment,
    });
  }

  /**
   * 验收不通过（将状态从 reviewing 改为 developing）
   */
  async rejectRequirement(
    id: string,
    reviewerId: string,
    reviewComment?: string
  ): Promise<Requirement | null> {
    return this.updateRequirement(id, {
      status: "developing",
      reviewerId,
      reviewedAt: new Date(),
      reviewComment,
    });
  }
}

export const requirementManager = new RequirementManager();
