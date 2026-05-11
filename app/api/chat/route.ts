// POST /api/chat - Send message and get AI reply

import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/auth";
import {
  readConversation,
  appendConversationMessage,
  Message,
} from "@/lib/storage";
import { generateChatReply } from "@/lib/deepseek";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, content } = body;

    // Validate input
    if (!userId) {
      return NextResponse.json(
        { error: "缺少用户ID" },
        { status: 400 }
      );
    }

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: "请输入内容" },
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

    // Create user message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    // Save user message
    await appendConversationMessage(userId, userMessage);

    // Read full conversation history
    const conversation = await readConversation(userId);

    // Generate AI reply
    const replyContent = await generateChatReply(conversation);

    // Create AI message
    const aiMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: replyContent,
      createdAt: new Date().toISOString(),
    };

    // Save AI message
    await appendConversationMessage(userId, aiMessage);

    // Return updated conversation
    const updatedConversation = await readConversation(userId);

    return NextResponse.json({
      reply: replyContent,
      messages: updatedConversation,
    });
  } catch (error) {
    console.error("Chat error:", error);
    const message = error instanceof Error ? error.message : "发送失败，请稍后重试";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
