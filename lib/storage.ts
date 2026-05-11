// File storage utilities - SERVER SIDE ONLY

import { promises as fs } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data", "users");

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

// Ensure user data directory exists
export async function ensureUserDataDir(userId: string): Promise<string> {
  const userDir = path.join(DATA_DIR, userId);
  await fs.mkdir(userDir, { recursive: true });
  return userDir;
}

// Get conversation file path
function getConversationPath(userId: string): string {
  return path.join(DATA_DIR, userId, "conversation.json");
}

// Get previews file path
function getPreviewsPath(userId: string): string {
  return path.join(DATA_DIR, userId, "previews.json");
}

// Get draft file path
function getDraftPath(userId: string): string {
  return path.join(DATA_DIR, userId, "draft.md");
}

// Read conversation history
export async function readConversation(userId: string): Promise<Message[]> {
  try {
    const filePath = getConversationPath(userId);
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    // File doesn't exist or is invalid, return empty array
    return [];
  }
}

// Write conversation history
export async function writeConversation(
  userId: string,
  messages: Message[]
): Promise<void> {
  await ensureUserDataDir(userId);
  const filePath = getConversationPath(userId);
  await fs.writeFile(filePath, JSON.stringify(messages, null, 2), "utf-8");
}

// Append a message to conversation
export async function appendConversationMessage(
  userId: string,
  message: Message
): Promise<void> {
  const messages = await readConversation(userId);
  messages.push(message);
  await writeConversation(userId, messages);
}

// Read previews
export async function readPreviews(userId: string): Promise<Preview[]> {
  try {
    const filePath = getPreviewsPath(userId);
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Append a preview
export async function appendPreview(
  userId: string,
  preview: Preview
): Promise<void> {
  await ensureUserDataDir(userId);
  const previews = await readPreviews(userId);
  previews.push(preview);
  const filePath = getPreviewsPath(userId);
  await fs.writeFile(filePath, JSON.stringify(previews, null, 2), "utf-8");
}

// Read draft
export async function readDraft(userId: string): Promise<string> {
  try {
    const filePath = getDraftPath(userId);
    return await fs.readFile(filePath, "utf-8");
  } catch {
    return "";
  }
}

// Write draft
export async function writeDraft(userId: string, content: string): Promise<void> {
  await ensureUserDataDir(userId);
  const filePath = getDraftPath(userId);
  await fs.writeFile(filePath, content, "utf-8");
}

// Delete a specific message from conversation
export async function deleteMessage(
  userId: string,
  messageId: string
): Promise<boolean> {
  try {
    const messages = await readConversation(userId);
    const filteredMessages = messages.filter((m) => m.id !== messageId);
    
    // If no message was removed, return false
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
