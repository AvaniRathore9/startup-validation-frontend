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
  Share2,
  Navigation,
} from "lucide-react";
import { api } from "./api/client.js";
import { decodeHtmlEntities, formatEnumLabel } from "./utils/textUtils.js";
import { STARTUP_CATEGORIES, RADIUS_OPTIONS_KM } from "./constants/categories.js";

function parseSavedLocation(idea) {
  if (!idea?.location) return { loc: "", cityVal: "" };
  const parts = idea.location
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && !s.toUpperCase().startsWith("PIN"));
  if (parts.length >= 2) {
    return { loc: parts[0], cityVal: parts[1] };
  }
  return { loc: "", cityVal: parts[0] || "" };
}

export default function Reports({ ideas = [] }) {
  const [reports, setReports] = useState([]);
  const [selectedIdeaId, setSelectedIdeaId] = useState("");
  const [ideaName, setIdeaName] = useState("");
  const [category, setCategory] = useState(STARTUP_CATEGORIES[0]);
  const [pinCode, setPinCode] = useState("");
  const [locality, setLocality] = useState("");
  const [targetCity, setTargetCity] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [radiusKm, setRadiusKm] = useState(2);
  const [locating, setLocating] = useState(false);
  const [locationHint, setLocationHint] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [activeReport, setActiveReport] = useState(null);
  const [shareMsg, setShareMsg] = useState("");

  const handleDownloadFormat = async (reportId, format = "pdf") => {
    setError("");
    try {
      const response = await fetch(`/api/reports/${reportId}/download?format=${format}`, {
        credentials: "include",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || `${format.toUpperCase()} export is a Premium feature.`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `firstcheck-report-${reportId}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Report export unavailable.");
    }
  };

  const handleShare = async (reportId) => {
    setError("");
    setShareMsg("");
    try {
      const res = await api.createReportShareLink(reportId);
      const fullUrl = `${window.location.origin}${res.sharePath}`;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl).catch(() => {});
      }
      setShareMsg(`Shareable link ready: ${fullUrl}`);
    } catch (err) {
      setError(err.message || "Unable to create share link.");
    }
  };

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

  const handleIdeaSelect = (e) => {
    const id = e.target.value;
    setSelectedIdeaId(id);
    setError("");
    setLocationHint("");
    if (!id) {
      setIdeaName("");
      setPinCode("");
      setLocality("");
      setTargetCity("");
      setLatitude(null);
      setLongitude(null);
      return;
    }
    const chosen = ideas.find((i) => String(i.id) === id);
    if (!chosen) return;
    const parsed = parseSavedLocation(chosen);
    setIdeaName(chosen.name || "");
    setCategory(chosen.category || STARTUP_CATEGORIES[0]);
    setPinCode(chosen.pinCode || "");
    setLocality(parsed.loc);
    setTargetCity(parsed.cityVal);
    setLatitude(chosen.latitude ?? null);
    setLongitude(chosen.longitude ?? null);
  };

  const handlePinInput = async (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPinCode(digits);
    setLatitude(null);
    setLongitude(null);
    setError("");
    if (digits.length === 6) {
      try {
        const info = await api.lookupPinCode(digits);
        const area =
          (Array.isArray(info.localities) && info.localities[0]) ||
          info.postOffice ||
          info.locality ||
          "";
        const dist = info.district || "";
        if (String(info.status).toLowerCase() !== "success" || (!area && !dist)) {
          setLocationHint("");
          setError(info.message || `PIN code ${digits} was not found in India Post.`);
          return;
        }
        if (area) setLocality(area);
        if (dist) setTargetCity(dist);
        setLocationHint(`PIN ${digits}: ${[area, dist, info.state].filter(Boolean).join(", ")}`);
      } catch (err) {
        setLocationHint("");
        setError(err.message || `Invalid PIN code ${digits}`);
      }
    } else {
      setLocationHint("");
    }
  };

  const handleDetectGps = () => {
    setError("");
    setLocationHint("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser. Enter a 6-digit PIN code or city.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lon = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lon);
        try {
          const rev = await api.reverseGeocode(lat, lon, Number(radiusKm) || 2);
          if (rev.locality) setLocality(rev.locality);
          if (rev.city || rev.district) setTargetCity(rev.city || rev.district);
          if (rev.pinCode) setPinCode(rev.pinCode);
          setLocationHint(`GPS active: ${rev.displayName || `${lat}, ${lon}`}`);
        } catch {
          setLocationHint(`GPS coordinates: ${lat}, ${lon}`);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError("Could not access GPS location. Enter a 6-digit PIN code or city instead.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleGenerate = async () => {
    setError("");
    const chosen = selectedIdeaId ? ideas.find((i) => String(i.id) === selectedIdeaId) : null;
    const hasGps = latitude != null && longitude != null;
    const hasPin = /^\d{6}$/.test(pinCode.trim());
    const cleanCity = targetCity.trim();
    const cleanLocality = locality.trim();

    if (!hasGps && !hasPin && !cleanCity && !cleanLocality) {
      setError("Please detect your GPS location, enter a 6-digit PIN code, or enter a city/area.");
      return;
    }

    const finalIdeaName = ideaName.trim() || chosen?.name || category;
    const finalCategory = category || chosen?.category || STARTUP_CATEGORIES[0];
    const finalCity = cleanCity || cleanLocality || (chosen ? parseSavedLocation(chosen).cityVal : "Jaipur");

    setGenerating(true);
    try {
      const res = await api.generateReport({
        ideaId: chosen ? chosen.id : undefined,
        ideaName: finalIdeaName,
        category: finalCategory,
        description: chosen?.description || `${finalIdeaName} (${finalCategory}) in ${[cleanLocality, finalCity].filter(Boolean).join(", ")}`,
        targetCity: finalCity,
        latitude: latitude ?? undefined,
        longitude: longitude ?? undefined,
        radiusKm: Number(radiusKm) || 2,
      });
      await loadReports();
      setActiveReport({
        structuredReport: res,
        title: res.reportTitle || `${finalIdeaName} — Market & Competitor Intelligence`,
        id: res.reportId ?? res.id,
        targetCity: finalCity,
        opportunityScore: res.finalAssessment?.opportunityScore,
      });
    } catch (err) {
      setError(err.message || "Could not generate report.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async (reportId) => handleDownloadFormat(reportId, "pdf");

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
        Generate and review real market &amp; 2 km competitor validation reports saved in MySQL.
      </p>

      <div className="panel reports-generate-card">
        <div className="reports-controls-grid">
          {ideas.length > 0 && (
            <div className="reports-field">
              <label>Saved Startup Idea</label>
              <select value={selectedIdeaId} onChange={handleIdeaSelect}>
                <option value="">-- Or enter custom idea --</option>
                {ideas.map((i) => (
                  <option key={i.id} value={String(i.id)}>
                    {i.name} ({i.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="reports-field">
            <label>Startup Idea / Keyword</label>
            <input
              value={ideaName}
              onChange={(e) => setIdeaName(e.target.value)}
              placeholder="e.g. Organic Cafe, Fitness App, Kirana Delivery"
            />
          </div>

          <div className="reports-field">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {STARTUP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="reports-field">
            <label>6-Digit PIN Code</label>
            <input
              inputMode="numeric"
              maxLength={6}
              value={pinCode}
              onChange={handlePinInput}
              placeholder="e.g. 462001"
            />
          </div>

          <div className="reports-field">
            <label>Area / Locality</label>
            <input
              value={locality}
              onChange={(e) => {
                setLocality(e.target.value);
                setLatitude(null);
                setLongitude(null);
              }}
              placeholder="e.g. Arera Colony, Malviya Nagar"
            />
          </div>

          <div className="reports-field">
            <label>City</label>
            <input
              value={targetCity}
              onChange={(e) => {
                setTargetCity(e.target.value);
                setLatitude(null);
                setLongitude(null);
              }}
              placeholder="e.g. Bhopal, Jaipur, Indore"
            />
          </div>

          <div className="reports-field">
            <label>Search Radius (km)</label>
            <select value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))}>
              {RADIUS_OPTIONS_KM.map((r) => (
                <option key={r} value={r}>
                  {r} km
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="reports-controls-actions">
          <button
            type="button"
            className="report-view-button"
            onClick={handleDetectGps}
            disabled={locating || generating}
          >
            {locating ? <Loader2 size={15} className="spin" /> : <Navigation size={15} />}
            {locating ? "Detecting GPS..." : "Use My Location (GPS)"}
          </button>

          <button
            type="button"
            className="primary-button reports-generate-btn"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? <Loader2 size={16} className="spin" /> : <Plus size={16} />}
            {generating ? "Generating live report..." : `Generate Live Report (${radiusKm} km)`}
          </button>
        </div>

        {locationHint && (
          <div style={{ marginTop: 10, color: "#065f46", fontSize: 13 }} data-no-translate="true">
            {locationHint}
          </div>
        )}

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

      {activeReport?.structuredReport && (() => {
        const sr = activeReport.structuredReport;
        const exec = sr.executiveSummary || {};
        const market = sr.marketOverview || {};
        const competitors = Array.isArray(sr.competitorDiscovery) ? sr.competitorDiscovery : [];
        const top2 = Array.isArray(sr.topCompetitors) ? sr.topCompetitors : [];
        const swot = sr.swotAnalysis || null;
        const opps = Array.isArray(sr.marketOpportunities) ? sr.marketOpportunities : [];
        const recs = sr.recommendations || null;
        const finalAssess = sr.finalAssessment || {};
        const sources = Array.isArray(sr.sourcesAndReferences) ? sr.sourcesAndReferences : [];

        return (
          <div className="panel report-viewer-panel">
            <div className="report-viewer-head">
              <div>
                <h3 style={{ margin: 0 }}>{decodeHtmlEntities(sr.reportTitle || activeReport.title)}</h3>
                <p style={{ fontSize: 13, color: "#6b7085", marginTop: 4 }}>
                  {sr.targetGeography || activeReport.targetCity || "India"} · Opportunity Score:{" "}
                  <strong>{finalAssess.opportunityScore ?? activeReport.opportunityScore ?? "—"}/100</strong>
                  {sr.aiProvider ? ` · Analysis: ${formatEnumLabel(sr.aiProvider)}` : ""}
                </p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="report-view-button"
                  onClick={() => handleDownloadPdf(activeReport.id)}
                >
                  <Download size={14} /> PDF
                </button>
                <button
                  type="button"
                  className="report-view-button"
                  onClick={() => handleDownloadFormat(activeReport.id, "md")}
                >
                  <Download size={14} /> Markdown
                </button>
                <button
                  type="button"
                  className="report-view-button"
                  onClick={() => handleShare(activeReport.id)}
                >
                  <Share2 size={14} /> Share
                </button>
                <button className="report-view-button" onClick={() => { setActiveReport(null); setShareMsg(""); }}>
                  Close
                </button>
              </div>
            </div>

            {shareMsg && (
              <div className="report-share-banner" data-no-translate="true">{shareMsg}</div>
            )}

            <div className="report-section-block">
              <h4>1. Executive Summary</h4>
              {exec.overallSummary && <p>{decodeHtmlEntities(exec.overallSummary)}</p>}
              {Array.isArray(exec.keyFindings) && exec.keyFindings.length > 0 && (
                <ul>
                  {exec.keyFindings.map((f, i) => <li key={i}>{decodeHtmlEntities(f)}</li>)}
                </ul>
              )}
            </div>

            {(market.industryOverview || market.demandSummary || market.trends) && (
              <div className="report-section-block">
                <h4>2. Market Overview</h4>
                {market.industryOverview && <p>{decodeHtmlEntities(market.industryOverview)}</p>}
                {market.demandSummary && <p><strong>Demand:</strong> {decodeHtmlEntities(market.demandSummary)}</p>}
                {Array.isArray(market.trends) && market.trends.length > 0 && (
                  <ul>
                    {market.trends.slice(0, 5).map((t, i) => <li key={i}>{decodeHtmlEntities(t)}</li>)}
                  </ul>
                )}
              </div>
            )}

            <div className="report-section-block">
              <h4>3. Discovered Competitors ({competitors.length})</h4>
              {competitors.length === 0 ? (
                <p>No direct competitors were discovered for this query.</p>
              ) : (
                <div className="report-mini-table-wrap">
                  <table className="report-mini-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Rating</th>
                        <th>Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {competitors.map((c, idx) => (
                        <tr key={c.id || idx}>
                          <td data-no-translate="true"><strong>{decodeHtmlEntities(c.name)}</strong></td>
                          <td>{decodeHtmlEntities(c.industry || c.competitorType || "—")}</td>
                          <td>{decodeHtmlEntities(c.location || "India")}</td>
                          <td>{c.rating != null ? `${Number(c.rating).toFixed(1)}/5` : "Unavailable"}</td>
                          <td>
                            {c.sourceUrl ? (
                              <a href={c.sourceUrl} target="_blank" rel="noreferrer">
                                {formatEnumLabel(c.sourceProvider)}
                              </a>
                            ) : (
                              formatEnumLabel(c.sourceProvider)
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {top2.length > 0 && (
              <div className="report-section-block">
                <h4>4. Top Competitor Profiles</h4>
                <div className="report-two-col">
                  {top2.map((tp, idx) => (
                    <div className="report-sub-card" key={idx}>
                      <h5 data-no-translate="true">#{tp.rank || idx + 1} {decodeHtmlEntities(tp.name)}</h5>
                      {tp.description && <p>{decodeHtmlEntities(tp.description).slice(0, 200)}</p>}
                      <p><strong>Model:</strong> {tp.businessModel || "Data not available"}</p>
                      <p><strong>Pricing:</strong> {tp.pricing?.summary || tp.pricing?.subscriptionPrice || "Data not available"}</p>
                      <p>
                        <strong>Rating:</strong>{" "}
                        {tp.ratings?.averageRating != null
                          ? `${Number(tp.ratings.averageRating).toFixed(1)}/5 (${tp.ratings.reviewCount ?? 0} reviews)`
                          : "Rating unavailable"}
                      </p>
                      {Array.isArray(tp.verifiedStrengths) && tp.verifiedStrengths.length > 0 && (
                        <div>
                          <strong>Pros:</strong>
                          <ul>
                            {tp.verifiedStrengths.slice(0, 3).map((s, i) => (
                              <li key={i}>{decodeHtmlEntities(s.point || s)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(tp.verifiedWeaknesses) && tp.verifiedWeaknesses.length > 0 && (
                        <div>
                          <strong>Cons:</strong>
                          <ul>
                            {tp.verifiedWeaknesses.slice(0, 3).map((w, i) => (
                              <li key={i}>{decodeHtmlEntities(w.point || w)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {opps.length > 0 && (
              <div className="report-section-block">
                <h4>5. Market Gaps &amp; Opportunities</h4>
                <ul>
                  {opps.slice(0, 6).map((op, i) => (
                    <li key={i}>
                      <strong>{decodeHtmlEntities(op.title || op.opportunity || `Opportunity ${i + 1}`)}:</strong>{" "}
                      {decodeHtmlEntities(op.description || op.evidence || "")}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {swot && (
              <div className="report-section-block">
                <h4>6. SWOT Analysis <span className="report-ai-tag">AI-Assisted Estimate</span></h4>
                <div className="report-two-col">
                  <div className="report-sub-card">
                    <h5>Strengths</h5>
                    <ul>{(swot.strengths || []).map((x, i) => <li key={i}>{decodeHtmlEntities(x)}</li>)}</ul>
                  </div>
                  <div className="report-sub-card">
                    <h5>Weaknesses</h5>
                    <ul>{(swot.weaknesses || []).map((x, i) => <li key={i}>{decodeHtmlEntities(x)}</li>)}</ul>
                  </div>
                  <div className="report-sub-card">
                    <h5>Opportunities</h5>
                    <ul>{(swot.opportunities || []).map((x, i) => <li key={i}>{decodeHtmlEntities(x)}</li>)}</ul>
                  </div>
                  <div className="report-sub-card">
                    <h5>Threats</h5>
                    <ul>{(swot.threats || []).map((x, i) => <li key={i}>{decodeHtmlEntities(x)}</li>)}</ul>
                  </div>
                </div>
              </div>
            )}

            {recs && (
              <div className="report-section-block">
                <h4>7. Recommendations &amp; Next Steps</h4>
                {recs.suggestedTargetAudience && <p><strong>Target Audience:</strong> {decodeHtmlEntities(recs.suggestedTargetAudience)}</p>}
                {recs.pricingStrategy && <p><strong>Pricing Strategy:</strong> {decodeHtmlEntities(recs.pricingStrategy)}</p>}
                {recs.differentiationStrategy && <p><strong>Differentiation:</strong> {decodeHtmlEntities(recs.differentiationStrategy)}</p>}
                {Array.isArray(recs.nextValidationSteps) && recs.nextValidationSteps.length > 0 && (
                  <ul>
                    {recs.nextValidationSteps.map((step, i) => <li key={i}>{decodeHtmlEntities(step)}</li>)}
                  </ul>
                )}
              </div>
            )}

            {(finalAssess.overallRecommendation || finalAssess.scoreMethodology) && (
              <div className="report-section-block">
                <h4>8. Final Assessment</h4>
                {finalAssess.overallRecommendation && <p>{decodeHtmlEntities(finalAssess.overallRecommendation)}</p>}
                {finalAssess.scoreMethodology && (
                  <p style={{ fontSize: 12, color: "#6b7085" }}>
                    <strong>Score note:</strong> {decodeHtmlEntities(finalAssess.scoreMethodology)}
                  </p>
                )}
              </div>
            )}

            {sources.length > 0 && (
              <div className="report-section-block">
                <h4>9. Sources &amp; References ({sources.length})</h4>
                <ul>
                  {sources.slice(0, 10).map((src, i) => (
                    <li key={i}>
                      {formatEnumLabel(src.provider || src.sourceName || "Source")} —{" "}
                      {src.url ? (
                        <a href={src.url} target="_blank" rel="noreferrer">{decodeHtmlEntities(src.title || src.url)}</a>
                      ) : (
                        decodeHtmlEntities(src.title || "")
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })()}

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
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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
