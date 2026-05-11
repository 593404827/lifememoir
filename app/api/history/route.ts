// GET /api/history?userId=mom - Get conversation history

import { NextRequest, NextResponse } from "next/server";
import { assertValidUser, getUserById } from "@/lib/auth";
import { readConversation, writeConversation } from "@/lib/storage";

const INITIAL_MESSAGE = {
  id: crypto.randomUUID(),
  role: "assistant" as const,
  content: "我们今天不着急，就先聊一点小时候的事。你还记得小时候住的地方是什么样子吗？",
  createdAt: new Date().toISOString(),
};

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

    // Read conversation history
    let messages = await readConversation(userId);

    // If no history, create initial message
    if (messages.length === 0) {
      messages = [INITIAL_MESSAGE];
      await writeConversation(userId, messages);
    }

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("History error:", error);
    return NextResponse.json(
      { error: "获取历史记录失败" },
      { status: 500 }
    );
  }
}
