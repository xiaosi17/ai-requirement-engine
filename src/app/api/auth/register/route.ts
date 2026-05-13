import { NextRequest, NextResponse } from "next/server";
import { userManager } from "@/storage/database/userManager";
import { createToken } from "@/lib/auth";
import { z } from "zod";

const registerSchema = z.object({
  username: z.string()
    .min(3, "用户名至少3位")
    .max(50, "用户名最多50位"),
  email: z.string()
    .email("邮箱格式不正确"),
  password: z.string()
    .min(6, "密码至少6位"),
  role: z.enum(["user", "developer", "admin"]).default("user"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, email, password, role } = registerSchema.parse(body);

    // 检查用户名是否已存在
    const existingUser = await userManager.getUserByUsername(username);
    if (existingUser) {
      return NextResponse.json(
        { error: "用户名已存在" },
        { status: 400 }
      );
    }

    // 检查邮箱是否已存在
    const existingEmail = await userManager.getUserByEmail(email);
    if (existingEmail) {
      return NextResponse.json(
        { error: "邮箱已被注册" },
        { status: 400 }
      );
    }

    const user = await userManager.createUser({
      username,
      email,
      password,
      role,
    });

    if (!user) {
      return NextResponse.json(
        { error: "注册失败" },
        { status: 500 }
      );
    }

    const token = await createToken({
      userId: user.id,
      username: user.username,
      role: user.role as "user" | "developer" | "admin",
    });

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    }, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "注册失败" },
      { status: 500 }
    );
  }
}
