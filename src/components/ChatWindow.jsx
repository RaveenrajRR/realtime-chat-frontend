import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";

function ChatWindow({
  selectedUser,
  messages,
  currentUser,
  socket,
}) {
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // -----------------------------
  // Auto scroll
  // -----------------------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // -----------------------------
  // Typing listener
  // -----------------------------
  useEffect(() => {
    if (!socket || !selectedUser) return;

    const handleTyping = ({ userId }) => {
      if (userId?.toString() === selectedUser._id?.toString()) {
        setTyping(true);
      }
    };

    const handleStopTyping = ({ userId }) => {
      if (userId?.toString() === selectedUser._id?.toString()) {
        setTyping(false);
      }
    };

    socket.on("user_typing", handleTyping);
    socket.on("user_stop_typing", handleStopTyping);

    return () => {
      socket.off("user_typing", handleTyping);
      socket.off("user_stop_typing", handleStopTyping);
    };
  }, [socket, selectedUser]);

  // -----------------------------
  // Cleanup typing timeout
  // -----------------------------
  useEffect(() => {
    return () => {
      clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  // -----------------------------
  // Input change
  // -----------------------------
  const handleChange = (e) => {
    const value = e.target.value;

    setText(value);

    if (!socket || !selectedUser) return;

    if (!value.trim()) {
      socket.emit("stop_typing", {
        receiverId: selectedUser._id,
      });

      return;
    }

    socket.emit("typing", {
      receiverId: selectedUser._id,
    });

    clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop_typing", {
        receiverId: selectedUser._id,
      });
    }, 800);
  };

  // -----------------------------
  // Send message
  // -----------------------------
  const sendMessage = () => {
    if (!socket) return;
    if (!selectedUser) return;
    if (!text.trim()) return;

    socket.emit("send_message", {
      receiverId: selectedUser._id,
      text: text.trim(),
    });

    setText("");

    clearTimeout(typingTimeoutRef.current);

    socket.emit("stop_typing", {
      receiverId: selectedUser._id,
    });
  };

  // -----------------------------
  // Enter key
  // -----------------------------
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // -----------------------------
  // No selected user
  // -----------------------------
  if (!selectedUser) {
    return (
      <main className="chat-empty">
        <div className="empty-icon">
          💬
        </div>

        <h2>Your Messages</h2>

        <p>
          Select a contact to start chatting.
        </p>
      </main>
    );
  }

  return (
    <main className="chat-window">

      {/* HEADER */}
      <header className="chat-header">

        <div className="avatar">
          {selectedUser.username
            ?.charAt(0)
            .toUpperCase()}
        </div>

        <div>
          <h3>{selectedUser.username}</h3>

          <span className="chat-status">
            {selectedUser.isOnline
              ? "● Online"
              : "Offline"}
          </span>
        </div>

        <div className="chat-actions">
          <button type="button">
            📞
          </button>

          <button type="button">
            ⋮
          </button>
        </div>
      </header>

      {/* MESSAGES */}
      <section className="messages-area">

        {messages.length === 0 && (
          <div className="no-messages">
            <div>👋</div>

            <p>
              Start a conversation with{" "}
              <strong>
                {selectedUser.username}
              </strong>
            </p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message._id}
            message={message}
            currentUserId={currentUser?._id}
          />
        ))}

        {/* TYPING */}
        {typing && (
          <div className="typing-indicator">
            <span />
            <span />
            <span />

            <small>
              {selectedUser.username} is typing...
            </small>
          </div>
        )}

        <div ref={messagesEndRef} />

      </section>

      {/* INPUT */}
      <footer className="message-input-area">

        <button
          type="button"
          className="attach-btn"
        >
          ＋
        </button>

        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          rows={1}
        />

        <button
          type="button"
          className="send-btn"
          onClick={sendMessage}
          disabled={
            !text.trim() || !socket
          }
        >
          ➤
        </button>

      </footer>

    </main>
  );
}

export default ChatWindow;