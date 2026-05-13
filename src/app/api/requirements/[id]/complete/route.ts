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

    // 获取需求信息
    const requirement = await requirementManager.getRequirementById(id);
    if (!requirement) {
      return new Response(
        JSON.stringify({ error: "需求不存在" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // 只有当前开发者可以完成开发
    if (requirement.developerId !== user.userId) {
      return new Response(
        JSON.stringify({ error: "只有当前开发者可以完成开发" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { delivery } = body;

    if (!delivery) {
      return new Response(
        JSON.stringify({ error: "Missing required field: delivery" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const updatedRequirement = await requirementManager.completeRequirement(
      id,
      delivery
    );

    if (!updatedRequirement) {
      return new Response(
        JSON.stringify({ error: "需求不存在" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return Response.json(updatedRequirement);
  } catch (error) {
    console.error("Complete requirement error:", error);
    return new Response(
      JSON.stringify({ error: "完成开发失败" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
