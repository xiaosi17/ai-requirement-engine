import { NextRequest } from "next/server";
import { requirementManager } from "@/storage/database";
import type { UpdateRequirement } from "@/storage/database";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const requirement = await requirementManager.getRequirementById(id);

    if (!requirement) {
      return new Response(
        JSON.stringify({ error: "Requirement not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return Response.json(requirement);
  } catch (error) {
    console.error("Get requirement error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch requirement" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const requirement = await requirementManager.updateRequirement(id, body);

    if (!requirement) {
      return new Response(
        JSON.stringify({ error: "Requirement not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return Response.json(requirement);
  } catch (error) {
    console.error("Update requirement error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to update requirement" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await requirementManager.deleteRequirement(id);

    if (!success) {
      return new Response(
        JSON.stringify({ error: "Requirement not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Delete requirement error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to delete requirement" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
