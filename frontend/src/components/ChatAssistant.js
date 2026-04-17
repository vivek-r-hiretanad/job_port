// ============================================================
// FILE: frontend/src/components/ChatAssistant.js
// FULL REPLACEMENT — better welcome message + example questions
// ============================================================

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

function ChatAssistant({ apiBase }) {

  // ── State ───────────────────────────────────────────────────
  const [isOpen, setIsOpen]     = useState(false);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);

  // Initial welcome message — shows when chat first opens
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! 👋 I am JobBot, your personal job assistant at JobPortal!

Here is what I can do for you:
- 🔍 Find jobs that match your skills
- 💡 Tell you what skills a role needs
- 📝 Guide you on how to apply
- 💬 Answer any career questions

Just say hello or tell me your skills to get started!`
    }
  ]);

  // ── Example questions — shown as quick-click buttons ────────
  const exampleQuestions = [
    '👋 Hello!',
    '🆘 Help me find a job',
    '⚛️ Jobs for React developer',
    '🐍 Jobs for Python developer',
    '💰 Which job has highest salary?',
    '📝 How to apply for a job?',
    '🛠️ What skills do I need for DevOps?',
  ];

  // ── Auto scroll to bottom when new message arrives ──────────
  const messagesEndRef = useRef(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Send a message to the backend ───────────────────────────
  const sendMessage = async (messageText = input) => {
    const trimmed = messageText.trim();
    if (!trimmed || loading) return;

    setInput('');

    // Show user's message immediately in the chat
    setMessages(prev => [...prev, { role: 'user', content: trimmed }]);
    setLoading(true);

    // Show animated typing indicator while waiting for AI
    setMessages(prev => [...prev, { role: 'assistant', content: '...', isTyping: true }]);

    try {
      // POST to backend with message + full history
      const response = await axios.post(`${apiBase}/ai/chat`, {
        message: trimmed,
        conversationHistory: conversationHistory
      });

      if (response.data.success) {
        // Update conversation history for next request
        setConversationHistory(response.data.updatedHistory);

        // Replace typing indicator with real response
        setMessages(prev => [
          ...prev.filter(m => !m.isTyping),
          { role: 'assistant', content: response.data.reply }
        ]);
      }

    } catch (err) {
      // Remove typing indicator and show friendly error
      setMessages(prev => [
        ...prev.filter(m => !m.isTyping),
        {
          role: 'assistant',
          content: err.response?.status === 503
            ? '⚠️ AI service is not running. Please make sure Ollama is started on your computer.'
            : '😕 Something went wrong. Please try again in a moment.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ── Clear chat and reset to welcome message ──────────────────
  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: 'Chat cleared! 🧹 How can I help you today? Tell me your skills and I will find matching jobs for you!'
    }]);
    setConversationHistory([]); // Also reset AI memory
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── JSX ──────────────────────────────────────────────────────
  return (
    <>
      {/* ── Floating Button ─────────────────────────────── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          ...styles.floatBtn,
          background: isOpen ? '#ef4444' : '#4f46e5'
        }}
        title={isOpen ? 'Close Chat' : 'Open JobBot Assistant'}
      >
        {/* Show X when open, robot when closed */}
        <span style={{ fontSize: '22px' }}>{isOpen ? '✕' : '🤖'}</span>
        {/* Unread dot — shows when chat is closed and there are messages */}
        {!isOpen && messages.length > 1 && (
          <span style={styles.unreadDot} />
        )}
      </button>

      {/* ── Chat Window ─────────────────────────────────── */}
      {isOpen && (
        <div style={styles.chatWindow}>

          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <div style={styles.botAvatar}>🤖</div>
              <div>
                <div style={styles.botName}>JobBot</div>
                <div style={styles.botStatus}>
                  <span style={styles.onlineDot} />
                  Online · Powered by Llama 3.2
                </div>
              </div>
            </div>
            <button onClick={clearChat} style={styles.clearBtn} title="Clear chat">
              🗑️
            </button>
          </div>

          {/* Quick question buttons — shown always for easy access */}
          <div style={styles.quickBtns}>
            <p style={styles.quickLabel}>Quick questions:</p>
            <div style={styles.quickRow}>
              {exampleQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  style={styles.quickBtn}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Area */}
          <div style={styles.messagesArea}>
            {messages.map((msg, index) => (
              <div key={index} style={styles.messageRow(msg.role)}>

                {/* Bot avatar — only shown next to bot messages */}
                {msg.role === 'assistant' && (
                  <div style={styles.smallAvatar}>🤖</div>
                )}

                {/* Message bubble */}
                <div style={styles.bubble(msg.role, msg.isTyping)}>
                  {msg.isTyping ? (
                    // Animated typing dots
                    <div style={styles.typingDots}>
                      <span style={styles.dot(0)} />
                      <span style={styles.dot(1)} />
                      <span style={styles.dot(2)} />
                    </div>
                  ) : (
                    // Render message text with line breaks preserved
                    msg.content.split('\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < msg.content.split('\n').length - 1 && <br />}
                      </span>
                    ))
                  )}
                </div>

              </div>
            ))}
            {/* Scroll anchor — always scroll to this invisible element */}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={styles.inputArea}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message... (Enter to send)"
              style={styles.input}
              disabled={loading}
              autoFocus
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                ...styles.sendBtn,
                opacity: (loading || !input.trim()) ? 0.4 : 1
              }}
            >
              ➤
            </button>
          </div>

        </div>
      )}

      {/* CSS animations for typing dots */}
      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30%            { transform: translateY(-6px); }
        }
      `}</style>
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────
const styles = {
  floatBtn: {
    position:     'fixed',
    bottom:       '24px',
    right:        '24px',
    width:        '60px',
    height:       '60px',
    borderRadius: '50%',
    border:       'none',
    cursor:       'pointer',
    display:      'flex',
    alignItems:   'center',
    justifyContent: 'center',
    zIndex:       1000,
    boxShadow:    '0 4px 20px rgba(79,70,229,0.4)',
    transition:   'all 0.2s',
  },
  unreadDot: {
    position:     'absolute',
    top:          '6px',
    right:        '6px',
    width:        '12px',
    height:       '12px',
    background:   '#ef4444',
    borderRadius: '50%',
    border:       '2px solid white',
  },
  chatWindow: {
    position:     'fixed',
    bottom:       '96px',
    right:        '24px',
    width:        '370px',
    height:       '560px',
    background:   'white',
    borderRadius: '20px',
    boxShadow:    '0 8px 40px rgba(0,0,0,0.18)',
    border:       '1px solid #e5e7eb',
    display:      'flex',
    flexDirection: 'column',
    zIndex:       999,
    overflow:     'hidden',
  },
  header: {
    background:     '#4f46e5',
    padding:        '14px 16px',
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    flexShrink:     0,
  },
  headerLeft: {
    display:    'flex',
    alignItems: 'center',
    gap:        '10px',
  },
  botAvatar: {
    width:          '38px',
    height:         '38px',
    background:     'rgba(255,255,255,0.2)',
    borderRadius:   '50%',
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    fontSize:       '20px',
  },
  botName: {
    color:      'white',
    fontWeight: '700',
    fontSize:   '15px',
  },
  botStatus: {
    color:      'rgba(255,255,255,0.8)',
    fontSize:   '11px',
    display:    'flex',
    alignItems: 'center',
    gap:        '4px',
    marginTop:  '2px',
  },
  onlineDot: {
    width:        '6px',
    height:       '6px',
    background:   '#4ade80',
    borderRadius: '50%',
    display:      'inline-block',
  },
  clearBtn: {
    background:   'rgba(255,255,255,0.15)',
    border:       'none',
    color:        'white',
    borderRadius: '8px',
    padding:      '6px 10px',
    cursor:       'pointer',
    fontSize:     '14px',
  },
  quickBtns: {
    padding:       '10px 12px 6px',
    borderBottom:  '1px solid #f3f4f6',
    flexShrink:    0,
  },
  quickLabel: {
    fontSize:     '11px',
    color:        '#9ca3af',
    marginBottom: '6px',
  },
  quickRow: {
    display:   'flex',
    flexWrap:  'wrap',
    gap:       '5px',
  },
  quickBtn: {
    background:   '#f0f0ff',
    border:       '1px solid #e0e0ff',
    borderRadius: '20px',
    padding:      '4px 10px',
    fontSize:     '11px',
    color:        '#4f46e5',
    cursor:       'pointer',
    fontWeight:   '500',
    transition:   'all 0.15s',
  },
  messagesArea: {
    flex:          1,
    overflowY:     'auto',
    padding:       '14px 12px',
    display:       'flex',
    flexDirection: 'column',
    gap:           '10px',
  },
  messageRow: (role) => ({
    display:    'flex',
    alignItems: 'flex-end',
    gap:        '8px',
    justifyContent: role === 'user' ? 'flex-end' : 'flex-start',
  }),
  smallAvatar: {
    width:          '28px',
    height:         '28px',
    background:     '#ede9fe',
    borderRadius:   '50%',
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    fontSize:       '14px',
    flexShrink:     0,
  },
  bubble: (role, isTyping) => ({
    maxWidth:            '78%',
    padding:             '10px 14px',
    borderRadius:        role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
    background:          role === 'user' ? '#4f46e5' : '#f3f4f6',
    color:               role === 'user' ? 'white' : '#1f2937',
    fontSize:            '13px',
    lineHeight:          '1.6',
    wordBreak:           'break-word',
    minWidth:            isTyping ? '60px' : 'auto',
  }),
  typingDots: {
    display:    'flex',
    gap:        '4px',
    alignItems: 'center',
    padding:    '2px 0',
  },
  dot: (delay) => ({
    width:           '7px',
    height:          '7px',
    background:      '#9ca3af',
    borderRadius:    '50%',
    display:         'inline-block',
    animation:       `bounce 1.2s ease infinite`,
    animationDelay:  `${delay * 0.2}s`,
  }),
  inputArea: {
    padding:       '10px 12px',
    borderTop:     '1px solid #f3f4f6',
    display:       'flex',
    gap:           '8px',
    flexShrink:    0,
    background:    'white',
  },
  input: {
    flex:         1,
    padding:      '10px 14px',
    border:       '1.5px solid #e5e7eb',
    borderRadius: '12px',
    fontSize:     '13px',
    outline:      'none',
    background:   '#fafafa',
  },
  sendBtn: {
    background:   '#4f46e5',
    color:        'white',
    border:       'none',
    borderRadius: '12px',
    padding:      '10px 16px',
    cursor:       'pointer',
    fontSize:     '16px',
    transition:   'opacity 0.15s',
  },
};

export default ChatAssistant;