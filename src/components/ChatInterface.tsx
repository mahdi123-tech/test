"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import ModelSelector from "./ModelSelector";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (!isStreaming && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isStreaming]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isStreaming || !selectedModel) return;

    const userMessage: Message = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setShowWelcome(false);
    setIsStreaming(true);

    // Add empty assistant message for streaming
    setMessages([...newMessages, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: `Error: ${errorData.error || "Failed to get response"}`,
          },
        ]);
        setIsStreaming(false);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setIsStreaming(false);
        return;
      }

      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((line) => line.startsWith("data: "));

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              fullContent += data.content;
              setMessages([
                ...newMessages,
                { role: "assistant", content: fullContent },
              ]);
            }
          } catch {
            // skip malformed data
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content:
            "Failed to connect to the AI. Make sure Ollama is running with Docker:\n\n```bash\ndocker run -d --name ollama -p 11434:11434 ollama/ollama\ndocker exec ollama ollama pull llama3.2\n```",
        },
      ]);
    } finally {
      setIsStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  function clearChat() {
    setMessages([]);
    setShowWelcome(true);
  }

  return (
    <div className="relative w-full h-screen min-h-[700px] flex flex-col overflow-hidden">
      {/* Background - same as NOVERA hero */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/46011e44-1f9d-4c5e-b716-300b8ce1381e_3840w.jpg"
          alt="Luxury Interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/10"></div>
      </div>

      {/* Header bar with model selector */}
      <div className="relative z-10 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-4 flex items-end justify-between gap-6 flex-wrap">
          <div className="animate-fade-in-up">
            <span className="block text-[10px] uppercase tracking-widest text-white/60 font-sans mb-1">
              AI Chat Agent
            </span>
            <h1 className="text-2xl md:text-3xl text-white font-serif tracking-tight leading-tight">
              NOVERA
            </h1>
          </div>

          <div className="flex items-end gap-6 flex-wrap">
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
            />

            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="text-[10px] uppercase tracking-widest text-white/50 hover:text-white border-b border-white/20 hover:border-white pb-2 transition-colors duration-300"
              >
                Clear Chat
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chat messages area */}
      <div className="relative z-10 flex-1 overflow-y-auto px-6 md:px-12 py-8">
        <div className="max-w-[900px] mx-auto">
          {showWelcome && messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] animate-fade-in-up">
              <div className="text-center">
                <span className="block text-[10px] uppercase tracking-widest text-white/40 font-sans mb-6">
                  Powered by Ollama
                </span>
                <h2 className="text-3xl md:text-5xl lg:text-6xl text-white font-serif tracking-tight leading-[1.1] mb-6">
                  <span className="block overflow-hidden">
                    <span className="inline-block animate-slide-up">
                      How can I
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span
                      className="inline-block animate-slide-up"
                      style={{ animationDelay: "0.1s" }}
                    >
                      help you today?
                    </span>
                  </span>
                </h2>
                <p className="text-white/60 text-sm md:text-base font-sans font-light max-w-md mx-auto">
                  Select a model above and start a conversation. All responses
                  are generated locally through Ollama.
                </p>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`mb-6 animate-fade-in-up ${
                msg.role === "user" ? "flex justify-end" : "flex justify-start"
              }`}
              style={{ animationDelay: "0.05s" }}
            >
              <div
                className={`max-w-[80%] md:max-w-[70%] ${
                  msg.role === "user"
                    ? "bg-white/15 backdrop-blur-md border border-white/20 rounded-[2px] px-6 py-4"
                    : "bg-black/20 backdrop-blur-md border border-white/10 rounded-[2px] px-6 py-4"
                }`}
              >
                <span className="block text-[10px] uppercase tracking-widest text-white/40 font-sans mb-2">
                  {msg.role === "user" ? "You" : selectedModel || "Assistant"}
                </span>
                <div
                  className={`text-white/90 text-sm md:text-base font-sans font-light leading-relaxed prose-chat ${
                    isStreaming && i === messages.length - 1 && msg.role === "assistant"
                      ? "typing-cursor"
                      : ""
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content || "Thinking..."}
                    </ReactMarkdown>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat input bar - same theme as NOVERA search bar */}
      <div className="relative z-10 px-6 md:px-12 pb-8 pt-4">
        <div className="max-w-[900px] mx-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-[2px] px-6 md:px-8 py-4 md:py-5 flex items-end gap-4 animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <div className="flex-1">
              <span className="block text-white/50 text-[10px] uppercase tracking-widest mb-2">
                Message
              </span>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  selectedModel
                    ? "Type your message..."
                    : "Select a model first..."
                }
                disabled={!selectedModel || isStreaming}
                rows={1}
                className="w-full bg-transparent text-white text-sm font-light placeholder-white/30 border-b border-white/20 focus:border-white pb-2 outline-none resize-none transition-colors duration-300 disabled:opacity-40"
                style={{ minHeight: "28px", maxHeight: "120px" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "28px";
                  target.style.height = target.scrollHeight + "px";
                }}
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isStreaming || !selectedModel}
              className="text-[10px] uppercase tracking-widest bg-white text-primary px-6 py-3 rounded-[2px] font-medium hover:bg-primary hover:text-white transition-all duration-400 disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-primary whitespace-nowrap flex-shrink-0"
            >
              {isStreaming ? "Generating..." : "Send"}
            </button>
          </form>

          {!selectedModel && (
            <p className="text-white/30 text-[10px] uppercase tracking-widest mt-3 text-center">
              Connect Ollama and select a model to begin
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
