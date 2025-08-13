import React, { useState, useRef, useEffect,  } from "react";
import {io} from "socket.io-client";
import { gsap } from "gsap";
import "./App.css";

export default function App() {



  const [messages, setMessages] = useState([
    { id: 1, sender: "bot", text: "Hello! Welcome to the Chat 🌈" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);


 const socketRef = useRef(null);

  // Scroll to bottom on messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Animate last message on arrival
  useEffect(() => {
    gsap.fromTo(
      ".message:last-child",
      { opacity: 0, y: 30, scale: 0.8 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }
    );
  }, [messages]);

 const sendMessage = () => {
  if (!input.trim()) return;

  const userMessage = { id: Date.now(), sender: "user", text: input };

  // Update UI immediately
  setMessages((prev) => [...prev, userMessage]);
  setInput("");
  setIsTyping(true);

  // Send message to backend
  socketRef.current.emit("ai-message", input);
};




  // Simple bot reply generator
 

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

 // backend integration


useEffect(() => {
  // Connect to backend
  socketRef.current = io("http://localhost:3000");

  // Listen for AI responses
  socketRef.current.on("ai-response", (response) => {
    setIsTyping(false);
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "bot", text: response },
    ]);
  });

  // Cleanup
  return () => {
    socketRef.current.disconnect();
  };
}, []);










  return (
    <div className="chat-app">
      <div className="background-gradient" />

      <div className="chat-container">
        <header className="chat-header">
          <div className="header-title">💬 Chat Bot</div>
        </header>

        <main className="chat-body">
          {messages.map(({ id, sender, text }) => (
            <div key={id} className={`message ${sender}`}>
              <p>{text}</p>
              <span className="timestamp">{new Date(id).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
          ))}

          {isTyping && (
            <div className="typing-indicator">
              <span />
              <span />
              <span />
            </div>
          )}

          <div ref={messagesEndRef} />
        </main>

        <footer className="chat-footer">
          <textarea
            rows={1}
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button onClick={sendMessage} aria-label="Send Message">
            ➤
          </button>
        </footer>
      </div>
    </div>
  );
}
