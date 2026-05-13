import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-secret-key-change-in-production"
);

export interface SessionPayload {
  userId: string;
  username: string;
  role: "user" | "developer" | "admin";
  expiresAt: Date;
}

/**
 * 创建JWT Token
 */
export async function createToken(payload: Omit<SessionPayload, "expiresAt">): Promise<string> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7天过期

  return new SignJWT({ ...payload, expiresAt })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

/**
 * 验证JWT Token
 */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch (error) {
    return null;
  }
}

/**
 * 从请求中获取当前用户
 */
export async function getCurrentUser(request: Request): Promise<SessionPayload | null> {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) {
    return null;
  }
  return verifyToken(token);
}
