
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const navigationItems = [
  {
    section: "WORKSPACE",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: "⌂" },
      { name: "Business Profile", path: "/profile", icon: "◉" },
      { name: "Transactions", path: "/transactions", icon: "⇄" },
      { name: "Analytics", path: "/analytics", icon: "▥" },
    ],
  },
  {
    section: "AI BUSINESS TOOLS",
    items: [
      { name: "AI Growth Coach", path: "/growth-coach", icon: "✧" },
      { name: "Business Reports", path: "/reports", icon: "▤" },
      { name: "Schemes & Support", path: "/schemes", icon: "♧" },
    ],
  },
];

function Sidebar({ isCollapsed, isMobileOpen, onToggle, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <aside
      className={`sidebar ${
        isCollapsed ? "sidebar-is-collapsed" : ""
      } ${isMobileOpen ? "sidebar-is-mobile-open" : ""}`}
    >
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">S</div>

        <div className="sidebar-brand-text">
          <h2>
            SakhiBiz <span>AI</span>
          </h2>
          <p>YOUR BUSINESS PARTNER</p>
        </div>

        <button
          className="sidebar-toggle-button"
          onClick={onToggle}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? "☰" : "‹"}
        </button>

        <button
          className="sidebar-mobile-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          ×
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-navigation">
        {navigationItems.map((group) => (
          <div className="sidebar-group" key={group.section}>
            <p className="sidebar-section-title">{group.section}</p>

            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                title={isCollapsed ? item.name : ""}
              >
                <span className="sidebar-link-icon">{item.icon}</span>
                <span className="sidebar-link-text">{item.name}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          title={isCollapsed ? "Settings" : ""}
        >
          <span className="sidebar-link-icon">⚙</span>
          <span className="sidebar-link-text">Settings</span>
        </NavLink>

        <div className="sidebar-help">
          <div className="help-icon">♡</div>
          <div>
            <strong>Growing together</strong>
            <p>Your business journey matters.</p>
          </div>
        </div>

        <div className="sidebar-auth">
          <span>{user?.full_name || "Business Owner"}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>

        <div className="sidebar-footer">
          SakhiBiz AI · Empowering women entrepreneurs
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;