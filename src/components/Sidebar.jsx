import { useEffect, useState } from "react";
import api from "../services/api";

function Sidebar({
  users,
  selectedUser,
  onSelectUser,
  search,
  setSearch,
  onlineUsers,
  currentUser,
  onLogout,
}) {
  const [searchResults, setSearchResults] = useState([]);

  // =============================
  // Search users
  // =============================
  useEffect(() => {
    const searchUsers = async () => {
      if (!search.trim()) {
        setSearchResults([]);
        return;
      }

      try {
        const response = await api.get(
          `/api/users/search?name=${encodeURIComponent(
            search.trim()
          )}`
        );

        setSearchResults(
          response.data.users || []
        );
      } catch (error) {
        console.error(
          "SEARCH ERROR:",
          error.response?.data ||
            error.message
        );

        setSearchResults([]);
      }
    };

    const timer = setTimeout(
      searchUsers,
      300
    );

    return () => clearTimeout(timer);
  }, [search]);

  // =============================
  // Display users
  // =============================
  const displayUsers = search.trim()
    ? searchResults
    : users;

  // =============================
  // Get initials
  // =============================
  const getInitial = (username) => {
    return (
      username
        ?.charAt(0)
        ?.toUpperCase() || "?"
    );
  };

  // =============================
  // User select
  // =============================
  const handleSelectUser = (user) => {
    onSelectUser(user);
  };

  return (
    <aside className="sidebar">

      {/* =================================
          WHATSAPP HEADER
      ================================= */}

      <div className="sidebar-header">

        <div className="brand">

          <div className="brand-icon">
            💬
          </div>

          <div className="brand-text">
            <h2>ChatApp</h2>

            <small>
              Messages
            </small>
          </div>

        </div>

        <div className="sidebar-actions">

          <button
            type="button"
            className="header-icon-btn"
            title="New chat"
          >
            ✎
          </button>

          <button
            type="button"
            className="header-icon-btn"
            title="Logout"
            onClick={onLogout}
          >
            ⋮
          </button>

        </div>

      </div>

      {/* =================================
          CURRENT USER
      ================================= */}

      <div className="current-user">

        <div className="avatar current-avatar">

          {getInitial(
            currentUser?.username
          )}

          <span className="avatar-online" />

        </div>

        <div className="current-user-info">

          <strong>
            {currentUser?.username}
          </strong>

          <span className="online-text">
            Online
          </span>

        </div>

      </div>

      {/* =================================
          SEARCH
      ================================= */}

      <div className="search-box">

        <span className="search-icon">
          🔍
        </span>

        <input
          type="text"
          placeholder="Search or start new chat"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {search && (
          <button
            type="button"
            className="clear-search"
            onClick={() =>
              setSearch("")
            }
          >
            ×
          </button>
        )}

      </div>

      {/* =================================
          CONTACT HEADER
      ================================= */}

      <div className="user-title">

        <span>
          {search.trim()
            ? "SEARCH RESULTS"
            : "CHATS"}
        </span>

        <span className="contact-count">
          {displayUsers.length}
        </span>

      </div>

      {/* =================================
          USER LIST
      ================================= */}

      <div className="users-list">

        {displayUsers.map((user) => {

          const isOnline =
            onlineUsers.includes(
              user._id
            );

          const isSelected =
            selectedUser?._id ===
            user._id;

          return (
            <button
              key={user._id}
              type="button"
              className={`user-item ${
                isSelected
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                handleSelectUser(user)
              }
            >

              {/* Avatar */}

              <div className="avatar user-avatar">

                {getInitial(
                  user.username
                )}

                {isOnline && (
                  <span className="avatar-online" />
                )}

              </div>

              {/* User content */}

              <div className="user-info">

                <div className="user-top">

                  <div className="user-name">
                    {user.username}
                  </div>

                  <small className="last-time">
                    {isOnline
                      ? "Online"
                      : ""}
                  </small>

                </div>

                <div className="user-bottom">

                  <div className="user-status">

                    <span
                      className={
                        isOnline
                          ? "status-dot online"
                          : "status-dot"
                      }
                    />

                    {isOnline
                      ? "Online"
                      : "Offline"}

                  </div>

                  <small className="unique-id">
                    @{user.uniqueId}
                  </small>

                </div>

              </div>

            </button>
          );
        })}

        {/* =================================
            EMPTY
        ================================= */}

        {displayUsers.length === 0 && (
          <div className="empty-users">

            <div className="empty-users-icon">
              {search.trim()
                ? "🔍"
                : "💬"}
            </div>

            <strong>
              {search.trim()
                ? "No users found"
                : "No chats yet"}
            </strong>

            <p>
              {search.trim()
                ? "Try another name"
                : "Search for someone to start chatting"}
            </p>

          </div>
        )}

      </div>

    </aside>
  );
}

export default Sidebar;