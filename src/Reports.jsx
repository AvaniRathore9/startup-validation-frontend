import "./Reports.css";
import { useEffect, useState } from "react";
import {
  FileText,
  Search,
  TrendingUp,
  Eye,
  Plus,
  Trash2,
  Loader2,
  Download,
} from "lucide-react";
import { api } from "./api/client.js";

export default function Reports({ ideas = [] }) {
  const [reports, setReports] = useState([]);
  const [selectedIdeaId, setSelectedIdeaId] = useState("");
  const [targetCity, setTargetCity] = useState("Bhopal");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [activeReport, setActiveReport] = useState(null);

  const loadReports = async () => {
    setLoading(true);
    try {
      const list = await api.listReports();
      setReports(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .listReports()
      .then((list) => {
        if (!cancelled) setReports(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load reports.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const extractCityFromLocation = (loc) => {
    if (!loc) return "Bhopal";
    const parts = loc.split(",").map((s) => s.trim()).filter((s) => s && !s.toUpperCase().startsWith("PIN"));
    return parts.length >= 2 ? parts[1] : (parts[0] || "Bhopal");
  };

  const effectiveIdeaId = selectedIdeaId || (ideas[0] ? String(ideas[0].id) : "");

  const handleGenerate = async () => {
    setError("");
    if (!effectiveIdeaId && !targetCity.trim()) {
      setError("Select a startup idea or enter a city.");
      return;
    }
    setGenerating(true);
    try {
      const chosen = ideas.find((i) => String(i.id) === effectiveIdeaId);
      const res = await api.generateReport({
        ideaId: chosen ? chosen.id : undefined,
        ideaName: chosen ? chosen.name : "Startup Market Validation",
        category: chosen ? chosen.category : "Startup",
        targetCity: targetCity.trim() || extractCityFromLocation(chosen?.location),
        latitude: chosen?.latitude ?? undefined,
        longitude: chosen?.longitude ?? undefined,
        radiusKm: 2,
      });
      await loadReports();
      setActiveReport({ structuredReport: res, title: res.reportTitle, id: res.reportId });
    } catch (err) {
      setError(err.message || "Could not generate report.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async (reportId) => {
    setError("");
    try {
      const response = await fetch(`/api/reports/${reportId}/download?format=pdf`, {
        credentials: "include",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || "PDF export is a Premium feature (Coming Soon).");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `firstcheck-report-${reportId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "PDF export unavailable.");
    }
  };

  const handleView = async (id) => {
    setError("");
    try {
      const full = await api.getReport(id);
      setActiveReport(full);
    } catch (err) {
      setError(err.message || "Could not load report details.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await api.deleteReport(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (activeReport?.id === id) setActiveReport(null);
    } catch (err) {
      setError(err.message || "Could not delete report.");
    }
  };

  const filteredReports = reports.filter((r) =>
    !search.trim() || (r.title && r.title.toLowerCase().includes(search.trim().toLowerCase()))
  );

  return (
    <div className="reports-page">
      <div className="eyebrow">REPORT CENTER</div>
      <h1 className="reports-title">Reports</h1>
      <p className="reports-subtitle">
        Generate and review real market & 2 km competitor validation reports saved in TiDB.
      </p>

      <div className="panel" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <select
            value={effectiveIdeaId}
            onChange={(e) => {
              setSelectedIdeaId(e.target.value);
              const chosen = ideas.find((i) => String(i.id) === e.target.value);
              if (chosen?.location) setTargetCity(extractCityFromLocation(chosen.location));
            }}
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e0e3ed", minWidth: 220 }}
          >
            <option value="">-- Custom / General Report --</option>
            {ideas.map((i) => (
              <option key={i.id} value={String(i.id)}>
                {i.name} ({i.category})
              </option>
            ))}
          </select>

          <input
            value={targetCity}
            onChange={(e) => setTargetCity(e.target.value)}
            placeholder="Target city (e.g. Bhopal, Indore)"
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e0e3ed", minWidth: 180 }}
          />

          <button className="primary-button" onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 size={16} /> : <Plus size={16} />}
            {generating ? "Generating live report..." : "Generate Live Report (2 km)"}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: 10, color: "#b91c1c", fontSize: 13 }}>{error}</div>
        )}
      </div>

      <div className="reports-stats-grid">
        <div className="stat-card">
          <FileText size={22} />
          <h2>{reports.length}</h2>
          <span>Total reports</span>
        </div>

        <div className="stat-card">
          <TrendingUp size={22} />
          <h2>
            {reports.length
              ? Math.round(
                  reports.reduce((acc, r) => acc + Number(r.opportunityScore || 0), 0) /
                    reports.length
                )
              : "—"}
          </h2>
          <span>Avg opportunity score</span>
        </div>

        <div className="stat-card">
          <FileText size={22} />
          <h2>{reports.reduce((acc, r) => acc + Number(r.competitorCount || 0), 0)}</h2>
          <span>Real competitors analyzed</span>
        </div>
      </div>

      {activeReport?.structuredReport && (
        <div className="panel" style={{ padding: 22, marginTop: 20, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>{activeReport.structuredReport.reportTitle || activeReport.title}</h3>
              <p style={{ fontSize: 13, color: "#6b7085", marginTop: 4 }}>
                {activeReport.structuredReport.targetGeography} · Opportunity Score:{" "}
                <strong>{activeReport.structuredReport.finalAssessment?.opportunityScore ?? "—"}/100</strong>
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="report-view-button"
                onClick={() => handleDownloadPdf(activeReport.id)}
              >
                <Download size={14} /> PDF
              </button>
              <button className="report-view-button" onClick={() => setActiveReport(null)}>
                Close
              </button>
            </div>
          </div>
          {activeReport.structuredReport.executiveSummary?.overallSummary && (
            <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 12 }}>
              {activeReport.structuredReport.executiveSummary.overallSummary}
            </p>
          )}
          <div style={{ marginTop: 12, fontSize: 13 }}>
            <strong>Discovered Competitors ({(activeReport.structuredReport.competitorDiscovery || []).length}):</strong>{" "}
            {(activeReport.structuredReport.competitorDiscovery || [])
              .slice(0, 8)
              .map((c) => c.name)
              .join(", ") || "None discovered in this query"}
          </div>
        </div>
      )}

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
          {loading ? (
            <p className="reports-empty">Loading reports...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>REPORT NAME</th>
                  <th>TARGET CITY</th>
                  <th>COMPETITORS</th>
                  <th>SCORE</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td><strong>{report.title}</strong></td>
                    <td>{report.targetCity || "India"}</td>
                    <td>{report.competitorCount ?? 0}</td>
                    <td>{report.opportunityScore != null ? `${report.opportunityScore}/100` : "—"}</td>
                    <td>
                      <span className="report-status">{report.status}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          className="report-view-button"
                          onClick={() => handleView(report.id)}
                        >
                          <Eye size={15} /> View
                        </button>
                        <button
                          className="report-view-button"
                          onClick={() => handleDelete(report.id)}
                          title="Delete report"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && filteredReports.length === 0 && (
            <p className="reports-empty">No reports yet. Click "Generate Live Report" above.</p>
          )}
        </div>
      </div>
    </div>
  );
}
