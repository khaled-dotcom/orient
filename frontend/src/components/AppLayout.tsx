import {
  Bell,
  Bot,
  Car,
  ChevronDown,
  FileBarChart,
  FilePlus2,
  Gauge,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const nav = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/claims", label: "Claims", icon: ShieldCheck },
  { to: "/claims/new", label: "New Claim", icon: FilePlus2 },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/vehicles", label: "Vehicles", icon: Car },
  { to: "/ai", label: "AI Assistant", icon: Bot },
  { to: "/reports", label: "Reports", icon: FileBarChart },
  { to: "/settings", label: "Settings", icon: Settings },
];

const titles: Record<string, string> = {
  "/": "Claims Overview",
  "/claims": "Claims Management",
  "/claims/new": "Register New Claim",
  "/customers": "Customers",
  "/vehicles": "Vehicles",
  "/ai": "AI Assistant",
  "/reports": "Reports",
  "/settings": "Settings",
};

export default function AppLayout({ error }: { error: string }) {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const pageTitle =
    location.pathname.startsWith("/claims/") &&
    location.pathname !== "/claims/new"
      ? "Claim Details"
      : titles[location.pathname] ?? "SmartClaim AI";

  const initials = user
    ? user.username.slice(0, 2).toUpperCase()
    : "RA";

  const displayName = user?.username || "Review Officer";
  const displayRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "Claims department";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <img src="/orient-logo.svg" alt="Orient" className="brand-img" style={{ height: '36px', width: 'auto' }} />
        </div>

        <nav className="side-nav">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="security-note">
          <ShieldCheck size={20} />
          <div>
            <strong>Decision support only</strong>
            <span>
              AI assists reviewers and never makes final claim decisions.
            </span>
          </div>
        </div>
      </aside>

      <div className="page-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn menu" onClick={() => setOpen(true)}>
              <Menu />
            </button>
            <div>
              <span className="eyebrow">Motor insurance operations</span>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={18} />
              <input
                placeholder="Search claims, policies..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    navigate(
                      `/claims?q=${encodeURIComponent(e.currentTarget.value)}`
                    );
                    e.currentTarget.value = "";
                    setOpen(false);
                  }
                }}
              />
            </label>

            <button className="icon-btn notification">
              <Bell size={20} />
              <i />
            </button>

            <div className="profile-wrapper">
              <button
                className="profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <span>{initials}</span>
                <div>
                  <strong>{displayName}</strong>
                  <small>{displayRole}</small>
                </div>
                <ChevronDown size={16} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <strong>{displayName}</strong>
                    <small>{user?.email}</small>
                  </div>
                  <hr />
                  <button onClick={handleLogout}>
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          {error && (
            <div className="alert error">
              {error} Make sure the FastAPI backend is running on port 8000.
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {open && (
        <div className="mobile-overlay" onClick={() => setOpen(false)} />
      )}

      {profileOpen && (
        <div
          className="mobile-overlay transparent"
          onClick={() => setProfileOpen(false)}
        />
      )}
    </div>
  );
}
