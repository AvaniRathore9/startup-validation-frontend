import {
  LayoutDashboard,
  Lightbulb,
  Search,
  UserRound,
  ChartNoAxesCombined,
  Users,
  FileText,
  CreditCard,
  Settings,
  Bell,
  MessageSquare,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Target,
  Zap,
  LogOut,
  Sparkles,
  Menu,
  Radar,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import AdminDashboard from "./AdminDashboard.jsx";
import UserProfile from "./UserProfile.jsx";
import Register from "./Register.jsx";
import MarketResearch from "./MarketResearch.jsx";
import NewIdea from "./NewIdea.jsx";
import MyIdeas from "./MyIdeas.jsx";
import "./NewIdea.css";
import "./App.css";
import Competitors from "./Competitors.jsx";
import Analytics from "./Analytics.jsx";
import Reports from "./Reports.jsx";
import LandingPage from "./LandingPage.jsx";
import Login from "./Login.jsx";
import Subscription from "./Subscription.jsx";
import SettingsPage from "./Settings.jsx";
import FeedbackSupport from "./FeedbackSupport.jsx";
import { api } from "./api/client.js";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";
import { useLanguage } from "./i18n/LanguageContext.jsx";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Ideas", icon: Lightbulb },
  { label: "Market Research", icon: Search },
  { label: "Competitors", icon: Users },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "Reports", icon: FileText },
  { label: "User Profile", icon: UserRound },
];

function App() {
  const { syncUserLanguage } = useLanguage();
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authView, setAuthView] = useState("landing");

  const [ideas, setIdeas] = useState([]);
  const [summary, setSummary] = useState(null);
  const [competitorTargetIdea, setCompetitorTargetIdea] = useState(null);
  const [competitorInitialLive, setCompetitorInitialLive] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const res = await api.listNotifications();
      setNotifications(Array.isArray(res?.notifications) ? res.notifications : []);
      setUnreadCount(Number(res?.unreadCount || 0));
    } catch {
      // Ignore transient notification fetch errors
    }
  };

  const loadWorkspaceData = async () => {
    try {
      const [ideaList, dash] = await Promise.all([
        api.listIdeas().catch(() => []),
        api.getDashboardSummary().catch(() => null),
      ]);
      setIdeas(Array.isArray(ideaList) ? ideaList : []);
      setSummary(dash);
    } catch {
      // Ignore transient dashboard load errors
    }
  };

  useEffect(() => {
    api
      .getAuthStatus()
      .then((res) => {
        if (res?.authenticated && res?.user) {
          setUser(res.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!user || String(user.role).toUpperCase() === "ADMIN") {
      return;
    }
    let cancelled = false;
    api
      .listNotifications()
      .then((res) => {
        if (cancelled) return;
        setNotifications(Array.isArray(res?.notifications) ? res.notifications : []);
        setUnreadCount(Number(res?.unreadCount || 0));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    document.body.classList.toggle("dark-theme", Boolean(user && user.theme === "Dark"));
    syncUserLanguage(user);
  }, [user, syncUserLanguage]);

  useEffect(() => {
    if (!user || String(user.role).toUpperCase() === "ADMIN") {
      return;
    }
    let cancelled = false;
    Promise.all([
      api.listIdeas().catch(() => []),
      api.getDashboardSummary().catch(() => null),
    ]).then(([ideaList, dash]) => {
      if (cancelled) return;
      setIdeas(Array.isArray(ideaList) ? ideaList : []);
      setSummary(dash);
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setUser(null);
    setIdeas([]);
    setSummary(null);
    setCompetitorTargetIdea(null);
    setCompetitorInitialLive(null);
    setActive("Overview");
    setAuthView("landing");
  };

  const handleAuthenticated = (authUser) => {
    setUser(authUser);
    api
      .getProfile()
      .then((res) => {
        const hydrated = res?.user || res;
        if (hydrated) {
          setUser((prev) => (prev ? { ...prev, ...hydrated } : hydrated));
        }
      })
      .catch(() => {});
  };

  if (checkingAuth) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "sans-serif", color: "#555" }}>
        Loading FirstCheck...
      </div>
    );
  }

  if (!user) {
    if (authView === "register") {
      return (
        <Register
          onRegister={(registeredUser) => {
            handleAuthenticated(registeredUser);
            setAuthView("landing");
          }}
          onBackToLogin={() => setAuthView("login")}
          onBackToHome={() => setAuthView("landing")}
        />
      );
    }

    if (authView === "login") {
      return (
        <Login
          onLogin={handleAuthenticated}
          onRegisterClick={() => setAuthView("register")}
          onBackToHome={() => setAuthView("landing")}
        />
      );
    }

    return (
      <LandingPage
        onSignIn={() => setAuthView("login")}
        onGetStarted={() => setAuthView("register")}
      />
    );
  }

  if (String(user.role).toUpperCase() === "ADMIN") {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  const displayName = user.fullName?.trim() || user.email?.split("@")[0] || "Founder";
  const firstName = displayName.split(" ")[0];
  const initials = displayName.charAt(0).toUpperCase();
  const planLabel = user.subscriptionPlan === "PREMIUM" ? "Premium Plan" : "Free Plan";

  return (
    <div className="app-shell">
      {menuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles size={23} /></div>
          <div style={{ flex: 1 }}>
            <h2 data-no-translate="true">Firstcheck<span>.</span></h2>
            <p>STARTUP INTELLIGENCE</p>
          </div>
          <button
            type="button"
            className="sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar" data-no-translate="true">{initials}</div>
          <div className="workspace-text">
            <strong>My Workspace</strong>
            <small>{planLabel}</small>
          </div>
        </div>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${active === label ? "active" : ""}`}
              onClick={() => {
                setActive(label);
                setMenuOpen(false);
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "My Ideas" && <span className="nav-count">{ideas.length}</span>}
            </button>
          ))}
        </nav>

        <p className="nav-heading tools-heading">PREFERENCES</p>
        <nav className="navigation">
          <button
            className={`nav-item ${active === "Subscription" ? "active" : ""}`}
            onClick={() => {
              setActive("Subscription");
              setMenuOpen(false);
            }}
          >
            <CreditCard size={19} /><span>Subscription</span>
          </button>
          <button
            className={`nav-item ${active === "Feedback & Support" ? "active" : ""}`}
            onClick={() => {
              setActive("Feedback & Support");
              setMenuOpen(false);
            }}
          >
            <MessageSquare size={19} /><span>Feedback &amp; Support</span>
          </button>
          <button
            className={`nav-item ${active === "Settings" ? "active" : ""}`}
            onClick={() => {
              setActive("Settings");
              setMenuOpen(false);
            }}
          >
            <Settings size={19} /><span>Settings</span>
          </button>
        </nav>

        {user.subscriptionPlan !== "PREMIUM" && (
          <div className="upgrade-card">
            <div className="upgrade-icon"><Zap size={19} /></div>
            <h3>Premium Coming Soon</h3>
            <p>PDF exports & expanded BI reports are launching soon.</p>
            <button onClick={() => setActive("Subscription")}>
              View Plans <ArrowUpRight size={15} />
            </button>
          </div>
        )}

        <div className="profile">
          <div className="profile-avatar" style={{ overflow: "hidden" }}>
            {user.profilePhoto ? (
              <img src={user.profilePhoto} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              initials
            )}
          </div>
          <div>
            <strong data-no-translate="true">{displayName}</strong>
            <small data-no-translate="true">{user.email}</small>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            style={{ border: 0, background: "transparent", cursor: "pointer", color: "#6b7085" }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><Menu /></button>
          <div className="breadcrumb">
            <span className="breadcrumb-prefix">Workspace</span> <span className="breadcrumb-sep">/</span> <strong>{active}</strong>
          </div>
          <div className="top-actions">
            <LanguageSwitcher variant="topbar" />
            <div className="notif-wrap" style={{ position: "relative" }}>
              <button
                type="button"
                className="icon-button notification"
                aria-label="Notifications"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) loadNotifications();
                }}
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="notif-badge" data-no-translate="true">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-dropdown-head">
                    <strong>Notifications</strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          await api.markAllNotificationsRead().catch(() => {});
                          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                          setUnreadCount(0);
                        }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="notif-empty">No notifications yet.</p>
                  ) : (
                    <div className="notif-list">
                      {notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          className={`notif-item ${n.read ? "" : "unread"}`}
                          onClick={async () => {
                            if (!n.read) {
                              await api.markNotificationRead(n.id).catch(() => {});
                              setNotifications((prev) =>
                                prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                              );
                              setUnreadCount((c) => Math.max(0, c - 1));
                            }
                            setNotifOpen(false);
                            if (n.referenceType === "REPORT") setActive("Reports");
                            else if (n.referenceType === "FEEDBACK") setActive("Feedback & Support");
                          }}
                        >
                          <strong>{n.title}</strong>
                          <span>{n.message}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="top-avatar" style={{ overflow: "hidden" }} data-no-translate="true">
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                initials
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          {active === "Market Research" ? (
            <MarketResearch />
          ) : active === "My Ideas" ? (
            <MyIdeas
              ideas={ideas}
              onIdeasChanged={(next) => {
                setIdeas(next);
                if (
                  competitorTargetIdea &&
                  !next.some((i) => i.id === competitorTargetIdea.id)
                ) {
                  setCompetitorTargetIdea(null);
                  setCompetitorInitialLive(null);
                }
                loadWorkspaceData();
              }}
              onNewIdea={() => setActive("New Idea")}
              onCheckCompetitors={(idea) => {
                setCompetitorTargetIdea(idea);
                setCompetitorInitialLive(null);
                setActive("Competitors");
              }}
            />
          ) : active === "Competitors" ? (
            <Competitors
              key={`${competitorTargetIdea?.id || "custom"}-${competitorInitialLive?.retrievedAt || "fresh"}`}
              initialIdea={competitorTargetIdea}
              initialLiveData={competitorInitialLive}
              ideas={ideas}
            />
          ) : active === "Analytics" ? (
            <Analytics />
          ) : active === "User Profile" ? (
            <UserProfile onUserUpdated={(u) => setUser((prev) => ({ ...prev, ...u }))} />
          ) : active === "Reports" ? (
            <Reports ideas={ideas} />
          ) : active === "Subscription" ? (
            <Subscription />
          ) : active === "Feedback & Support" ? (
            <FeedbackSupport />
          ) : active === "Settings" ? (
            <SettingsPage onUserUpdated={(u) => setUser((prev) => ({ ...prev, ...u }))} />
          ) : active === "New Idea" ? (
            <NewIdea
              onBack={() => setActive("Overview")}
              onIdeaCreated={(created, liveData) => {
                setIdeas((prev) => [created, ...prev]);
                setCompetitorTargetIdea(created);
                setCompetitorInitialLive(liveData);
                loadWorkspaceData();
              }}
              onOpenCompetitors={(idea, liveData) => {
                setCompetitorTargetIdea(idea);
                setCompetitorInitialLive(liveData);
                setActive("Competitors");
              }}
            />
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow"><Sparkles size={14} /> YOUR STARTUP COMMAND CENTER</div>
                  <h1>Welcome, <bdi data-no-translate="true">{firstName}</bdi> <span>✦</span></h1>
                  <p>Here is your live startup validation workspace backed by MySQL.</p>
                </div>
                <button className="primary-button" onClick={() => setActive("New Idea")}>
                  <Plus size={18} /> Validate a new idea
                </button>
              </section>

              <section className="insight-banner">
                <div className="banner-symbol"><Sparkles size={23} /></div>
                <div className="banner-copy">
                  <span>REAL-TIME 2 KM COMPETITOR RADAR</span>
                  <h3>Discover real nearby & online competitors before you build.</h3>
                  <p>
                    Auto-detect GPS or enter any 6-digit Indian PIN code to scan OpenStreetMap, India App Store & live market news.
                  </p>
                </div>
                <button onClick={() => setActive("Competitors")}>
                  Scan 2 km now <ArrowUpRight size={16} />
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Ideas</span><div className="stat-icon purple"><Lightbulb /></div>
                  </div>
                  <h2>{summary?.totalIdeas ?? ideas.length}</h2>
                  <div className="stat-foot">Saved in MySQL</div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Reports Generated</span><div className="stat-icon green"><Target /></div>
                  </div>
                  <h2>{summary?.totalReports ?? 0}</h2>
                  <div className="stat-foot">Validation reports</div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Research Signals</span><div className="stat-icon orange"><TrendingUp /></div>
                  </div>
                  <h2>{summary?.researchResults ?? 0}</h2>
                  <div className="stat-foot">Live public web & app items</div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Local Businesses</span><div className="stat-icon blue"><Users /></div>
                  </div>
                  <h2>{summary?.competitorsTracked ?? 0}</h2>
                  <div className="stat-foot">Real OSM businesses tracked</div>
                </div>
              </section>

              <section className="panel ideas-panel">
                <div className="panel-header">
                  <div>
                    <h3>Your startup ideas</h3>
                    <p>Click "2km Scan" on any idea to view live local & online competitors</p>
                  </div>
                  <button className="view-all" onClick={() => setActive("My Ideas")}>
                    View all ideas <ArrowUpRight size={15} />
                  </button>
                </div>

                <div className="ideas-table-wrap">
                  {ideas.length === 0 ? (
                    <div style={{ padding: "28px 0", textAlign: "center", color: "#6b7085" }}>
                      <p style={{ marginBottom: 14 }}>
                        No ideas added yet. Add your first startup idea to run a real-time 2 km competitor scan!
                      </p>
                      <button className="primary-button" onClick={() => setActive("New Idea")}>
                        <Plus size={16} /> Add your first idea
                      </button>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>STARTUP IDEA</th>
                          <th>CATEGORY</th>
                          <th>LOCATION</th>
                          <th>STATUS</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {ideas.slice(0, 5).map((idea) => (
                          <tr key={idea.id}>
                            <td><strong>{idea.name}</strong></td>
                            <td>{idea.category}</td>
                            <td>{idea.location || (idea.pinCode ? `PIN ${idea.pinCode}` : "India")}</td>
                            <td>
                              <span
                                className={`status ${
                                  idea.status === "High potential"
                                    ? "green"
                                    : idea.status === "Promising"
                                      ? "blue"
                                      : "orange"
                                }`}
                              >
                                {idea.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="more-button"
                                style={{
                                  width: "auto",
                                  padding: "6px 10px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  fontSize: 12,
                                  fontWeight: 600,
                                  color: "#5b43d6",
                                  background: "#f3f0ff",
                                  borderRadius: 8,
                                }}
                                onClick={() => {
                                  setCompetitorTargetIdea(idea);
                                  setCompetitorInitialLive(null);
                                  setActive("Competitors");
                                }}
                              >
                                <Radar size={14} /> 2km Scan
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              <footer className="dashboard-footer">
                <span>© 2026 FirstCheck. Startup intelligence, made simple.</span>
                <span>100% real-time public data (OpenStreetMap, Apple App Store IN, Google News IN).</span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
