import { NextRequest } from "next/server";
import { requirementManager } from "@/storage/database";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser(request);
    
    if (!user) {
      return new Response(
        JSON.stringify({ error: "未登录，请先登录" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { developerId } = body;

    if (!developerId) {
      return new Response(
        JSON.stringify({ error: "Missing required field: developerId" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const requirement =
      await requirementManager.startDevelopment(id, developerId);

    if (!requirement) {
      return new Response(
        JSON.stringify({ error: "需求不存在" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return Response.json(requirement);
  } catch (error) {
    console.error("Start development error:", error);
    return new Response(
      JSON.stringify({ error: "开始开发失败" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
