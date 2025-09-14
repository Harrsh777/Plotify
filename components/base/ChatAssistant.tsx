"use client";
import React, { useState, useEffect, useRef } from "react";
import { FaPaperclip, FaPaperPlane, FaTimes, FaRobot } from "react-icons/fa";

const AITextAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: string; text: string; image?: string }[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // API Key
  const apiKey = "AIzaSyD8GS4mSI8Ua2t3jJxa91Tnt52nb9H4myQ";

  const botImage = "https://cdn-icons-png.flaticon.com/512/4712/4712105.png"; // Bot image
  const userImage = "https://cdn-icons-png.flaticon.com/512/847/847969.png"; // User image

  // Mount handler and scroll visibility handler
  useEffect(() => {
    setIsMounted(true);
    
    const handleScroll = () => {
      const scrollThreshold = 50; // 5cm equivalent in pixels (approx)
      const scrolled = window.scrollY > scrollThreshold;
      
      if (scrolled !== isVisible) {
        setIsVisible(scrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isVisible]);

  useEffect(() => {
    if (isOpen) {
      setMessages([
        { role: "bot", text: "Welcome To PLOTIFY! How can I help you?", image: botImage },
      ]);
    }
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", text: input, image: userImage };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `  text: 'You are an AI assistant specializing in Real estate in India answer in 60 words'


                    User's Question: ${input}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      let botReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I didn't understand that.";
      botReply = botReply.split(" ").slice(0, 50).join(" ") + (botReply.split(" ").length > 50 ? "..." : "");

      setMessages(prev => [...prev, { role: "bot", text: botReply, image: botImage }]);
    } catch (error) {
      console.error("API Error:", error);
      setMessages(prev => [...prev, { role: "bot", text: "Oops! Something went wrong. Try again later.", image: botImage }]);
    }

    setIsTyping(false);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newImages = Array.from(files);
      setImages(prev => [...prev, ...newImages]);

      newImages.forEach(image => {
        setMessages(prev => [...prev, { role: "user", text: `Uploaded an image: ${image.name}`, image: userImage }]);
      });
    }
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
        className={`bg-gradient-to-r from-black to-blue-800 text-white rounded-full p-4 shadow-xl hover:shadow-2xl focus:outline-none flex items-center justify-center transition-all duration-300 ${isOpen ? 'scale-0' : 'scale-100'}`}
        style={{
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
        }}
      >
        <FaRobot size={24} />
        <span className="sr-only">AI Assistant</span>
      </button>

      {/* Chat Container */}
      {isOpen && (
        <div className="w-96 h-[500px] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4">
            <div className="flex items-center space-x-3">
              <img src={botImage} alt="AI Assistant" className="w-8 h-8 rounded-full" />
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

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role !== "user" && (
                  <img
                    src={msg.image || botImage}
                    alt={`${msg.role} avatar`}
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
                    src={msg.image || userImage}
                    alt={`${msg.role} avatar`}
                    className="w-8 h-8 rounded-full flex-shrink-0"
                  />
                )}
              </div>
            ))}

            {images.map((image, index) => (
              <div key={index} className="flex justify-end">
                <div className="bg-blue-100 text-blue-800 p-3 rounded-2xl rounded-br-none max-w-[80%]">
                  <span>Uploaded Image: {image.name}</span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse"></div>
                <div className="text-gray-500 italic">Assistant is typing...</div>
              </div>
            )}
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
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSend()}
              />
              <button 
                onClick={handleSend} 
                className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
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