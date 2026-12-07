
import "./Competitors.css";
import { useState } from "react";
import { Search, Users, TrendingUp, Target } from "lucide-react";

const competitors = [
  {
    name: "FinWise",
    category: "Personal Finance",
    strength: "AI budgeting",
    pricing: "Freemium",
    rating: "4.7"
  },
  {
    name: "MoneyMate",
    category: "Financial Planning",
    strength: "Expense tracking",
    pricing: "₹299/month",
    rating: "4.4"
  },
  {
    name: "WealthTrack",
    category: "Investment",
    strength: "Investment insights",
    pricing: "₹499/month",
    rating: "4.5"
  }
];

export default function Competitors() {
  const [search, setSearch] = useState("");

  const filtered = competitors.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="competitors-page">
      <div className="eyebrow">COMPETITIVE INTELLIGENCE</div>
      <h1>Competitor Analysis</h1>
      <p className="competitors-description">
        Discover competitors, compare their strengths and identify market gaps.
      </p>

      <div className="competitor-summary-grid">
        <div className="competitor-stat-card">
          <Users size={22} />
          <h2>03</h2>
          <span>Competitors tracked</span>
        </div>

        <div className="competitor-stat-card">
          <TrendingUp size={22} />
          <h2>04</h2>
          <span>Market opportunities</span>
        </div>

        <div className="competitor-stat-card">
          <Target size={22} />
          <h2>02</h2>
          <span>Potential market gaps</span>
        </div>
      </div>

      <div className="panel competitor-panel">
        <h3>Tracked Competitors</h3>

        <div className="competitor-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search competitors..."
          />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="competitor-table">
            <thead>
              <tr>
                <th>COMPETITOR</th>
                <th>CATEGORY</th>
                <th>MAIN STRENGTH</th>
                <th>PRICING</th>
                <th>RATING</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((item) => (
                <tr key={item.name}>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.category}</td>
                  <td>{item.strength}</td>
                  <td>{item.pricing}</td>
                  <td>⭐ {item.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="competitor-empty">No competitors found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
