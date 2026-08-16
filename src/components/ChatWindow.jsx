import { useEffect, useRef, useState } from "react";

import MessageBubble from "./MessageBubble";

function ChatWindow({
  selectedUser,
  messages,
  currentUser,
  socket,
  onBack,
}) {
  const [text, setText] =
    useState("");

  const [typing, setTyping] =
    useState(false);

  const messagesEndRef =
    useRef(null);

  const typingTimeoutRef =
    useRef(null);

  // -----------------------------
  // Auto scroll
  // -----------------------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView(
      {
        behavior: "smooth",
      }
    );
  }, [messages]);

  // -----------------------------
  // Typing listener
  // -----------------------------
  useEffect(() => {
    if (!socket || !selectedUser) {
      return;
    }

    const handleTyping = ({
      userId,
    }) => {
      if (
        userId?.toString() ===
        selectedUser._id?.toString()
      ) {
        setTyping(true);
      }
    };

    const handleStopTyping = ({
      userId,
    }) => {
      if (
        userId?.toString() ===
        selectedUser._id?.toString()
      ) {
        setTyping(false);
      }
    };

    socket.on(
      "user_typing",
      handleTyping
    );

    socket.on(
      "user_stop_typing",
      handleStopTyping
    );

    return () => {
      socket.off(
        "user_typing",
        handleTyping
      );

      socket.off(
        "user_stop_typing",
        handleStopTyping
      );
    };
  }, [socket, selectedUser]);

  // -----------------------------
  // Cleanup typing timeout
  // -----------------------------
  useEffect(() => {
    return () => {
      clearTimeout(
        typingTimeoutRef.current
      );
    };
  }, []);

  // -----------------------------
  // Input change
  // -----------------------------
  const handleChange = (e) => {
    const value =
      e.target.value;

    setText(value);

    if (!socket || !selectedUser) {
      return;
    }

    // Empty message
    if (!value.trim()) {
      socket.emit(
        "stop_typing",
        {
          receiverId:
            selectedUser._id,
        }
      );

      return;
    }

    // Typing
    socket.emit("typing", {
      receiverId:
        selectedUser._id,
    });

    clearTimeout(
      typingTimeoutRef.current
    );

    typingTimeoutRef.current =
      setTimeout(() => {
        socket.emit(
          "stop_typing",
          {
            receiverId:
              selectedUser._id,
          }
        );
      }, 800);
  };

  // -----------------------------
  // Send message
  // -----------------------------
  const sendMessage = () => {
    if (!socket) return;

    if (!selectedUser) return;

    if (!text.trim()) return;

    socket.emit(
      "send_message",
      {
        receiverId:
          selectedUser._id,

        text: text.trim(),
      }
    );

    setText("");

    clearTimeout(
      typingTimeoutRef.current
    );

    socket.emit(
      "stop_typing",
      {
        receiverId:
          selectedUser._id,
      }
    );
  };

  // -----------------------------
  // Enter key
  // -----------------------------
  const handleKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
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

        <h2>
          Your Messages
        </h2>

        <p>
          Select a contact to start
          chatting.
        </p>

      </main>
    );
  }

  // -----------------------------
  // Chat UI
  // -----------------------------
  return (
    <main className="chat-window">

      {/* =========================
          HEADER
      ========================= */}

      <header className="chat-header">

        {/* Mobile back button */}
        <button
          type="button"
          className="mobile-back-btn"
          onClick={() => onBack?.()}
          aria-label="Back to contacts"
        >
          ←
        </button>

        {/* Avatar */}
        <div className="avatar">
          {selectedUser.username
            ?.charAt(0)
            .toUpperCase()}
        </div>

        {/* User information */}
        <div>
          <h3>
            {selectedUser.username}
          </h3>

          <span className="chat-status">
            {selectedUser.isOnline
              ? "● Online"
              : "Offline"}
          </span>
        </div>

        {/* Chat actions */}
        <div className="chat-actions">

          <button
            type="button"
            aria-label="Call"
          >
            📞
          </button>

          <button
            type="button"
            aria-label="More options"
          >
            ⋮
          </button>

        </div>

      </header>

      {/* =========================
          MESSAGES
      ========================= */}

      <section className="messages-area">

        {/* No messages */}
        {messages.length === 0 && (
          <div className="no-messages">

            <div>
              👋
            </div>

            <p>
              Start a conversation with{" "}
              <strong>
                {selectedUser.username}
              </strong>
            </p>

          </div>
        )}

        {/* Messages */}
        {messages.map(
          (message) => (
            <MessageBubble
              key={message._id}
              message={message}
              currentUserId={
                currentUser?._id
              }
            />
          )
        )}

        {/* Typing indicator */}
        {typing && (
          <div className="typing-indicator">

            <span />
            <span />
            <span />

            <small>
              {
                selectedUser.username
              }{" "}
              is typing...
            </small>

          </div>
        )}

        {/* Scroll target */}
        <div
          ref={messagesEndRef}
        />

      </section>

      {/* =========================
          MESSAGE INPUT
      ========================= */}

      <footer className="message-input-area">

        {/* Attach */}
        <button
          type="button"
          className="attach-btn"
          aria-label="Attach file"
        >
          ＋
        </button>

        {/* Text input */}
        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          rows={1}
        />

        {/* Send */}
        <button
          type="button"
          className="send-btn"
          onClick={sendMessage}
          disabled={
            !text.trim() ||
            !socket
          }
          aria-label="Send message"
        >
          ➤
        </button>

      </footer>

    </main>
  );
}

export default ChatWindow;