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

    // 只有创建者可以验收
    if (requirement.creatorId !== user.userId) {
      return new Response(
        JSON.stringify({ error: "只有创建者可以验收" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { reviewComment } = body;

    // 使用当前用户ID作为验收人ID
    const reviewerId = user.userId;

    const updatedRequirement = await requirementManager.rejectRequirement(
      id,
      reviewerId,
      reviewComment
    );

    if (!updatedRequirement) {
      return new Response(
        JSON.stringify({ error: "需求不存在" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return Response.json(updatedRequirement);
  } catch (error) {
    console.error("Reject requirement error:", error);
    return new Response(
      JSON.stringify({ error: "拒绝验收失败" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
