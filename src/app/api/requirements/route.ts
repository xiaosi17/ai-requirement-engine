import { NextRequest } from "next/server";
import { requirementManager } from "@/storage/database";
import type { InsertRequirement } from "@/storage/database";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = parseInt(searchParams.get("skip") || "0");

    // 简化权限控制：
    // 1. 未登录用户：只能看 pending 状态的需求
    // 2. 已登录用户：
    //    - 如果 status === "pending"：看所有待开发需求
    //    - 如果 status 是其他状态（developing, reviewing, completed）：只看自己发布或开发的需求
    let requirements;
    if (!user) {
      // 未登录用户只能看公开的需求（待开发的需求）
      requirements = await requirementManager.getRequirements({
        status: "pending",
        limit,
        skip,
      });
    } else {
      if (status === "pending") {
        // 看所有待开发需求
        requirements = await requirementManager.getRequirements({
          status: "pending",
          limit,
          skip,
        });
      } else {
        // 看自己发布或开发的需求
        requirements = await requirementManager.getRequirementsByCreatorOrDeveloper(
          user.userId,
          { status: status || undefined, limit, skip }
        );
      }
    }

    return Response.json(requirements);
  } catch (error) {
    console.error("Get requirements error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch requirements" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user) {
      return new Response(
        JSON.stringify({ error: "未登录，请先登录" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { title, description, originalPrompt, conversationHistory } = body;

    if (!title || !description || !originalPrompt) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: title, description, originalPrompt",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const requirementData: InsertRequirement = {
      title,
      description,
      status: "pending",
      originalPrompt,
      creatorId: user.userId, // 设置发布人ID
      conversationHistory: conversationHistory || null,
    };

    const requirement =
      await requirementManager.createRequirement(requirementData);

    return Response.json(requirement, { status: 201 });
  } catch (error) {
    console.error("Create requirement error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to create requirement" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
