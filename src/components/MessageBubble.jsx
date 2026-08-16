function MessageBubble({
  message,
  currentUserId,
}) {
  const senderId =
    message.sender?._id || message.sender;

  const isMine =
    senderId?.toString() ===
    currentUserId?.toString();

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString(
        [],
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      )
    : "";

  return (
    <div
      className={`message-row ${
        isMine ? "mine" : "theirs"
      }`}
    >
      <div className="message-bubble">

        <p>{message.text}</p>

        <div className="message-meta">
          <span>{time}</span>

          {isMine && (
            <span
              className={`message-status ${
                message.status || "sent"
              }`}
            >
              {message.status === "read"
                ? "✓✓"
                : message.status === "delivered"
                ? "✓✓"
                : "✓"}
            </span>
          )}
        </div>

      </div>
    </div>
  );
}

export default MessageBubble;