import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

import api from "../services/api";

import {
  connectSocket,
  disconnectSocket,
} from "../services/socket";

function Chat() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] =
    useState(null);

  const [users, setUsers] = useState([]);

  const [selectedUser, setSelectedUser] =
    useState(null);

  const [messages, setMessages] =
    useState([]);

  const [onlineUsers, setOnlineUsers] =
    useState([]);

  const [search, setSearch] = useState("");

  // -----------------------------
  // Socket connection
  // -----------------------------
  const [socket] = useState(() => {
    const newSocket = connectSocket();

    return newSocket;
  });

  // -----------------------------
  // Load current user
  // -----------------------------
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get(
          "/api/auth/me"
        );

        setCurrentUser(
          response.data.user
        );
      } catch (error) {
        console.log(
          "ME ERROR:",
          error.response?.data ||
            error.message
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
      }
    };

    const token =
      localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    loadUser();
  }, [navigate]);

  // -----------------------------
  // Socket cleanup
  // -----------------------------
  useEffect(() => {
    if (!socket) {
      navigate("/login");
      return;
    }

    return () => {
      disconnectSocket();
    };
  }, [navigate, socket]);

  // -----------------------------
  // Socket listeners
  // -----------------------------
  useEffect(() => {
    if (!socket) return;

    // Online users
    const handleOnlineUsers = (
      users
    ) => {
      setOnlineUsers(users);
    };

    // User online
    const handleUserOnline = ({
      userId,
    }) => {
      setOnlineUsers((prev) => {
        if (prev.includes(userId)) {
          return prev;
        }

        return [...prev, userId];
      });

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId
            ? {
                ...user,
                isOnline: true,
              }
            : user
        )
      );
    };

    // User offline
    const handleUserOffline = ({
      userId,
      lastSeen,
    }) => {
      setOnlineUsers((prev) =>
        prev.filter(
          (id) => id !== userId
        )
      );

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId
            ? {
                ...user,
                isOnline: false,
                lastSeen,
              }
            : user
        )
      );
    };

    // Receive message
    const handleReceiveMessage = (
      message
    ) => {
      const otherUser =
        message.sender?._id;

      if (
        selectedUser &&
        otherUser === selectedUser._id
      ) {
        setMessages((prev) => [
          ...prev,
          message,
        ]);

        socket.emit("message_read", {
          messageId: message._id,
        });
      }
    };

    // Message sent
    const handleMessageSent = (
      message
    ) => {
      if (
        selectedUser &&
        message.receiver?._id ===
          selectedUser._id
      ) {
        setMessages((prev) => {
          const exists = prev.some(
            (item) =>
              item._id ===
              message._id
          );

          if (exists) {
            return prev;
          }

          return [...prev, message];
        });
      }
    };

    // Message read
    const handleMessageRead = ({
      messageId,
    }) => {
      setMessages((prev) =>
        prev.map((message) =>
          message._id === messageId
            ? {
                ...message,
                status: "read",
              }
            : message
        )
      );
    };

    // Message delivered
    const handleMessageDelivered = ({
      messageId,
    }) => {
      setMessages((prev) =>
        prev.map((message) =>
          message._id === messageId
            ? {
                ...message,
                status: "delivered",
              }
            : message
        )
      );
    };

    socket.on(
      "online_users",
      handleOnlineUsers
    );

    socket.on(
      "user_online",
      handleUserOnline
    );

    socket.on(
      "user_offline",
      handleUserOffline
    );

    socket.on(
      "receive_message",
      handleReceiveMessage
    );

    socket.on(
      "message_sent",
      handleMessageSent
    );

    socket.on(
      "message_read",
      handleMessageRead
    );

    socket.on(
      "message_delivered",
      handleMessageDelivered
    );

    // Cleanup
    return () => {
      socket.off(
        "online_users",
        handleOnlineUsers
      );

      socket.off(
        "user_online",
        handleUserOnline
      );

      socket.off(
        "user_offline",
        handleUserOffline
      );

      socket.off(
        "receive_message",
        handleReceiveMessage
      );

      socket.off(
        "message_sent",
        handleMessageSent
      );

      socket.off(
        "message_read",
        handleMessageRead
      );

      socket.off(
        "message_delivered",
        handleMessageDelivered
      );
    };
  }, [socket, selectedUser]);

  // -----------------------------
  // Load users
  // -----------------------------
  useEffect(() => {
    const loadUsers = async () => {
      try {
        /*
         * Your backend currently does not have
         * a users endpoint.
         *
         * Add your users API here when available.
         */
      } catch (error) {
        console.error(
          "USERS ERROR:",
          error
        );
      }
    };

    loadUsers();
  }, []);

  // -----------------------------
  // Load messages
  // -----------------------------
  useEffect(() => {
    if (!selectedUser) return;

    const loadMessages = async () => {
      try {
        const response =
          await api.get(
            `/api/messages/${selectedUser._id}`
          );

        setMessages(
          response.data.messages
        );

        response.data.messages.forEach(
          (message) => {
            if (
              message.receiver?._id ===
                currentUser?._id &&
              message.status !== "read"
            ) {
              socket?.emit(
                "message_read",
                {
                  messageId:
                    message._id,
                }
              );
            }
          }
        );
      } catch (error) {
        console.error(
          "MESSAGES ERROR:",
          error
        );
      }
    };

    loadMessages();
  }, [
    selectedUser,
    currentUser,
    socket,
  ]);

  // -----------------------------
  // Select user
  // -----------------------------
  const handleSelectUser = (user) => {
    setMessages([]);
    setSelectedUser(user);
  };

  // -----------------------------
  // Back to users - mobile
  // -----------------------------
  const handleBack = () => {
    setSelectedUser(null);
    setMessages([]);
  };

  // -----------------------------
  // Logout
  // -----------------------------
  const handleLogout = () => {
    disconnectSocket();

    localStorage.clear();

    navigate("/login");
  };

  // -----------------------------
  // Loading
  // -----------------------------
  if (!currentUser) {
    return (
      <div className="loading-page">
        Loading...
      </div>
    );
  }

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div
      className={`chat-app ${
        selectedUser
          ? "mobile-chat-open"
          : "mobile-sidebar-open"
      }`}
    >
      <Sidebar
        users={users}
        selectedUser={selectedUser}
        onSelectUser={
          handleSelectUser
        }
        search={search}
        setSearch={setSearch}
        onlineUsers={onlineUsers}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <ChatWindow
        selectedUser={selectedUser}
        messages={messages}
        currentUser={currentUser}
        socket={socket}
        onBack={handleBack}
      />
    </div>
  );
}

export default Chat;