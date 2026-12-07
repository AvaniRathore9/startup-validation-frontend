
import "./Analytics.css";
import {
  TrendingUp,
  Target,
  Lightbulb,
  ChartNoAxesCombined,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const trendData = [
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
  { month: "Dec", demand: 100, competition: 66 }
];

const ideaData = [
  { name: "FinTech", score: 87 },
  { name: "E-commerce", score: 72 },
  { name: "HealthTech", score: 64 },
  { name: "EdTech", score: 78 }
];

export default function Analytics() {
  return (
    <div className="analytics-page">
      <div className="eyebrow">PERFORMANCE OVERVIEW</div>

      <h1 className="analytics-title">Analytics</h1>

      <p className="analytics-subtitle">
        Track your startup ideas, validation performance and market trends.
      </p>

      <div className="analytics-stats-grid">
        <div className="stat-card">
          <div className="analytics-stat-icon purple"><Lightbulb /></div>
          <h2>12</h2>
          <span>Total ideas analyzed</span>
          <p className="analytics-positive"><ArrowUpRight size={15} /> 20% this month</p>
        </div>

        <div className="stat-card">
          <div className="analytics-stat-icon blue"><Target /></div>
          <h2>78%</h2>
          <span>Average validation score</span>
          <p className="analytics-positive"><ArrowUpRight size={15} /> 8% improvement</p>
        </div>

        <div className="stat-card">
          <div className="analytics-stat-icon green"><TrendingUp /></div>
          <h2>08</h2>
          <span>High-potential ideas</span>
          <p className="analytics-positive"><ArrowUpRight size={15} /> 2 new ideas</p>
        </div>

        <div className="stat-card">
          <div className="analytics-stat-icon orange"><ChartNoAxesCombined /></div>
          <h2>24</h2>
          <span>Market insights</span>
          <p className="analytics-warning"><ArrowDownRight size={15} /> Sample data</p>
        </div>
      </div>

      <div className="analytics-charts-grid">
        <div className="panel analytics-chart-panel">
          <h3>Market Demand vs Competition</h3>
          <p className="analytics-description">Monthly market trend overview</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="demand" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
                <Area type="monotone" dataKey="competition" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.12} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel analytics-chart-panel">
          <h3>Validation Scores by Category</h3>
          <p className="analytics-description">Compare idea performance</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ideaData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="panel analytics-top-ideas">
        <h3>Top Performing Ideas</h3>

        {ideaData.map((idea) => (
          <div className="analytics-idea-row" key={idea.name}>
            <div>
              <strong>{idea.name}</strong>
              <p>Validation performance</p>
            </div>

            <strong className="analytics-score">{idea.score}/100</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
