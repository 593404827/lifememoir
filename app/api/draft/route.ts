// GET /api/draft?userId=mom - Get draft
// POST /api/draft - Save draft

import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/auth";
import { readDraft, writeDraft } from "@/lib/storage";

// GET handler
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "缺少用户ID" },
        { status: 400 }
      );
    }

    // Validate user exists
    const user = getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // Read draft
    const content = await readDraft(userId);

    return NextResponse.json({ content });
  } catch (error) {
    console.error("Get draft error:", error);
    return NextResponse.json(
      { error: "获取草稿失败" },
      { status: 500 }
    );
  }
}

// POST handler
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, content } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "缺少用户ID" },
        { status: 400 }
      );
    }

    // Validate user exists
    const user = getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // Save draft
    await writeDraft(userId, content || "");

    return NextResponse.json({
      ok: true,
      message: "已保存",
    });
  } catch (error) {
    console.error("Save draft error:", error);
    return NextResponse.json(
      { error: "保存草稿失败" },
      { status: 500 }
    );
  }
}
