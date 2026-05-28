import { useState, useEffect, useRef } from 'react'
import './index.css'

const BACKEND_URL = 'https://chat-app-tz7n.onrender.com'

function App() {
  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState('')
  const [username, setUsername] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const bottomRef = useRef(null)

  // Fetch messages from backend every 2 seconds
  useEffect(() => {
    if (!isLoggedIn) return

    const interval = setInterval(() => {
      fetchMessages()
    }, 2000)

    fetchMessages() // fetch immediately on login

    return () => clearInterval(interval) // cleanup when component unmounts
  }, [isLoggedIn])

  // Auto-scroll to bottom whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchMessages() {
    try {
      const res = await fetch(`${BACKEND_URL}/messages`)
      const data = await res.json()
      setMessages(data)
    } catch (err) {
      console.error('Failed to fetch messages:', err)
    }
  }

  async function sendMessage() {
    if (!inputText.trim()) return // don't send empty messages

    try {
      await fetch(`${BACKEND_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, text: inputText }),
      })
      setInputText('') // clear input after sending
      fetchMessages()  // immediately refresh messages
    } catch (err) {
      console.error('Failed to send message:', err)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') sendMessage()
  }

  function handleLogin() {
    if (username.trim()) setIsLoggedIn(true)
  }

  // --- LOGIN SCREEN ---
  if (!isLoggedIn) {
    return (
      <div style={styles.loginBox}>
        <h2 style={styles.loginTitle}>Welcome to Chat</h2>
        <p style={styles.loginSub}>Enter a username to get started</p>
        <input
          style={styles.loginInput}
          type="text"
          placeholder="Your name..."
          value={username}
          onChange={e => setUsername(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
        />
        <button style={styles.loginBtn} onClick={handleLogin}>
          Join Chat
        </button>
      </div>
    )
  }

  // --- CHAT SCREEN ---
  return (
    <div style={styles.chatContainer}>

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.avatar}>{username[0].toUpperCase()}</div>
        <div>
          <div style={styles.headerTitle}>General Chat</div>
          <div style={styles.headerSub}>Welcome, {username}</div>
        </div>
      </div>

      {/* Messages list */}
      <div style={styles.messageList}>
        {messages.length === 0 && (
          <p style={styles.emptyText}>No messages yet. Say hello!</p>
        )}
        {messages.map(msg => {
          const isMe = msg.username === username
          return (
            <div
              key={msg.id}
              style={{
                ...styles.messageRow,
                justifyContent: isMe ? 'flex-end' : 'flex-start',
              }}
            >
              <div style={styles.messageGroup}>
                {!isMe && (
                  <div style={styles.senderName}>{msg.username}</div>
                )}
                <div
                  style={{
                    ...styles.bubble,
                    backgroundColor: isMe ? '#534AB7' : '#ffffff',
                    color: isMe ? '#ffffff' : '#1a1a1a',
                    borderBottomRightRadius: isMe ? 4 : 16,
                    borderBottomLeftRadius: isMe ? 16 : 4,
                  }}
                >
                  {msg.text}
                </div>
                <div style={styles.timestamp}>
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={styles.inputBar}>
        <input
          style={styles.textInput}
          type="text"
          placeholder="Type a message..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button style={styles.sendBtn} onClick={sendMessage}>
          ↑
        </button>
      </div>

    </div>
  )
}

// --- STYLES ---
const styles = {
  loginBox: {
    background: '#fff',
    borderRadius: 16,
    padding: '40px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    width: 320,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  loginTitle: { fontSize: 22, fontWeight: 500 },
  loginSub: { fontSize: 14, color: '#888' },
  loginInput: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 14,
    outline: 'none',
  },
  loginBtn: {
    width: '100%',
    padding: '10px 0',
    borderRadius: 8,
    border: 'none',
    background: '#534AB7',
    color: '#fff',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
  },
  chatContainer: {
    width: 420,
    height: '90vh',
    maxHeight: 700,
    background: '#f0f2f5',
    borderRadius: 16,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1)',
  },
  header: {
    background: '#fff',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    borderBottom: '1px solid #eee',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: '#CECBF6',
    color: '#3C3489',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 500,
    fontSize: 14,
  },
  headerTitle: { fontSize: 14, fontWeight: 500 },
  headerSub: { fontSize: 12, color: '#888' },
  messageList: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  emptyText: { textAlign: 'center', color: '#aaa', fontSize: 14, marginTop: 40 },
  messageRow: { display: 'flex' },
  messageGroup: { display: 'flex', flexDirection: 'column', maxWidth: '75%' },
  senderName: { fontSize: 11, color: '#888', marginBottom: 3, marginLeft: 4 },
  bubble: {
    padding: '8px 12px',
    borderRadius: 16,
    fontSize: 14,
    lineHeight: 1.5,
    wordBreak: 'break-word',
  },
  timestamp: { fontSize: 10, color: '#aaa', marginTop: 3, marginLeft: 4 },
  inputBar: {
    background: '#fff',
    padding: '10px 12px',
    display: 'flex',
    gap: 8,
    alignItems: 'center',
    borderTop: '1px solid #eee',
  },
  textInput: {
    flex: 1,
    padding: '8px 14px',
    borderRadius: 20,
    border: '1px solid #ddd',
    fontSize: 14,
    background: '#f0f2f5',
    outline: 'none',
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: '#534AB7',
    color: '#fff',
    border: 'none',
    fontSize: 16,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
}

export default App