
import "./Reports.css";
import { useState } from "react";
import {
  FileText,
  Search,
  Calendar,
  TrendingUp,
  Eye
} from "lucide-react";

const reports = [
  {
    id: 1,
    name: "AI Personal Finance Assistant",
    type: "Idea Validation",
    date: "04 Dec 2026",
    score: 87,
    status: "Completed"
  },
  {
    id: 2,
    name: "Smart Grocery Delivery",
    type: "Market Research",
    date: "02 Dec 2026",
    score: 72,
    status: "Completed"
  },
  {
    id: 3,
    name: "Virtual Fitness Coach",
    type: "Competitor Analysis",
    date: "01 Dec 2026",
    score: 64,
    status: "Completed"
  }
];

export default function Reports() {
  const [search, setSearch] = useState("");

  const filteredReports = reports.filter((report) =>
    report.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="reports-page">
      <div className="eyebrow">REPORT CENTER</div>

      <h1 className="reports-title">Reports</h1>

      <p className="reports-subtitle">
        View and manage your startup validation and market research reports.
      </p>

      <div className="reports-stats-grid">
        <div className="stat-card">
          <FileText size={22} />
          <h2>12</h2>
          <span>Total reports</span>
        </div>

        <div className="stat-card">
          <TrendingUp size={22} />
          <h2>08</h2>
          <span>Validation reports</span>
        </div>

        <div className="stat-card">
          <Calendar size={22} />
          <h2>04</h2>
          <span>This month</span>
        </div>
      </div>

      <div className="panel reports-panel">
        <h3>Generated Reports</h3>

        <div className="reports-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reports..."
          />
        </div>

        <div className="reports-table-wrap">
          <table>
            <thead>
              <tr>
                <th>REPORT NAME</th>
                <th>REPORT TYPE</th>
                <th>DATE</th>
                <th>SCORE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td><strong>{report.name}</strong></td>
                  <td>{report.type}</td>
                  <td>{report.date}</td>
                  <td>{report.score}/100</td>
                  <td>
                    <span className="report-status">{report.status}</span>
                  </td>
                  <td>
                    <button
                      className="report-view-button"
                      onClick={() =>
                        alert("PDF report generation will be connected later.")
                      }
                    >
                      <Eye size={15} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredReports.length === 0 && (
            <p className="reports-empty">No reports found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
