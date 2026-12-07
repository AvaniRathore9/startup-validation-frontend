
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
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Target,
  Zap,
  ChevronDown,
  MoreHorizontal,
  Sparkles,
  Menu
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import AdminDashboard from "./AdminDashboard.jsx";
import UserProfile from "./UserProfile.jsx";
import Register from "./Register.jsx";
import { useState } from "react";
import MarketResearch from "./MarketResearch.jsx";
import NewIdea from "./NewIdea.jsx";
import MyIdeas from "./MyIdeas.jsx";
import "./NewIdea.css";
import "./App.css";
import Competitors from "./Competitors.jsx";
import Analytics from "./Analytics.jsx";
import Reports from "./Reports.jsx";
import Login from "./Login.jsx";
import Subscription from "./Subscription.jsx";
import SettingsPage from "./Settings.jsx";



const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Ideas", icon: Lightbulb },
  { label: "Market Research", icon: Search },
  { label: "Competitors", icon: Users },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "Reports", icon: FileText },
  { label: "User Profile", icon: UserRound },

];

const chartData = [
  { month: "Jan", demand: 32, competition: 22 },
  { month: "Feb", demand: 42, competition: 28 },
  { month: "Mar", demand: 38, competition: 30 },
  { month: "Apr", demand: 55, competition: 35 },
  { month: "May", demand: 48, competition: 32 },
  { month: "Jun", demand: 67, competition: 43 },
  { month: "Jul", demand: 75, competition: 48 },
  { month: "Aug", demand: 69, competition: 44 },
  { month: "Sep", demand: 88, competition: 53 },
  { month: "Oct", demand: 82, competition: 50 },
  { month: "Nov", demand: 96, competition: 61 },
  { month: "Dec", demand: 100, competition: 66 },
];

const ideas = [
  { name: "AI Personal Finance Assistant", category: "FinTech", score: 87, status: "High potential", color: "green" },
  { name: "Smart Grocery Delivery", category: "E-commerce", score: 72, status: "Promising", color: "blue" },
  { name: "Virtual Fitness Coach", category: "HealthTech", score: 64, status: "Needs research", color: "orange" },
];



function App() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  // Show login page before authentication
if (!role) {
  if (showRegister) {
    return (
      <Register
        onRegister={(userData) => {
          alert("Account created successfully!");
          setRole("user");
        }}
        onBackToLogin={() => setShowRegister(false)}
      />
    );
  }

  return (
    <Login
      onLogin={setRole}
      onRegisterClick={() => setShowRegister(true)}
    />
  );
}

// Show admin dashboard
if (role === "admin") {
  return <AdminDashboard onLogout={() => setRole(null)} />;
}

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles size={23} /></div>
          <div>
            <h2>Firstcheck<span>.</span></h2>
            <p>STARTUP INTELLIGENCE</p>
          </div>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">A</div>
          <div className="workspace-text">
            <strong>My Workspace</strong>
            <small>Free Plan</small>
          </div>
          <ChevronDown size={16} />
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
              {label === "My Ideas" && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>

        <p className="nav-heading tools-heading">PREFERENCES</p>
        <nav className="navigation">
          <button className="nav-item" onClick={() => setActive("Subscription")}>
            <CreditCard size={19} /><span>Subscription</span>
          </button>
          <button className="nav-item" onClick={() => setActive("Settings")}>
            <Settings size={19} /><span>Settings</span>
          </button>
        </nav>

        <div className="upgrade-card">
          <div className="upgrade-icon"><Zap size={19} /></div>
          <h3>Unlock your potential</h3>
          <p>Get deeper insights and unlimited market research.</p>
          <button onClick={() => setActive("Subscription")}>Explore Premium <ArrowUpRight size={15} /></button>
        </div>

        <div className="profile">
          <div className="profile-avatar">A</div>
          <div><strong>Avani Rathore</strong><small>Founder</small></div>
          <MoreHorizontal size={20} />
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          <div className="top-actions">
            <button className="icon-button notification"><Bell size={19} /><i /></button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          {active === "Market Research" ? (
            <MarketResearch />
          ) : active === "My Ideas" ? (
            <MyIdeas onNewIdea={() => setActive("New Idea")} />
          ) : active === "Competitors" ? (
            <Competitors />
            ) : active === "Analytics" ? (
  <Analytics />
             ) : active === "User Profile" ? (
  <UserProfile />
  ) : active === "Reports" ? (
  <Reports />
   ): active === "Subscription" ? (
  <Subscription />
    ): active === "Settings" ? (
  <SettingsPage />

): active === "New Idea" ? (
            <NewIdea onBack={() => setActive("Overview")} />
                            ) : (
            <>
              <section className="welcome-row">
            <div>
              <div className="eyebrow"><Sparkles size={14} /> YOUR STARTUP COMMAND CENTER</div>
              <h1>Good afternoon, Avani <span>✦</span></h1>
              <p>Here's what's happening with your startup ideas today.</p>
            </div>
            <button className="primary-button" onClick={() => setActive("New Idea")}>
              <Plus size={18} /> Validate a new idea
            </button>
          </section>

          <section className="insight-banner">
            <div className="banner-symbol"><Sparkles size={23} /></div>
            <div className="banner-copy">
              <span>YOUR WEEKLY INSIGHT</span>
              <h3>Great ideas start with informed decisions.</h3>
              <p>Explore market signals and discover opportunities before your competitors do.</p>
            </div>
            <button onClick={() => setActive("Market Research")}>Explore insights <ArrowUpRight size={16} /></button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
             <span>Total Ideas</span><div className="stat-icon purple"><Lightbulb /></div></div>
              <h2>12</h2>
              <div className="stat-foot"><span className="positive"><ArrowUpRight size={15} /> 20%</span> vs. last month</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Validated Ideas</span><div className="stat-icon green"><Target /></div></div>
              <h2>08</h2>
              <div className="stat-foot"><span className="positive"><ArrowUpRight size={15} /> 12.5%</span> vs. last month</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Market Opportunities</span><div className="stat-icon orange"><TrendingUp /></div></div>
              <h2>24</h2>
              <div className="stat-foot"><span className="positive"><ArrowUpRight size={15} /> 8.2%</span> vs. last month</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Competitors Tracked</span><div className="stat-icon blue"><Users /></div></div>
              <h2>36</h2>
              <div className="stat-foot"><span className="negative"><ArrowDownRight size={15} /> 2.4%</span> vs. last month</div>
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="panel chart-panel">
              <div className="panel-header">
                <div><h3>Market demand overview</h3><p>Track demand and competition trends</p></div>
                <button className="period-button">Last 12 months <ChevronDown size={15} /></button>
              </div>
              <div className="chart-legend">
                <span><i className="legend-demand" /> Market demand</span>
                <span><i className="legend-competition" /> Competition</span>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="demandFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7963ed" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#7963ed" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="competitionFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#35b9ad" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#35b9ad" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f5" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#969caf", fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#969caf", fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="demand" stroke="#7963ed" strokeWidth={2.5} fill="url(#demandFill)" />
                    <Area type="monotone" dataKey="competition" stroke="#35b9ad" strokeWidth={2.5} fill="url(#competitionFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel opportunity-panel">
              <div className="panel-header">
                <div><h3>Opportunity score</h3><p>Overall market potential</p></div>
                <button className="more-button"><MoreHorizontal /></button>
              </div>
              <div className="score-ring">
                <div className="score-inner"><strong>78</strong><span>/ 100</span></div>
              </div>
              <div className="score-label"><span /> Strong opportunity</div>
              <p className="score-description">Your ideas show promising market potential based on current sample indicators.</p>
              <button className="text-button" onClick={() => setActive("Analytics")}>View detailed analysis <ArrowUpRight size={15} /></button>
            </div>
          </section>

          <section className="panel ideas-panel">
            <div className="panel-header">
              <div><h3>Recent startup ideas</h3><p>Keep track of your validation journey</p></div>
              <button className="view-all" onClick={() => setActive("My Ideas")}>View all ideas <ArrowUpRight size={15} /></button>
            </div>
            <div className="ideas-table-wrap">
              <table>
                <thead><tr><th>STARTUP IDEA</th><th>CATEGORY</th><th>VALIDATION SCORE</th><th>STATUS</th><th /></tr></thead>
                <tbody>
                  {ideas.map((idea) => (
                    <tr key={idea.name}>
                      <td><strong>{idea.name}</strong></td>
                      <td>{idea.category}</td>
                      <td><div className="score-cell"><div className="mini-progress"><i style={{ width: `${idea.score}%` }} /></div><strong>{idea.score}</strong></div></td>
                      <td><span className={`status ${idea.color}`}>{idea.status}</span></td>
                      <td><button className="more-button"><MoreHorizontal /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>© 2026 FirstCheck. Startup intelligence, made simple.</span>
            <span>Dashboard data shown is illustrative sample data.</span>
                    </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
