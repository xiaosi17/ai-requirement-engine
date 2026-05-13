import { users, User, InsertUser, UpdateUser } from "./shared/schema";
import { getDb } from "coze-coding-dev-sdk";
import { eq, desc } from "drizzle-orm";
import bcrypt from "bcrypt";

/**
 * 用户管理器
 * 处理用户的增删改查、登录验证等操作
 */
export class UserManager {
  /**
   * 创建新用户（注册）
   */
  async createUser(data: InsertUser): Promise<User | null> {
    const db = await getDb();
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    try {
      const [user] = await db
        .insert(users)
        .values({
          ...data,
          password: hashedPassword,
        })
        .returning();
      return user;
    } catch (error) {
      console.error("Error creating user:", error);
      return null;
    }
  }

  /**
   * 根据用户名获取用户
   */
  async getUserByUsername(username: string): Promise<User | null> {
    const db = await getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user || null;
  }

  /**
   * 根据邮箱获取用户
   */
  async getUserByEmail(email: string): Promise<User | null> {
    const db = await getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user || null;
  }

  /**
   * 根据ID获取用户
   */
  async getUserById(id: string): Promise<User | null> {
    const db = await getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id));
    return user || null;
  }

  /**
   * 验证用户登录
   * @param username 用户名或邮箱
   * @param password 密码
   * @returns 用户对象或null
   */
  async verifyUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) {
      // 尝试用邮箱登录
      const emailUser = await this.getUserByEmail(username);
      if (!emailUser) {
        return null;
      }
      
      const isValid = await bcrypt.compare(password, emailUser.password);
      return isValid ? emailUser : null;
    }

    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  /**
   * 更新用户信息
   */
  async updateUser(id: string, data: UpdateUser): Promise<User | null> {
    const db = await getDb();
    
    const updateData: any = { ...data };
    // 如果要更新密码，需要加密
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const [user] = await db
      .update(users)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || null;
  }

  /**
   * 获取所有用户列表（管理员功能）
   */
  async getAllUsers(limit: number = 50, offset: number = 0): Promise<User[]> {
    const db = await getDb();
    return db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
  }

  /**
   * 删除用户
   */
  async deleteUser(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(users).where(eq(users.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

// 导出单例
export const userManager = new UserManager();
