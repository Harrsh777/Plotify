"use client";
import React, { useState, useEffect, useRef } from "react";
import { FaPaperclip, FaPaperPlane, FaTimes, FaRobot } from "react-icons/fa";

type ChatMessage = { role: "user" | "bot"; text: string; image?: string };

const BOT_IMAGE = "https://cdn-icons-png.flaticon.com/512/4712/4712105.png"; // Bot image
const USER_IMAGE = "https://cdn-icons-png.flaticon.com/512/847/847969.png"; // User image

const WELCOME_MESSAGE: ChatMessage = {
  role: "bot",
  text: "Welcome To PLOTIFY! How can I help you?",
  image: BOT_IMAGE,
};

const SYSTEM_PROMPT =
  "You are an AI assistant specializing in Real estate in India. Answer in 60 words or fewer.";

const MAX_REPLY_WORDS = 50;
const SCROLL_THRESHOLD = 50; // Show the launcher once the page has scrolled a little

// The key is read from the environment instead of being committed to the repository.
// Set NEXT_PUBLIC_GEMINI_API_KEY in .env.local (and in your hosting provider's settings).
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

const AITextAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mount handler and scroll visibility handler
  useEffect(() => {
    setIsMounted(true);

    const handleScroll = () => setIsVisible(window.scrollY > SCROLL_THRESHOLD);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the chat with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Keep the newest message in view
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping, isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const addBotMessage = (text: string) =>
    setMessages((prev) => [...prev, { role: "bot", text, image: BOT_IMAGE }]);

  const handleSend = async () => {
    const question = input.trim();
    if (!question || isTyping) return;

    setMessages((prev) => [...prev, { role: "user", text: question, image: USER_IMAGE }]);
    setInput("");

    if (!API_KEY) {
      addBotMessage("The assistant isn't configured yet. Please add NEXT_PUBLIC_GEMINI_API_KEY and try again.");
      return;
    }

    setIsTyping(true);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: `${SYSTEM_PROMPT}\n\nUser's Question: ${question}` }],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      const rawReply: string =
        data?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I didn't understand that.";

      // Trim long answers to keep the chat bubble compact
      const words = rawReply.split(" ");
      const botReply =
        words.length > MAX_REPLY_WORDS ? `${words.slice(0, MAX_REPLY_WORDS).join(" ")}...` : rawReply;

      addBotMessage(botReply);
    } catch (error) {
      console.error("API Error:", error);
      addBotMessage("Oops! Something went wrong. Try again later.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      // Each upload is added to the conversation once (it used to be listed twice)
      const uploads: ChatMessage[] = Array.from(files).map((file) => ({
        role: "user",
        text: `Uploaded an image: ${file.name}`,
        image: USER_IMAGE,
      }));
      setMessages((prev) => [...prev, ...uploads]);
    }
    // Allow choosing the same file again later
    event.target.value = "";
  };

  const handleAttachButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Don't render until mounted to prevent hydration mismatch
  if (!isMounted) {
    return null;
  }

  return (
    <div className={`fixed bottom-8 right-8 z-50 transition-all duration-300 ease-in-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
      {/* Floating Button */}
      <button
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label="Open AI assistant"
        className={`bg-gradient-to-r from-black to-blue-800 text-white rounded-full p-4 shadow-xl hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 flex items-center justify-center transition-all duration-300 ${isOpen ? 'scale-0' : 'scale-100'}`}
        style={{
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
        }}
      >
        <FaRobot size={24} aria-hidden="true" />
      </button>

      {/* Chat Container */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="PLOTIFY Assistant"
          className="w-[calc(100vw-4rem)] sm:w-96 h-[500px] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border border-gray-200"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4">
            <div className="flex items-center space-x-3">
              <img src={BOT_IMAGE} alt="" className="w-8 h-8 rounded-full" />
              <span className="text-lg font-semibold">PLOTIFY Assistant</span>
            </div>
            <button
              onClick={handleToggle}
              className="p-1 rounded-full hover:bg-blue-700 transition-colors"
              aria-label="Close chat"
            >
              <FaTimes className="text-white" />
            </button>
          </div>

          {/* Chat Body: announced politely so screen readers hear new replies */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
            role="log"
            aria-live="polite"
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role !== "user" && (
                  <img
                    src={msg.image || BOT_IMAGE}
                    alt="Assistant"
                    className="w-8 h-8 rounded-full flex-shrink-0"
                  />
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[80%] ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.role === "user" && (
                  <img
                    src={msg.image || USER_IMAGE}
                    alt="You"
                    className="w-8 h-8 rounded-full flex-shrink-0"
                  />
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse"></div>
                <div className="text-gray-500 italic">Assistant is typing...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-200">
            <div className="flex items-center space-x-2">
              <button
                onClick={handleAttachButtonClick}
                className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Attach file"
              >
                <FaPaperclip />
              </button>
              <input
                type="file"
                multiple
                ref={fileInputRef}
                onChange={handleImageUpload}
                className="hidden"
              />
              <input
                type="text"
                className="flex-1 p-3 rounded-full bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                placeholder="Ask me anything about real estate..."
                aria-label="Type your question"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSend()}
                autoFocus
              />
              <button
                onClick={handleSend}
                disabled={isTyping || !input.trim()}
                className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message"
              >
                <FaPaperPlane />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AITextAssistant;
