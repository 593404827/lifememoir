// GET /api/export?userId=mom&type=markdown - Export data

import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/auth";
import { readConversation, readDraft } from "@/lib/storage";
import { buildExportMarkdown, formatDateForFileName } from "@/lib/memoir";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const type = searchParams.get("type") || "markdown";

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

    // Read data
    const conversation = await readConversation(userId);
    const draft = await readDraft(userId);

    if (type === "markdown") {
      // Generate markdown content
      const content = buildExportMarkdown(user.displayName, conversation, draft);

      // Generate filename
      const dateStr = formatDateForFileName(new Date());
      const filename = `lifememoir-${userId}-${dateStr}.md`;

      // Return as file download
      return new NextResponse(content, {
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      });
    }

    // PDF not supported yet
    return NextResponse.json(
      { error: "不支持的导出格式" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "导出失败" },
      { status: 500 }
    );
  }
}
