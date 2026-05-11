"use client";

import { useState, useEffect, useRef } from "react";

// User type for frontend
type UserInfo = {
  userId: string;
  avatar: string;
  nickname: string;
  themeColor: string;
  solidColor: string;
};

// Message type
type Message = {
  id: string;
  role: "assistant" | "user";
  content: string;
  createdAt: string;
};

// View states
type ViewState = "login" | "chat" | "preview";

// Unified button style - white bg with amber border/text
const btnOutlineClass = "bg-white text-amber-700 border-2 border-amber-400 py-3 rounded-xl font-bold hover:bg-amber-50 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100";

export default function Home() {
  // State
  const [view, setView] = useState<ViewState>("login");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputContent, setInputContent] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [displayedMessages, setDisplayedMessages] = useState<Record<string, string>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("lifememoir_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setView("chat");
        loadHistory(parsed.userId);
      } catch {
        localStorage.removeItem("lifememoir_user");
      }
    }
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Typewriter effect for new messages
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === "assistant") {
      const content = lastMessage.content;
      let index = 0;
      const interval = setInterval(() => {
        if (index <= content.length) {
          setDisplayedMessages(prev => ({
            ...prev,
            [lastMessage.id]: content.slice(0, index)
          }));
          index++;
        } else {
          clearInterval(interval);
        }
      }, 30);
      return () => clearInterval(interval);
    }
  }, [messages]);

  // Load history
  const loadHistory = async (userId: string) => {
    try {
      const res = await fetch(`/api/history?userId=${userId}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
        const initial: Record<string, string> = {};
        data.messages.forEach((m: Message) => {
          initial[m.id] = m.content;
        });
        setDisplayedMessages(initial);
      }
    } catch {
      setError("加载历史记录失败，请刷新重试");
    }
  };

  // Login handler
  const handleLogin = async () => {
    setError("");
    if (password.length !== 4) {
      setError("请输入四位数字密码");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (data.ok) {
        const userInfo = { 
          userId: data.userId, 
          avatar: data.avatar,
          nickname: data.nickname,
          themeColor: data.themeColor,
          solidColor: data.solidColor,
        };
        setUser(userInfo);
        localStorage.setItem("lifememoir_user", JSON.stringify(userInfo));
        setView("chat");
        loadHistory(data.userId);
      } else {
        setError(data.message || "密码错误，请重试");
      }
    } catch {
      setError("登录失败，请检查网络后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("lifememoir_user");
    setUser(null);
    setView("login");
    setPassword("");
    setMessages([]);
    setDraftContent("");
    setDisplayedMessages({});
  };

  // Send message handler
  const handleSend = async () => {
    if (!inputContent.trim() || !user) return;

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.userId, content: inputContent }),
      });
      const data = await res.json();

      if (data.messages) {
        setMessages(data.messages);
        setInputContent("");
      } else {
        setError(data.message || "发送失败，请重试");
      }
    } catch {
      setError("发送失败，请检查网络后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // Generate preview handler
  const handleGeneratePreview = async () => {
    if (!user) return;

    if (draftContent && !confirm("重新生成会覆盖当前草稿，是否继续？")) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.userId }),
      });
      const data = await res.json();

      if (data.content) {
        setDraftContent(data.content);
        setView("preview");
      } else {
        setError(data.message || "生成失败，请重试");
      }
    } catch {
      setError("生成失败，请检查网络后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // Save draft handler
  const handleSaveDraft = async () => {
    if (!user) return;

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.userId, content: draftContent }),
      });
      const data = await res.json();

      if (data.ok) {
        alert("已保存");
      } else {
        setError(data.message || "保存失败，请重试");
      }
    } catch {
      setError("保存失败，请检查网络后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // Load draft when entering preview view
  const loadDraft = async () => {
    if (!user) return;

    try {
      const res = await fetch(`/api/draft?userId=${user.userId}`);
      const data = await res.json();
      if (data.content) {
        setDraftContent(data.content);
      }
    } catch {
      // Ignore error
    }
  };

  // Switch to preview view
  const switchToPreview = async () => {
    await loadDraft();
    setView("preview");
  };

  // Export markdown handler
  const handleExport = async () => {
    if (!user) return;

    try {
      const res = await fetch(`/api/export?userId=${user.userId}&type=markdown`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const filename = res.headers.get("content-disposition")?.match(/filename="(.+)"/)?.[1] || "lifememoir.md";
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        setError("导出失败，请重试");
      }
    } catch {
      setError("导出失败，请检查网络后重试");
    }
  };

  // Delete message handler
  const handleDeleteMessage = async (messageId: string) => {
    if (!user) return;
    if (!confirm("确定要删除这条消息吗？")) return;

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/delete-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.userId, messageId }),
      });
      const data = await res.json();

      if (data.ok) {
        // Remove from local state
        setMessages(prev => prev.filter(m => m.id !== messageId));
        setDisplayedMessages(prev => {
          const newState = { ...prev };
          delete newState[messageId];
          return newState;
        });
      } else {
        setError(data.message || "删除失败，请重试");
      }
    } catch {
      setError("删除失败，请检查网络后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // Login View
  if (view === "login") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-100 to-orange-100 flex flex-col justify-center px-6">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-700 to-orange-800 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl border-4 border-white">
            <span className="text-white text-4xl font-serif font-bold">忆</span>
          </div>
          <h1 className="text-3xl font-bold text-amber-950 mb-2">人生回忆录</h1>
          <p className="text-amber-800 font-medium">慢慢聊，慢慢写</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm mx-auto w-full border border-amber-200">
          <label className="block text-amber-900 mb-4 text-center font-semibold">
            请输入四位生日密码
          </label>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={password}
            onChange={(e) => setPassword(e.target.value.replace(/\D/g, ""))}
            className="w-full text-center text-3xl tracking-[0.5em] bg-amber-50 border-2 border-amber-300 rounded-xl px-4 py-4 mb-4 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-200 transition-all text-amber-900 font-semibold"
            placeholder="••••"
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
          {error && (
            <p className="text-red-600 text-center mb-4 text-sm font-medium">{error}</p>
          )}
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className={`w-full ${btnOutlineClass}`}
          >
            {isLoading ? "请稍候..." : "进入"}
          </button>
        </div>

        <p className="text-center text-amber-700 mt-8 text-sm font-medium">
          每位家庭成员都有自己的专属密码
        </p>
      </div>
    );
  }

  // Chat View
  if (view === "chat") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-100 to-orange-100 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-amber-300 px-4 py-3 sticky top-0 z-10 shadow-sm">
          <div className="max-w-lg mx-auto flex justify-between items-center">
            <div>
              <h1 className="text-lg font-bold text-amber-950">人生回忆录</h1>
              <p className="text-xs text-amber-800 font-medium">每天聊一点</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-amber-700 hover:text-amber-900 px-3 py-1.5 rounded-full hover:bg-amber-200 transition-colors font-medium"
            >
              退出
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="bg-white border-b border-amber-300">
          <div className="max-w-lg mx-auto flex">
            <button className="flex-1 py-3 text-amber-950 font-bold border-b-2 border-amber-700 bg-amber-100">
              聊天
            </button>
            <button 
              onClick={switchToPreview}
              className="flex-1 py-3 text-amber-700 hover:text-amber-900 hover:bg-amber-50 transition-colors font-medium"
            >
              自传预览
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mt-3">
            <div className="max-w-lg mx-auto bg-red-100 border border-red-300 text-red-700 rounded-lg p-3 text-sm font-medium">
              {error}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="max-w-lg mx-auto space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-amber-800 font-medium">正在准备...</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isLastAssistant = msg.role === "assistant" && index === messages.length - 1;
                const displayContent = isLastAssistant 
                  ? (displayedMessages[msg.id] || "") 
                  : msg.content;
                const isTyping = isLastAssistant && displayContent !== msg.content;
                
                return (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} group`}
                  >
                    <div className="relative max-w-[80%]">
                      <div
                        className={`rounded-2xl px-4 py-3 text-base leading-relaxed shadow-md w-fit ${
                          msg.role === "user"
                            ? "bg-amber-700 text-white rounded-br-md font-medium"
                            : "bg-white text-gray-900 rounded-bl-md border border-amber-200"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{displayContent}</p>
                        {isTyping && (
                          <span className="inline-block w-1.5 h-4 bg-amber-500 ml-1 animate-pulse" />
                        )}
                      </div>
                      {/* Delete button - shows on hover */}
                      <button
                        onClick={() => handleDeleteMessage(msg.id)}
                        disabled={isLoading}
                        className={`absolute -top-2 ${msg.role === "user" ? "-left-8" : "-right-8"} w-6 h-6 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0`}
                        title="删除"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-amber-300 px-4 py-4 shadow-lg">
          <div className="max-w-lg mx-auto">
            <div className="relative">
              <textarea
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
                placeholder="写下你想说的..."
                className="w-full bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-3 pr-12 text-base focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-200 transition-all resize-none text-gray-900"
                style={{ minHeight: "56px", maxHeight: "120px" }}
                disabled={isLoading}
                rows={1}
              />
            </div>
            <div className="flex gap-3 mt-3">
              <button
                onClick={handleSend}
                disabled={isLoading || !inputContent.trim()}
                className={`flex-1 ${btnOutlineClass}`}
              >
                {isLoading ? "发送中..." : "发送"}
              </button>
              <button
                onClick={handleGeneratePreview}
                disabled={isLoading}
                className={`flex-1 ${btnOutlineClass}`}
              >
                生成预览
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Preview View
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 to-orange-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-amber-300 px-4 py-3 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold text-amber-950">人生回忆录</h1>
            <p className="text-xs text-amber-800 font-medium">自传预览</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-amber-700 hover:text-amber-900 px-3 py-1.5 rounded-full hover:bg-amber-200 transition-colors font-medium"
          >
            退出
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-amber-300">
        <div className="max-w-4xl mx-auto flex">
          <button 
            onClick={() => setView("chat")}
            className="flex-1 py-3 text-amber-700 hover:text-amber-900 hover:bg-amber-50 transition-colors font-medium"
          >
            聊天
          </button>
          <button className="flex-1 py-3 text-amber-950 font-bold border-b-2 border-amber-700 bg-amber-100">
            自传预览
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-4 mt-3">
          <div className="max-w-4xl mx-auto bg-red-100 border border-red-300 text-red-700 rounded-lg p-3 text-sm font-medium">
            {error}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="px-4 py-3 bg-white border-b border-amber-300">
        <div className="max-w-4xl mx-auto flex flex-wrap gap-2">
          <button
            onClick={handleGeneratePreview}
            disabled={isLoading}
            className="px-4 py-2 bg-white text-amber-700 border-2 border-amber-400 rounded-lg text-sm font-bold hover:bg-amber-50 active:scale-95 transition-all disabled:opacity-50"
          >
            重新生成
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={isLoading}
            className="px-4 py-2 bg-white text-amber-700 border-2 border-amber-400 rounded-lg text-sm font-bold hover:bg-amber-50 active:scale-95 transition-all disabled:opacity-50"
          >
            保存
          </button>
          <button
            onClick={handleExport}
            disabled={isLoading}
            className="px-4 py-2 bg-white text-amber-700 border-2 border-amber-400 rounded-lg text-sm font-bold hover:bg-amber-50 active:scale-95 transition-all disabled:opacity-50"
          >
            导出
          </button>
        </div>
      </div>

      {/* Draft Editor */}
      <div className="flex-1 px-4 py-4 overflow-hidden">
        <div className="max-w-4xl mx-auto h-full min-h-[500px]">
          {draftContent ? (
            <textarea
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              className="w-full h-full min-h-[500px] bg-white rounded-2xl border-2 border-amber-300 px-4 py-4 text-base leading-relaxed focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-200 resize-none text-gray-900"
              placeholder="草稿内容..."
            />
          ) : (
            <div className="h-full min-h-[500px] bg-white rounded-2xl border-2 border-amber-300 border-dashed flex flex-col items-center justify-center p-8">
              <p className="text-amber-800 mb-4 text-center font-medium">还没有草稿</p>
              <button
                onClick={handleGeneratePreview}
                disabled={isLoading}
                className={`px-6 py-3 ${btnOutlineClass}`}
              >
                {isLoading ? "生成中..." : "生成自传预览"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
