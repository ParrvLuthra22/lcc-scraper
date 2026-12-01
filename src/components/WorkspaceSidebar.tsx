import { useEffect, useState } from "react";
import {
  Activity,
  Bookmark,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Workflow,
  X,
} from "lucide-react";

type WorkspaceRole = "student" | "admin";

type WorkspaceSidebarProps = {
  role: WorkspaceRole;
  path: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

export function WorkspaceSidebar({
  role,
  path,
  onNavigate,
  onLogout,
}: WorkspaceSidebarProps) {
  const [collapsed, setCollapsed] = useState(
    () => window.localStorage.getItem("lcc-sidebar-collapsed") === "true",
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem("lcc-sidebar-collapsed", String(collapsed));
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);

  const navigate = (target: string) => {
    onNavigate(target);
    setMobileOpen(false);
  };
  const items =
    role === "student"
      ? [
          { path: "/student", label: "Overview", icon: LayoutDashboard },
          {
            path: "/opportunities",
            label: "Opportunities",
            icon: BriefcaseBusiness,
          },
          { path: "/saved", label: "Saved", icon: Bookmark },
          { path: "/applications", label: "Applications", icon: Activity },
        ]
      : [
          { path: "/admin", label: "Overview", icon: LayoutDashboard },
          { path: "/admin/review", label: "Review queue", icon: ShieldCheck },
          {
            path: "/admin/opportunities",
            label: "Opportunities",
            icon: BriefcaseBusiness,
          },
          { path: "/admin/sources", label: "Sources", icon: Workflow },
        ];
  const settingsPath = role === "student" ? "/profile" : "/admin/sources";

  return (
    <>
      <button
        className="workspace-sidebar-mobile-toggle"
        type="button"
        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileOpen}
        aria-controls="workspace-navigation"
        onClick={() => setMobileOpen((open) => !open)}
      >
        {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {mobileOpen && (
        <button
          className="workspace-sidebar-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        id="workspace-navigation"
        className={`workspace-sidebar${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`}
        aria-label={`${role === "admin" ? "Administrator" : "Student"} workspace navigation`}
      >
        <div className="workspace-sidebar-brand">
          <div className="workspace-sidebar-mark" aria-hidden="true">L</div>
          <div className="workspace-sidebar-wordmark">
            <strong>LCC</strong>
            <span>CAREER COUNCIL</span>
          </div>
          <button
            className="workspace-sidebar-collapse"
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            onClick={() => setCollapsed((value) => !value)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
          </button>
        </div>

        <nav className="workspace-sidebar-nav" aria-label="Workspace">
          <span className="workspace-sidebar-section-label">WORKSPACE</span>
          {items.map(({ path: destination, label, icon: Icon }) => {
            const active =
              path === destination ||
              (destination === "/opportunities" && path.startsWith("/opportunities/"));
            return (
              <button
                key={destination}
                className={`workspace-sidebar-link${active ? " is-active" : ""}`}
                type="button"
                onClick={() => navigate(destination)}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                data-tooltip={label}
                title={collapsed ? label : undefined}
              >
                <Icon aria-hidden="true" />
                <span className="workspace-sidebar-link-label">{label}</span>
                {active && <span className="workspace-sidebar-active-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        <div className="workspace-sidebar-footer">
          <button
            className={`workspace-sidebar-link${path === settingsPath ? " is-active" : ""}`}
            type="button"
            onClick={() => navigate(settingsPath)}
            aria-label="Settings"
            aria-current={path === settingsPath ? "page" : undefined}
            data-tooltip="Settings"
            title={collapsed ? "Settings" : undefined}
          >
            <Settings aria-hidden="true" />
            <span className="workspace-sidebar-link-label">Settings</span>
          </button>
          <div className="workspace-sidebar-account">
            <span className="workspace-sidebar-avatar" aria-hidden="true">{role === "admin" ? "LC" : "ST"}</span>
            <span className="workspace-sidebar-account-copy">
              <strong>{role === "admin" ? "LCC Admin" : "Student"}</strong>
              <small>{role === "admin" ? "Administrator" : "Career workspace"}</small>
            </span>
            <button
              className="workspace-sidebar-logout"
              type="button"
              aria-label="Sign out"
              title="Sign out"
              onClick={onLogout}
            >
              <LogOut aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
