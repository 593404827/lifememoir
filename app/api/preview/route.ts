// POST /api/preview - Generate memoir preview

import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/auth";
import {
  readConversation,
  appendPreview,
  writeDraft,
  Preview,
} from "@/lib/storage";
import { generateMemoirPreview } from "@/lib/deepseek";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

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

    // Read conversation history
    const conversation = await readConversation(userId);

    // Generate preview content
    const content = await generateMemoirPreview(conversation);

    // Create preview record
    const preview: Preview = {
      id: crypto.randomUUID(),
      title: `自传预览 ${new Date().toLocaleDateString("zh-CN")}`,
      content,
      createdAt: new Date().toISOString(),
    };

    // Save to previews.json
    await appendPreview(userId, preview);

    // Save to draft.md
    await writeDraft(userId, content);

    return NextResponse.json({
      previewId: preview.id,
      content,
    });
  } catch (error) {
    console.error("Preview error:", error);
    const message = error instanceof Error ? error.message : "生成预览失败，请稍后重试";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
