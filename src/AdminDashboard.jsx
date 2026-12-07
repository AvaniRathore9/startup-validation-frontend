
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Lightbulb,
  Settings,
  LogOut,
  TrendingUp,
  Menu
} from "lucide-react";
import "./AdminDashboard.css";

function AdminDashboard({ onLogout }) {
  const [active, setActive] = useState("Overview");

  const stats = [
    { title: "Total Users", value: "1,250", icon: Users },
    { title: "Active Subscriptions", value: "320", icon: CreditCard },
    { title: "Ideas Submitted", value: "2,840", icon: Lightbulb },
    { title: "Platform Growth", value: "18.5%", icon: TrendingUp }
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>FirstCheck<span>.</span></h2>
        <p className="admin-label">ADMIN PANEL</p>

        <button onClick={() => setActive("Overview")}>
          <LayoutDashboard size={18} /> Overview
        </button>
        <button onClick={() => setActive("Users")}>
          <Users size={18} /> Manage Users
        </button>
        <button onClick={() => setActive("Subscriptions")}>
          <CreditCard size={18} /> Subscriptions
        </button>
        <button onClick={() => setActive("Ideas")}>
          <Lightbulb size={18} /> Submitted Ideas
        </button>
        <button onClick={() => setActive("Settings")}>
          <Settings size={18} /> Settings
        </button>

        <button className="admin-logout" onClick={onLogout}>
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{active}</h1>
            <p>Welcome to your FirstCheck administration panel.</p>
          </div>
          <div className="admin-avatar">A</div>
        </header>

        {active === "Overview" ? (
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
                Monitor users, subscriptions and startup ideas
                submitted on FirstCheck.
              </p>
            </section>
          </>
        ) : (
          <section className="admin-welcome">
            <h2>{active}</h2>
            <p>This section is ready for development.</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
