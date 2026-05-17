// Storage utilities - supports both file system (local) and Vercel KV

import { promises as fs } from "fs";
import path from "path";

// Message type
export type Message = {
  id: string;
  role: "assistant" | "user";
  content: string;
  createdAt: string;
};

// Preview type
export type Preview = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

// Check if we're running on Vercel
const isVercel = process.env.VERCEL === "1" || process.env.VERCEL_ENV;

// === File system implementation (local dev) ===

const DATA_DIR = path.join(process.cwd(), "data", "users");

async function ensureUserDataDir(userId: string): Promise<string> {
  const userDir = path.join(DATA_DIR, userId);
  await fs.mkdir(userDir, { recursive: true });
  return userDir;
}

function getConversationPath(userId: string): string {
  return path.join(DATA_DIR, userId, "conversation.json");
}

function getPreviewsPath(userId: string): string {
  return path.join(DATA_DIR, userId, "previews.json");
}

function getDraftPath(userId: string): string {
  return path.join(DATA_DIR, userId, "draft.md");
}

// === KV implementation ===

async function getKVClient() {
  const { createClient } = await import("@vercel/kv");
  return createClient({
    url: process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
  });
}

function getKVKey(type: "conversation" | "previews" | "draft", userId: string): string {
  return `${type}:${userId}`;
}

// === Public API ===

export async function readConversation(userId: string): Promise<Message[]> {
  if (isVercel) {
    try {
      const kv = await getKVClient();
      const data = await kv.get<Message[]>(getKVKey("conversation", userId));
      return data || [];
    } catch {
      return [];
    }
  } else {
    try {
      const filePath = getConversationPath(userId);
      const data = await fs.readFile(filePath, "utf-8");
      return JSON.parse(data);
    } catch {
      return [];
    }
  }
}

export async function writeConversation(
  userId: string,
  messages: Message[]
): Promise<void> {
  if (isVercel) {
    const kv = await getKVClient();
    await kv.set(getKVKey("conversation", userId), messages);
  } else {
    await ensureUserDataDir(userId);
    const filePath = getConversationPath(userId);
    await fs.writeFile(filePath, JSON.stringify(messages, null, 2), "utf-8");
  }
}

export async function appendConversationMessage(
  userId: string,
  message: Message
): Promise<void> {
  const messages = await readConversation(userId);
  messages.push(message);
  await writeConversation(userId, messages);
}

export async function readPreviews(userId: string): Promise<Preview[]> {
  if (isVercel) {
    try {
      const kv = await getKVClient();
      const data = await kv.get<Preview[]>(getKVKey("previews", userId));
      return data || [];
    } catch {
      return [];
    }
  } else {
    try {
      const filePath = getPreviewsPath(userId);
      const data = await fs.readFile(filePath, "utf-8");
      return JSON.parse(data);
    } catch {
      return [];
    }
  }
}

export async function appendPreview(
  userId: string,
  preview: Preview
): Promise<void> {
  if (isVercel) {
    const previews = await readPreviews(userId);
    previews.push(preview);
    const kv = await getKVClient();
    await kv.set(getKVKey("previews", userId), previews);
  } else {
    await ensureUserDataDir(userId);
    const previews = await readPreviews(userId);
    previews.push(preview);
    const filePath = getPreviewsPath(userId);
    await fs.writeFile(filePath, JSON.stringify(previews, null, 2), "utf-8");
  }
}

export async function readDraft(userId: string): Promise<string> {
  if (isVercel) {
    try {
      const kv = await getKVClient();
      const data = await kv.get<string>(getKVKey("draft", userId));
      return data || "";
    } catch {
      return "";
    }
  } else {
    try {
      const filePath = getDraftPath(userId);
      return await fs.readFile(filePath, "utf-8");
    } catch {
      return "";
    }
  }
}

export async function writeDraft(userId: string, content: string): Promise<void> {
  if (isVercel) {
    const kv = await getKVClient();
    await kv.set(getKVKey("draft", userId), content);
  } else {
    await ensureUserDataDir(userId);
    const filePath = getDraftPath(userId);
    await fs.writeFile(filePath, content, "utf-8");
  }
}

export async function deleteMessage(
  userId: string,
  messageId: string
): Promise<boolean> {
  try {
    const messages = await readConversation(userId);
    const filteredMessages = messages.filter((m) => m.id !== messageId);
    
    if (filteredMessages.length === messages.length) {
      return false;
    }
    
    await writeConversation(userId, filteredMessages);
    return true;
  } catch (error) {
    console.error("Delete message error:", error);
    return false;
  }
}
