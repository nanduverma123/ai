import React, { useState, useEffect, useRef } from "react";
import { FiSend, FiUser, FiMessageSquare } from "react-icons/fi";

function ChatBox() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am Gemini AI, how can I help you?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage = { 
      sender: "user", 
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
      });

      const data = await res.json();
      setMessages(prev => [
        ...prev, 
        { 
          sender: "bot", 
          text: data.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [
        ...prev,
        { 
          sender: "bot", 
          text: "माफ़ कीजिए, सर्वर से कनेक्ट नहीं हो पा रहा। कृपया बाद में पुनः प्रयास करें।",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh',
      backgroundColor: '#f3f4f6'
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: '#2563eb',
        color: 'white',
        padding: '1rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center'
        }}>
          <FiMessageSquare style={{ fontSize: '1.5rem', marginRight: '0.5rem' }} />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 600 }}>AI Bot</h1>
        </div>
      </header>

      {/* Chat Area */}
      <main style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1rem',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((msg, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
                width: '100%'
              }}
            >
              <div
                style={{
                  maxWidth: '85%',
                  borderRadius: '1rem',
                  padding: '0.75rem 1rem',
                  backgroundColor: msg.sender === "user" ? '#2563eb' : 'white',
                  color: msg.sender === "user" ? 'white' : 'black',
                  border: msg.sender === "user" ? 'none' : '1px solid #e5e7eb',
                  borderBottomRightRadius: msg.sender === "user" ? '0.25rem' : '1rem',
                  borderBottomLeftRadius: msg.sender === "user" ? '1rem' : '0.25rem',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  marginBottom: '0.25rem',
                  fontSize: '0.875rem',
                  opacity: 0.9
                }}>
                  {msg.sender === "user" ? (
                    <FiUser style={{ marginRight: '0.5rem' }} />
                  ) : (
                    <FiMessageSquare style={{ marginRight: '0.5rem' }} />
                  )}
                  <span style={{ fontWeight: 500 }}>
                    {msg.sender === "user" ? "you" : "Bot"}
                  </span>
                </div>
                <p style={{ 
                  margin: 0, 
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {msg.text}
                </p>
                <div style={{ 
                  fontSize: '0.75rem', 
                  opacity: 0.7, 
                  marginTop: '0.25rem',
                  textAlign: 'right'
                }}>
                  {msg.time}
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'white',
              borderRadius: '9999px',
              width: 'fit-content',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                height: '0.5rem',
                width: '0.5rem',
                backgroundColor: '#2563eb',
                borderRadius: '50%',
                animation: 'bounce 1.5s infinite'
              }}></div>
              <div style={{
                height: '0.5rem',
                width: '0.5rem',
                backgroundColor: '#2563eb',
                borderRadius: '50%',
                animation: 'bounce 1.5s infinite 0.2s'
              }}></div>
              <div style={{
                height: '0.5rem',
                width: '0.5rem',
                backgroundColor: '#2563eb',
                borderRadius: '50%',
                animation: 'bounce 1.5s infinite 0.4s'
              }}></div>
              <span style={{ 
                fontSize: '0.875rem',
                color: '#4b5563',
                marginLeft: '0.25rem'
              }}>
                Typing...
              </span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer style={{
        borderTop: '1px solid #e5e7eb',
        backgroundColor: 'white',
        padding: '1rem',
        position: 'sticky',
        bottom: 0
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          width: '100%'
        }}>
          <div style={{ 
            display: 'flex',
            alignItems: 'flex-end',
            gap: '0.5rem'
          }}>
            <div style={{ 
              flex: 1,
              position: 'relative'
            }}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message here..."
                rows={1}
                style={{
                  width: '100%',
                  border: '1px solid #d1d5db',
                  borderRadius: '1rem',
                  padding: '0.75rem 3rem 0.75rem 1rem',
                  fontSize: '1rem',
                  resize: 'none',
                  minHeight: '3rem',
                  maxHeight: '8rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                style={{
                  position: 'absolute',
                  right: '0.5rem',
                  bottom: '0.5rem',
                  background: 'none',
                  border: 'none',
                  color: input.trim() ? '#2563eb' : '#9ca3af',
                  cursor: input.trim() ? 'pointer' : 'not-allowed',
                  padding: '0.5rem',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <FiSend style={{ fontSize: '1.25rem' }} />
              </button>
            </div>
          </div>
          <p style={{ 
            fontSize: '0.75rem',
            color: '#6b7280',
            textAlign: 'center',
            marginTop: '0.5rem'
          }}>
            Press Enter to send • Shift+Enter for new line
          </p>
        </div>
      </footer>

      {/* Add animation keyframes */}
      <style>
        {`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-4px); }
          }
        `}
      </style>
    </div>
  );
}

export default ChatBox;