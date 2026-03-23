"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "bot";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      content:
        "Greetings, seeker. Ask me anything. I will illuminate your path with ancient wisdom. 🪷",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "bot", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "bot",
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "bot",
          content:
            "The server has gone silent, like a monk in deep meditation. Try again.",
        };
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="bg-stone-950 text-stone-100 flex flex-col items-center" style={{ height: "100dvh" }}>
      <div className="w-full max-w-2xl flex flex-col h-full px-4">
        <div className="text-center py-5 shrink-0">
          <img
            src="https://media.licdn.com/dms/image/v2/D5603AQHzYBl_f1OgCA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1700244669140?e=1775692800&v=beta&t=Nvuk-j3dzketh0Po9oVoZXouUVA8dfph4Y7oI4g0WVs"
            alt="Sid"
            className="w-16 h-16 rounded-full mx-auto mb-2 object-cover"
          />
          <h1 className="text-2xl font-bold tracking-tight text-amber-400">
            SidBot
          </h1>
          <p className="text-stone-400 text-xs mt-1">
            Ancient wisdom for the modern seeker
          </p>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pb-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "bot" && (
                <img
                  src="https://media.licdn.com/dms/image/v2/D5603AQHzYBl_f1OgCA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1700244669140?e=1775692800&v=beta&t=Nvuk-j3dzketh0Po9oVoZXouUVA8dfph4Y7oI4g0WVs"
                  alt="Sid"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-amber-600 text-white rounded-br-sm"
                    : "bg-stone-800 text-stone-100 rounded-bl-sm border border-stone-700"
                }`}
              >
                {msg.content || (
                  <span className="animate-pulse text-stone-500">
                    contemplating...
                  </span>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="shrink-0 py-3">
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              disabled={isLoading}
              className="flex-1 min-w-0 bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="shrink-0 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              Ask
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
