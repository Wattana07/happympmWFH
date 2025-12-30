/**
 * Chat System Component
 * ระบบแชทแบบ Realtime - เชื่อมต่อกับหลังบ้านผ่าน Supabase
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "../../lib/supabase";
import "./chatSystem.css";

const ChatSystem = ({ language = "th", t }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState("form"); // form, category, chat
  const [userInfo, setUserInfo] = useState({
    name: "",
    phone: "",
    email: "",
  });
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const channelRef = useRef(null);

  const chat = t?.chat || {};

  const categories = [
    {
      id: "business",
      icon: "💼",
      title: chat.categories?.business?.title || "Join Business",
      desc: chat.categories?.business?.desc || "Partnership inquiries",
    },
    {
      id: "support",
      icon: "🛠",
      title: chat.categories?.support?.title || "Support",
      desc: chat.categories?.support?.desc || "Technical help",
    },
    {
      id: "product",
      icon: "📦",
      title: chat.categories?.product?.title || "Products",
      desc: chat.categories?.product?.desc || "Product questions",
    },
    {
      id: "other",
      icon: "💬",
      title: chat.categories?.other?.title || "Other",
      desc: chat.categories?.other?.desc || "General questions",
    },
  ];

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load existing session
  useEffect(() => {
    const savedSession = localStorage.getItem("chatSessionId");
    const savedUserInfo = localStorage.getItem("chatUserInfo");
    
    if (savedSession && savedUserInfo) {
      setSessionId(savedSession);
      setUserInfo(JSON.parse(savedUserInfo));
      loadMessages(savedSession);
      setStep("chat");
    }
  }, []);

  // Setup Realtime subscription when sessionId changes
  useEffect(() => {
    if (!sessionId) return;

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat-${sessionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `session_id=eq.${sessionId}`
      }, (payload) => {
        console.log('New message received:', payload);
        const newMsg = payload.new;
        
        // Only add if it's from admin (we already added our own messages)
        if (newMsg.sender_type === 'admin') {
          setMessages(prev => {
            // Check if message already exists
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, {
              id: newMsg.id,
              type: newMsg.sender_type === 'admin' ? 'admin' : 'user',
              text: newMsg.message,
              senderName: newMsg.sender_name,
              timestamp: new Date(newMsg.created_at),
            }];
          });
        }
      })
      .subscribe((status) => {
        console.log('Realtime status:', status);
        setIsConnected(status === 'SUBSCRIBED');
      });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [sessionId]);

  // Load messages from Supabase
  const loadMessages = async (sid) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sid)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error loading messages:', error);
        return;
      }

      if (data && data.length > 0) {
        setMessages(data.map(msg => ({
          id: msg.id,
          type: msg.sender_type === 'admin' ? 'admin' : 'user',
          text: msg.message,
          senderName: msg.sender_name,
          timestamp: new Date(msg.created_at),
        })));
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!userInfo.name || !userInfo.phone || !userInfo.email) {
      alert(chat.fillAllFields || "Please fill in all fields");
      return;
    }
    setStep("category");
  };

  const handleCategorySubmit = async (category) => {
    setIsLoading(true);
    
    try {
      // Create new session ID
      const newSessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Create session in Supabase
      const { error: sessionError } = await supabase
        .from('chat_sessions')
        .insert([{
          session_id: newSessionId,
          visitor_name: userInfo.name,
          visitor_email: userInfo.email,
          visitor_phone: userInfo.phone,
          category: category.id,
          status: 'active',
        }]);

      if (sessionError) {
        console.error('Error creating session:', sessionError);
        alert('Unable to start chat. Please try again.');
        setIsLoading(false);
        return; // Stop if session creation failed
      }

      // Add welcome message
      const welcomeText = (chat.welcomeMsg || "Hello {name}! 👋\n\nTopic: {category}\n\nOur team will respond shortly.")
        .replace("{name}", userInfo.name)
        .replace("{category}", category.title);

      // Insert welcome message to Supabase
      const { data: welcomeMsg, error: msgError } = await supabase
        .from('chat_messages')
        .insert([{
          session_id: newSessionId,
          sender_type: 'admin',
          sender_name: 'ระบบ',
          message: welcomeText,
        }])
        .select()
        .single();

      if (msgError) {
        console.error('Error creating welcome message:', msgError);
      }

      // Save to localStorage only after successful DB insert
      setSessionId(newSessionId);
      localStorage.setItem("chatSessionId", newSessionId);
      localStorage.setItem("chatUserInfo", JSON.stringify(userInfo));
      localStorage.setItem("chatCategory", JSON.stringify(category));

      setMessages([{
        id: welcomeMsg?.id || 1,
        type: "admin",
        text: welcomeText,
        senderName: 'ระบบ',
        timestamp: new Date(),
      }]);

      setStep("chat");
    } catch (error) {
      console.error("Error creating session:", error);
      alert(chat.error || "เกิดข้อผิดพลาด");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const messageText = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);

    // Add message to UI immediately
    const tempId = Date.now();
    const newMessage = {
      id: tempId,
      type: "user",
      text: messageText,
      senderName: userInfo.name,
      timestamp: new Date(),
      status: "sending",
    };
    setMessages(prev => [...prev, newMessage]);

    try {
      // Insert message to Supabase
      const { data, error } = await supabase
        .from('chat_messages')
        .insert([{
          session_id: sessionId,
          sender_type: 'visitor',
          sender_name: userInfo.name,
          message: messageText,
        }])
        .select()
        .single();

      if (error) {
        console.error('Error sending message:', error);
        // Update status to failed
        setMessages(prev => prev.map(m => 
          m.id === tempId ? { ...m, status: 'failed' } : m
        ));
      } else {
        // Update with real ID and sent status
        setMessages(prev => prev.map(m => 
          m.id === tempId ? { ...m, id: data.id, status: 'sent' } : m
        ));
      }
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => prev.map(m => 
        m.id === tempId ? { ...m, status: 'failed' } : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleLogout = async () => {
    // Update session status to closed
    if (sessionId) {
      try {
        await supabase
          .from('chat_sessions')
          .update({ status: 'closed' })
          .eq('session_id', sessionId);
      } catch (e) {
        console.error('Error closing session:', e);
      }
    }

    localStorage.removeItem("chatSessionId");
    localStorage.removeItem("chatUserInfo");
    localStorage.removeItem("chatCategory");
    
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }
    
    setStep("form");
    setMessages([]);
    setUserInfo({ name: "", phone: "", email: "" });
    setSessionId(null);
    setIsConnected(false);
  };

  return (
    <div className="chat-system-container">
      {/* Floating Button */}
      {!isOpen && (
        <button
          className="chat-button-float"
          onClick={() => setIsOpen(true)}
          aria-label="Open chat"
        >
          <span className="chat-icon">💬</span>
        </button>
      )}

      {/* Chat Popup */}
      {isOpen && (
        <div className="chat-popup">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-header-content">
              <h3 className="chat-title">
                {chat.title || "Chat Support"}
              </h3>
              <p className="chat-subtitle">
                {isConnected ? (
                  <span className="status-online">● Online</span>
                ) : (
                  <span className="status-connecting">● Connecting...</span>
                )}
              </p>
            </div>
            <button className="chat-close" onClick={handleClose}>
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="chat-body">
            {/* Category Selection */}
            {step === "category" && (
              <div className="chat-categories-container">
                <div className="categories-title">
                  {chat.selectTopic || "Select a topic"}
                </div>
                <div className="categories-grid">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      className="category-button"
                      onClick={() => handleCategorySubmit(cat)}
                      disabled={isLoading}
                    >
                      <div className="category-icon">{cat.icon}</div>
                      <div className="category-title">{cat.title}</div>
                      <div className="category-desc">{cat.desc}</div>
                    </button>
                  ))}
                </div>
                <button
                  className="btn-back"
                  onClick={() => setStep("form")}
                  disabled={isLoading}
                >
                  {chat.back || "← Back"}
                </button>
              </div>
            )}

            {/* Form Step */}
            {step === "form" && (
              <form className="chat-form" onSubmit={handleFormSubmit}>
                <div className="form-title">
                  {chat.fillInfo || "Enter your details"}
                </div>

                <div className="form-group">
                  <label>{chat.name || "Name"}</label>
                  <input
                    type="text"
                    placeholder={chat.namePlaceholder || "Your name"}
                    value={userInfo.name}
                    onChange={(e) =>
                      setUserInfo({ ...userInfo, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{chat.phone || "Phone"}</label>
                  <input
                    type="tel"
                    placeholder={chat.phonePlaceholder || "08x-xxx-xxxx"}
                    value={userInfo.phone}
                    onChange={(e) =>
                      setUserInfo({ ...userInfo, phone: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{chat.email || "Email"}</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={userInfo.email}
                    onChange={(e) =>
                      setUserInfo({ ...userInfo, email: e.target.value })
                    }
                    required
                  />
                </div>

                <button type="submit" className="btn-submit" disabled={isLoading}>
                  {isLoading 
                    ? (t?.common?.loading || "Loading...") 
                    : (chat.startChat || "Start Chat")}
                </button>
              </form>
            )}

            {/* Chat Window */}
            {step === "chat" && (
              <div className="chat-window">
                {/* Messages */}
                <div className="chat-messages">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`message message-${msg.type}`}>
                      {msg.type === 'admin' && msg.senderName && (
                        <div className="message-sender">{msg.senderName}</div>
                      )}
                      <div className="message-content">
                        <p className="message-text">{msg.text}</p>
                        <small className="message-time">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {msg.type === "user" && msg.status && (
                            <span className="message-status">
                              {msg.status === "sending" && " ⏳"}
                              {msg.status === "sent" && " ✓"}
                              {msg.status === "failed" && " ✗"}
                            </span>
                          )}
                        </small>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form className="chat-input-form" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    className="chat-input"
                    placeholder={chat.typeMessage || "Type your message..."}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    className="btn-send"
                    disabled={isLoading || !inputMessage.trim()}
                  >
                    {isLoading ? "⏳" : "➤"}
                  </button>
                </form>

                {/* Logout */}
                <button className="btn-logout" onClick={handleLogout}>
                  {chat.logout || "End Chat"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSystem;
