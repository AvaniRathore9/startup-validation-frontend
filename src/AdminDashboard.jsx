import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Lightbulb,
  LogOut,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import "./AdminDashboard.css";
import { api } from "./api/client.js";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";

function AdminDashboard({ onLogout }) {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getAdminDashboard()
      .then((res) => setDashboard(res))
      .catch((err) => setError(err.message || "Could not load admin dashboard."));
  }, []);

  useEffect(() => {
    if (active === "Users" && users.length === 0) {
      api
        .getAdminUsers()
        .then((res) =>
          setUsers(
            (Array.isArray(res) ? res : []).filter(
              (u) => String(u?.role || "USER").toUpperCase() !== "ADMIN"
            )
          )
        )
        .catch(() => {});
    }
    if (active === "Ideas" && ideas.length === 0) {
      api.getAdminIdeas().then(setIdeas).catch(() => {});
    }
  }, [active, users.length, ideas.length]);

  const stats = [
    { title: "Total Users", value: dashboard?.totalUsers ?? "—", icon: Users },
    { title: "Active Users", value: dashboard?.activeUsers ?? "—", icon: TrendingUp },
    { title: "Ideas Submitted", value: dashboard?.totalIdeas ?? "—", icon: Lightbulb },
    { title: "Businesses Discovered", value: dashboard?.totalBusinessesDiscovered ?? "—", icon: LayoutDashboard },
  ];

  return (
    <div className="admin-layout">
      {menuOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="admin-sidebar-top">
          <h2 data-no-translate="true">FirstCheck<span>.</span></h2>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>
        <p className="admin-label">ADMIN PANEL</p>

        <button onClick={() => { setActive("Overview"); setMenuOpen(false); }}>
          <LayoutDashboard size={18} /> Overview
        </button>
        <button onClick={() => { setActive("Users"); setMenuOpen(false); }}>
          <Users size={18} /> Manage Users
        </button>
        <button onClick={() => { setActive("Ideas"); setMenuOpen(false); }}>
          <Lightbulb size={18} /> Submitted Ideas
        </button>

        <button className="admin-logout" onClick={onLogout}>
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="admin-mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1>{active}</h1>
              <p>Live FirstCheck platform metrics from TiDB Cloud.</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
            <LanguageSwitcher variant="topbar" />
            <div className="admin-avatar" data-no-translate="true">A</div>
          </div>
        </header>

        {error && (
          <div style={{ color: "#b91c1c", marginBottom: 14 }}>{error}</div>
        )}

        {active === "Overview" && (
          <>
            <section className="admin-stats">
              {stats.map((item) => {
                const Icon = item.icon;
                return (
                  <div className="admin-stat-card" key={item.title}>
                    <div className="admin-stat-icon">
                      <Icon size={23} />
                    </div>
                    <p>{item.title}</p>
                    <h2>{item.value}</h2>
                  </div>
                );
              })}
            </section>

            <section className="admin-welcome">
              <h2>Platform Overview</h2>
              <p>
                Reports generated: {dashboard?.totalReports ?? 0} · Research searches:{" "}
                {dashboard?.totalResearchSearches ?? 0} · Open complaints:{" "}
                {dashboard?.openComplaints ?? 0}
              </p>
            </section>
          </>
        )}

        {active === "Users" && (
          <section className="admin-welcome">
            <h2>Registered Users ({users.length})</h2>
            <div style={{ overflowX: "auto", marginTop: 12 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                    <th style={{ padding: 8 }}>Name</th>
                    <th style={{ padding: 8 }}>Email</th>
                    <th style={{ padding: 8 }}>Role</th>
                    <th style={{ padding: 8 }}>Plan</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: 8 }} data-no-translate="true">{u.fullName}</td>
                      <td style={{ padding: 8 }} data-no-translate="true">{u.email}</td>
                      <td style={{ padding: 8 }}>{u.role}</td>
                      <td style={{ padding: 8 }}>{u.subscriptionPlan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === "Ideas" && (
          <section className="admin-welcome">
            <h2>Submitted Startup Ideas ({ideas.length})</h2>
            <div style={{ overflowX: "auto", marginTop: 12 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                    <th style={{ padding: 8 }}>Idea</th>
                    <th style={{ padding: 8 }}>Category</th>
                    <th style={{ padding: 8 }}>Location</th>
                    <th style={{ padding: 8 }}>Owner</th>
                  </tr>
                </thead>
                <tbody>
                  {ideas.map((i) => (
                    <tr key={i.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: 8 }}>{i.name}</td>
                      <td style={{ padding: 8 }}>{i.category}</td>
                      <td style={{ padding: 8 }}>{i.location || "India"}</td>
                      <td style={{ padding: 8 }} data-no-translate="true">{i.ownerEmail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
