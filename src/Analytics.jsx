import "./Analytics.css";
import { useEffect, useState } from "react";
import {
  TrendingUp,
  Target,
  Lightbulb,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api } from "./api/client.js";
import { formatEnumLabel } from "./utils/textUtils.js";

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getAnalyticsSummary()
      .then((data) => setSummary(data))
      .catch((err) => setError(err.message || "Could not load analytics."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="eyebrow">PERFORMANCE OVERVIEW</div>
        <h1 className="analytics-title">Analytics</h1>
        <p className="analytics-subtitle">Loading live database analytics...</p>
      </div>
    );
  }

  const providerData = (summary?.researchByProvider || []).map((item) => ({
    ...item,
    label: formatEnumLabel(item.name),
  }));
  const businessData = (summary?.businessesByCategory || []).slice(0, 8);

  return (
    <div className="analytics-page">
      <div className="eyebrow">PERFORMANCE OVERVIEW</div>
      <h1 className="analytics-title">Analytics</h1>
      <p className="analytics-subtitle">
        Real counts from your MySQL database across ideas, market research items, and discovered local businesses.
      </p>

      {error && (
        <div style={{ color: "#b91c1c", marginBottom: 14, fontSize: 13 }}>{error}</div>
      )}

      <div className="analytics-stats-grid">
        <div className="stat-card">
          <div className="analytics-stat-icon purple"><Lightbulb /></div>
          <h2>{summary?.totalIdeas ?? 0}</h2>
          <span>Your startup ideas</span>
        </div>

        <div className="stat-card">
          <div className="analytics-stat-icon blue"><Target /></div>
          <h2>{summary?.averageScore != null ? `${summary.averageScore}%` : "—"}</h2>
          <span>Average validation score</span>
        </div>

        <div className="stat-card">
          <div className="analytics-stat-icon green"><TrendingUp /></div>
          <h2>{summary?.totalCompetitors ?? 0}</h2>
          <span>Local businesses discovered</span>
        </div>

        <div className="stat-card">
          <div className="analytics-stat-icon orange"><ChartNoAxesCombined /></div>
          <h2>{summary?.totalResearchItems ?? 0}</h2>
          <span>Market research signals saved</span>
        </div>
      </div>

      <div className="analytics-charts-grid">
        <div className="panel analytics-chart-panel">
          <h3>Research Signals by Source</h3>
          <p className="analytics-description">Live database distribution across public providers</p>
          <div className="analytics-chart">
            {providerData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={providerData} margin={{ bottom: 26 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" interval={0} angle={-18} textAnchor="end" height={58} tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: "#777", paddingTop: 40 }}>
                Run a Market Research or Competitor search to populate real source counts.
              </p>
            )}
          </div>
        </div>

        <div className="panel analytics-chart-panel">
          <h3>Discovered Local Businesses by Category</h3>
          <p className="analytics-description">Real OpenStreetMap entities persisted in MySQL</p>
          <div className="analytics-chart">
            {businessData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={businessData} margin={{ left: 26, bottom: 32 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" interval={0} angle={-20} textAnchor="end" height={72} tick={{ fontSize: 9.5 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: "#777", paddingTop: 40 }}>
                Add an idea or run a 2 km competitor scan to populate local category counts.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
