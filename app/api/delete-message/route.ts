import { NextRequest, NextResponse } from "next/server";
import { deleteMessage } from "@/lib/storage";
import { getUserPublicInfo } from "@/lib/users";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, messageId } = body;

    if (!userId || !messageId) {
      return NextResponse.json(
        { ok: false, message: "缺少必要参数" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = getUserPublicInfo(userId);
    if (!user) {
      return NextResponse.json(
        { ok: false, message: "用户不存在" },
        { status: 404 }
      );
    }

    // Delete the message
    const success = await deleteMessage(userId, messageId);
    
    if (success) {
      return NextResponse.json({ ok: true });
    } else {
      return NextResponse.json(
        { ok: false, message: "删除失败" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Delete message error:", error);
    return NextResponse.json(
      { ok: false, message: "服务器错误" },
      { status: 500 }
    );
  }
}
