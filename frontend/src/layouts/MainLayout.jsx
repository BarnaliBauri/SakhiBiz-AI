
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function MainLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  function toggleSidebar() {
    setIsCollapsed((previous) => !previous);
  }

  function closeMobileSidebar() {
    setIsMobileOpen(false);
  }

  return (
    <div
      className={`app-layout ${
        isCollapsed ? "sidebar-collapsed" : ""
      } ${isMobileOpen ? "mobile-sidebar-open" : ""}`}
    >
      {isMobileOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={closeMobileSidebar}
        />
      )}

      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onToggle={toggleSidebar}
        onClose={closeMobileSidebar}
      />

      <main className="main-content">
        <button
          className="mobile-menu-toggle"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open navigation"
          aria-expanded={isMobileOpen}
        >
          ☰
        </button>

        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;