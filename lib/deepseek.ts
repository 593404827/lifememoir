// DeepSeek API client - SERVER SIDE ONLY

import OpenAI from "openai";
import { INTERVIEW_SYSTEM_PROMPT, MEMOIR_PREVIEW_SYSTEM_PROMPT } from "./prompts";
import { Message } from "./storage";

// Initialize OpenAI client with DeepSeek configuration
function getClient(): OpenAI {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseURL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";

  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not configured");
  }

  return new OpenAI({
    apiKey,
    baseURL,
  });
}

// Get model name
function getModel(): string {
  return process.env.DEEPSEEK_MODEL || "deepseek-chat";
}

// Generate chat reply based on conversation history
export async function generateChatReply(
  messages: Message[]
): Promise<string> {
  // Check if API key is configured
  if (!process.env.DEEPSEEK_API_KEY) {
    // Return mock response for development
    return "（这是模拟回复，请在 .env.local 中配置 DEEPSEEK_API_KEY 以启用真实 AI 对话）\n\n听起来你小时候的经历很有趣。能再具体说说当时家里有哪些人吗？";
  }

  const client = getClient();

  // Build messages for API
  const apiMessages = [
    { role: "system" as const, content: INTERVIEW_SYSTEM_PROMPT },
    ...messages.map((m) => ({
      role: m.role as "assistant" | "user",
      content: m.content,
    })),
  ];

  try {
    const response = await client.chat.completions.create({
      model: getModel(),
      messages: apiMessages,
      temperature: 0.7,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content || "请再说一遍好吗？";
  } catch (error) {
    console.error("DeepSeek API error:", error);
    throw new Error("AI 服务暂时不可用，请稍后重试");
  }
}

// Generate memoir preview based on conversation
export async function generateMemoirPreview(
  conversation: Message[]
): Promise<string> {
  // Check if API key is configured
  if (!process.env.DEEPSEEK_API_KEY) {
    // Return mock preview for development
    return `# 我的人生故事

## 童年的家

（这是模拟预览，请在 .env.local 中配置 DEEPSEEK_API_KEY 以启用真实 AI 生成）

根据你目前分享的内容，我整理了一版草稿。等你继续分享更多回忆后，这里会显示更完整的内容。

## 后续可以继续聊的问题

- 小时候家里有哪些人？
- 那时候每天吃些什么？
- 小时候最常去哪里玩？`;
  }

  const client = getClient();

  // Build conversation text
  const conversationText = conversation
    .map((m) => `${m.role === "assistant" ? "AI" : "用户"}: ${m.content}`)
    .join("\n\n");

  try {
    const response = await client.chat.completions.create({
      model: getModel(),
      messages: [
        { role: "system" as const, content: MEMOIR_PREVIEW_SYSTEM_PROMPT },
        {
          role: "user" as const,
          content: `以下是访谈记录，请根据这些记录生成自传预览：\n\n${conversationText}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return response.choices[0]?.message?.content || "# 我的人生故事\n\n（暂无内容）";
  } catch (error) {
    console.error("DeepSeek API error:", error);
    throw new Error("AI 服务暂时不可用，请稍后重试");
  }
}
