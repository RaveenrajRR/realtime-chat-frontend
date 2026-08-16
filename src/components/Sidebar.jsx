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

  // Search users from backend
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

        setSearchResults(response.data.users || []);
      } catch (error) {
        console.error(
          "SEARCH ERROR:",
          error.response?.data || error.message
        );

        setSearchResults([]);
      }
    };

    const timer = setTimeout(searchUsers, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Show search results when searching,
  // otherwise show existing contacts
  const displayUsers = search.trim()
    ? searchResults
    : users;

  return (
    <aside className="sidebar">

      {/* HEADER */}
      <div className="sidebar-header">
        <div className="brand">
          <span className="brand-icon">💬</span>

          <div>
            <h2>ChatApp</h2>
            <small>Messages</small>
          </div>
        </div>

        <button
          className="logout-btn"
          onClick={onLogout}
          title="Logout"
        >
          ↪
        </button>
      </div>

      {/* CURRENT USER */}
      <div className="current-user">
        <div className="avatar">
          {currentUser?.username
            ?.charAt(0)
            .toUpperCase()}
        </div>

        <div>
          <strong>
            {currentUser?.username}
          </strong>

          <span className="online-text">
            ● Online
          </span>
        </div>
      </div>

      {/* SEARCH */}
      <div className="search-box">
        <span>⌕</span>

        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />
      </div>

      {/* TITLE */}
      <div className="user-title">
        <span>
          {search.trim()
            ? "SEARCH RESULTS"
            : "CONTACTS"}
        </span>

        <span>{displayUsers.length}</span>
      </div>

      {/* USERS */}
      <div className="users-list">

        {displayUsers.map((user) => {
          const isOnline = onlineUsers.includes(
            user._id
          );

          const isSelected =
            selectedUser?._id === user._id;

          return (
            <button
              key={user._id}
              className={`user-item ${
                isSelected ? "selected" : ""
              }`}
              onClick={() =>
                onSelectUser(user)
              }
            >
              <div className="avatar">
                {user.username
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <div className="user-info">
                <div className="user-name">
                  {user.username}
                </div>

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

                <small>
                  @{user.uniqueId}
                </small>
              </div>
            </button>
          );
        })}

        {displayUsers.length === 0 && (
          <div className="empty-users">
            {search.trim()
              ? "No users found"
              : "No contacts yet"}
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;