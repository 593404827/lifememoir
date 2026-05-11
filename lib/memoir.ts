// Memoir utilities - SERVER SIDE ONLY

import { Message } from "./storage";

// Build conversation context for AI
export function buildConversationContext(messages: Message[]): string {
  return messages
    .map((m) => `${m.role === "assistant" ? "AI" : "用户"}: ${m.content}`)
    .join("\n\n");
}

// Build export markdown content
export function buildExportMarkdown(
  displayName: string,
  conversation: Message[],
  draft: string
): string {
  const now = new Date();
  const dateStr = now.toLocaleDateString("zh-CN");
  const timeStr = now.toLocaleTimeString("zh-CN");

  let content = `# LifeMemoir 访谈记录\n\n`;
  content += `导出时间：${dateStr} ${timeStr}\n\n`;
  content += `用户：${displayName}\n\n`;
  content += `---\n\n`;

  // Include draft if exists
  if (draft.trim()) {
    content += `## 当前自传草稿\n\n`;
    content += draft;
    content += `\n\n---\n\n`;
  } else {
    content += `## 当前自传草稿\n\n暂无草稿，请先生成自传预览。\n\n---\n\n`;
  }

  // Include conversation history
  content += `## 访谈记录\n\n`;

  if (conversation.length === 0) {
    content += `暂无访谈记录。\n`;
  } else {
    for (const msg of conversation) {
      const speaker = msg.role === "assistant" ? "AI" : displayName;
      content += `### ${speaker}\n\n${msg.content}\n\n`;
    }
  }

  return content;
}

// Format date for filename
export function formatDateForFileName(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
