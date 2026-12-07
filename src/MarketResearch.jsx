
import "./MarketResearch.css";
import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Search,
  Users,
  Target,
  Lightbulb,
  ArrowUpRight,
  Sparkles
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";

const demandData = [
  { month: "Jan", demand: 35 },
  { month: "Feb", demand: 42 },
  { month: "Mar", demand: 39 },
  { month: "Apr", demand: 55 },
  { month: "May", demand: 62 },
  { month: "Jun", demand: 58 },
  { month: "Jul", demand: 72 },
  { month: "Aug", demand: 78 },
  { month: "Sep", demand: 73 },
  { month: "Oct", demand: 86 },
  { month: "Nov", demand: 91 },
  { month: "Dec", demand: 100 }
];

const audienceData = [
  { group: "18–24", interest: 75 },
  { group: "25–34", interest: 92 },
  { group: "35–44", interest: 68 },
  { group: "45–54", interest: 48 },
  { group: "55+", interest: 32 }
];

function MarketResearch() {
  const [keyword, setKeyword] = useState("");

  return (
    <div className="market-page">
      <div className="market-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> MARKET INTELLIGENCE
          </div>
          <h1>Market Research</h1>
          <p>Discover market trends, customer demand and growth opportunities.</p>
        </div>
      </div>

      <div className="market-search panel">
        <Search size={20} />
        <input
          placeholder="Enter a startup idea or industry to research..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button
          className="primary-button"
          onClick={() => alert(
            keyword.trim()
              ? "Live market research will be connected to the backend soon."
              : "Please enter an idea or industry first."
          )}
        >
          Research Market <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="market-stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Market Demand</span>
            <div className="stat-icon purple"><TrendingUp /></div>
          </div>
          <h2>82/100</h2>
          <div className="stat-foot">
            <span className="positive"><TrendingUp size={15} /> 12.8%</span>
            Sample growth indicator
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Customer Interest</span>
            <div className="stat-icon blue"><Users /></div>
          </div>
          <h2>76%</h2>
          <div className="stat-foot">Illustrative audience indicator</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Competition Level</span>
            <div className="stat-icon orange"><Target /></div>
          </div>
          <h2>Medium</h2>
          <div className="stat-foot">Sample competition assessment</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Growth Potential</span>
            <div className="stat-icon green"><Lightbulb /></div>
          </div>
          <h2>High</h2>
          <div className="stat-foot">Illustrative opportunity indicator</div>
        </div>
      </div>

      <div className="market-charts-grid">
        <div className="panel market-chart-panel">
          <div className="panel-header">
            <div>
              <h3>Market demand trends</h3>
              <p>Illustrative demand index over 12 months</p>
            </div>
            <span className="status green">Growing</span>
          </div>

          <div className="market-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={demandData}>
                <defs>
                  <linearGradient id="marketFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7963ed" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#7963ed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="demand"
                  stroke="#7963ed"
                  strokeWidth={3}
                  fill="url(#marketFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel market-chart-panel">
          <div className="panel-header">
            <div>
              <h3>Customer interest by age</h3>
              <p>Illustrative audience interest index</p>
            </div>
          </div>

          <div className="market-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={audienceData}>
                <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f5" />
                <XAxis dataKey="group" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="interest" fill="#7963ed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="panel market-opportunities">
        <div className="panel-header">
          <div>
            <h3>Potential market opportunities</h3>
            <p>Example opportunities to investigate further</p>
          </div>
        </div>

        <div className="opportunity-list">
          <div className="opportunity-item">
            <div className="opportunity-icon"><Users /></div>
            <div>
              <strong>Underserved customer segments</strong>
              <p>Investigate customer groups whose needs are not well served.</p>
            </div>
            <span className="status green">Opportunity</span>
          </div>

          <div className="opportunity-item">
            <div className="opportunity-icon"><TrendingUp /></div>
            <div>
              <strong>Growing market demand</strong>
              <p>Look for evidence of increasing interest in your target industry.</p>
            </div>
            <span className="status blue">Growth</span>
          </div>

          <div className="opportunity-item">
            <div className="opportunity-icon"><Lightbulb /></div>
            <div>
              <strong>Product differentiation</strong>
              <p>Explore features that existing competitors may be missing.</p>
            </div>
            <span className="status orange">Research</span>
          </div>
        </div>
      </div>

      <p className="market-disclaimer">
        Note: All figures and charts on this page are illustrative sample data,
        not verified market research. Live research will be integrated later.
      </p>
    </div>
  );
}

export default MarketResearch;

