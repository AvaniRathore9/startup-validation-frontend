import "./Competitors.css";
import { useEffect, useState } from "react";
import {
  Search,
  Users,
  Globe,
  Newspaper,
  Clock,
  Navigation,
  RefreshCw,
  ExternalLink,
  MapPin,
  Loader2,
} from "lucide-react";
import { api } from "./api/client.js";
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

export default function Competitors({ initialIdea, initialLiveData, ideas = [] }) {
  const initialParsed = parseSavedLocation(initialIdea);
  const [selectedIdeaId, setSelectedIdeaId] = useState(initialIdea?.id ? String(initialIdea.id) : "");
  const [ideaName, setIdeaName] = useState(initialIdea?.name || "");
  const [category, setCategory] = useState(initialIdea?.category || STARTUP_CATEGORIES[0]);
  const [pinCode, setPinCode] = useState(initialIdea?.pinCode || "");
  const [locality, setLocality] = useState(initialParsed.loc);
  const [city, setCity] = useState(initialParsed.cityVal);
  const [latitude, setLatitude] = useState(initialIdea?.latitude ?? null);
  const [longitude, setLongitude] = useState(initialIdea?.longitude ?? null);
  const [radiusKm, setRadiusKm] = useState(initialLiveData?.radiusKm || 2);

  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(Boolean(initialIdea && !initialLiveData));
  const [error, setError] = useState("");
  const [locationHint, setLocationHint] = useState("");
  const [data, setData] = useState(initialLiveData || null);
  const [activeTab, setActiveTab] = useState("offline");
  const [searchFilter, setSearchFilter] = useState("");

  const runSearch = async (forceRefresh = false, overridePayload = null) => {
    setError("");
    const payload = overridePayload || {
      ideaId: selectedIdeaId ? Number(selectedIdeaId) : undefined,
      ideaName: ideaName.trim() || category,
      category,
      latitude,
      longitude,
      pinCode: /^\d{6}$/.test(pinCode.trim()) ? pinCode.trim() : undefined,
      locality: locality.trim() || undefined,
      city: city.trim() || undefined,
      radiusKm: Number(radiusKm) || 2,
      includeAllNearbyIfEmpty: true,
      forceRefresh,
    };

    const hasLocation =
      (payload.latitude != null && payload.longitude != null) ||
      Boolean(payload.pinCode) ||
      Boolean(payload.city) ||
      Boolean(payload.locality);

    if (!hasLocation) {
      setError("Please detect your GPS location, enter a 6-digit PIN code, or enter a city/area.");
      return;
    }
    if (!payload.ideaName && !payload.category) {
      setError("Please enter a startup idea or select a category.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.searchLiveCompetitors(payload);
      setData(res);
    } catch (err) {
      setError(err.message || "Live competitor scan failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialIdea || initialLiveData) {
      return;
    }
    let cancelled = false;
    const parsed = parseSavedLocation(initialIdea);
    api
      .searchLiveCompetitors({
        ideaId: initialIdea.id,
        ideaName: initialIdea.name,
        category: initialIdea.category,
        description: initialIdea.description,
        latitude: initialIdea.latitude,
        longitude: initialIdea.longitude,
        pinCode: initialIdea.pinCode || undefined,
        locality: parsed.loc || undefined,
        city: parsed.cityVal || undefined,
        radiusKm: 2,
        includeAllNearbyIfEmpty: true,
        forceRefresh: false,
      })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Live competitor scan failed.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialIdea, initialLiveData]);

  const handleIdeaSelect = (e) => {
    const id = e.target.value;
    setSelectedIdeaId(id);
    const chosen = ideas.find((i) => String(i.id) === id);
    if (!chosen) return;
    const parsed = parseSavedLocation(chosen);
    setIdeaName(chosen.name || "");
    setCategory(chosen.category || STARTUP_CATEGORIES[0]);
    setPinCode(chosen.pinCode || "");
    setLatitude(chosen.latitude ?? null);
    setLongitude(chosen.longitude ?? null);
    setCity(parsed.cityVal);
    setLocality(parsed.loc);
    setLocationHint("");

    if (chosen.latitude != null || chosen.pinCode || parsed.cityVal) {
      runSearch(false, {
        ideaId: chosen.id,
        ideaName: chosen.name,
        category: chosen.category,
        description: chosen.description,
        latitude: chosen.latitude,
        longitude: chosen.longitude,
        pinCode: chosen.pinCode || undefined,
        locality: parsed.loc || undefined,
        city: parsed.cityVal || undefined,
        radiusKm: Number(radiusKm) || 2,
      });
    }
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
        if (dist) setCity(dist);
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
          if (rev.city || rev.district) setCity(rev.city || rev.district);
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

  const q = searchFilter.trim().toLowerCase();
  const offlineList = (data?.offlineCompetitors || []).filter(
    (b) =>
      !q ||
      (b.name && b.name.toLowerCase().includes(q)) ||
      (b.categoryName && b.categoryName.toLowerCase().includes(q)) ||
      (b.address && b.address.toLowerCase().includes(q))
  );
  const onlineList = (data?.onlineCompetitors || []).filter(
    (item) =>
      !q ||
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q))
  );
  const newsList = (data?.marketNews || []).filter(
    (item) => !q || (item.title && item.title.toLowerCase().includes(q))
  );

  return (
    <div className="competitors-page">
      <div className="eyebrow">REAL-TIME COMPETITIVE INTELLIGENCE (100% FREE PUBLIC SOURCES)</div>
      <h1>Live Competitor Analysis</h1>
      <p className="competitors-description">
        Discover real offline businesses within {radiusKm} km (OpenStreetMap) alongside online India apps & news in real time.
      </p>

      <div className="competitor-controls-panel">
        <div className="competitor-controls-grid">
          {ideas.length > 0 && (
            <div className="competitor-field">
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

          <div className="competitor-field">
            <label>Startup Idea / Keyword</label>
            <input
              value={ideaName}
              onChange={(e) => setIdeaName(e.target.value)}
              placeholder="e.g. Organic Cafe, Fitness App, Kirana Delivery"
            />
          </div>

          <div className="competitor-field">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {STARTUP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="competitor-field">
            <label>6-Digit PIN Code</label>
            <input
              inputMode="numeric"
              maxLength={6}
              value={pinCode}
              onChange={handlePinInput}
              placeholder="e.g. 462011"
            />
          </div>

          <div className="competitor-field">
            <label>Area / Locality</label>
            <input
              value={locality}
              onChange={(e) => {
                setLocality(e.target.value);
                setLatitude(null);
                setLongitude(null);
              }}
              placeholder="e.g. MP Nagar, Vijay Nagar"
            />
          </div>

          <div className="competitor-field">
            <label>City & Radius</label>
            <div style={{ display: "flex", gap: 8, width: "100%" }}>
              <input
                style={{ flex: 1, minWidth: 0 }}
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setLatitude(null);
                  setLongitude(null);
                }}
                placeholder="e.g. Bhopal, Indore"
              />
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                style={{ width: 90, flexShrink: 0 }}
              >
                {RADIUS_OPTIONS_KM.map((km) => (
                  <option key={km} value={km}>
                    {km} km
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {locationHint && (
          <div
            style={{
              marginTop: 12,
              padding: "8px 12px",
              borderRadius: 8,
              background: "#ecfdf5",
              color: "#065f46",
              fontSize: 12,
            }}
          >
            {locationHint}
          </div>
        )}

        {error && (
          <div
            style={{
              marginTop: 12,
              padding: "8px 12px",
              borderRadius: 8,
              background: "#fef2f2",
              color: "#b91c1c",
              fontSize: 12,
            }}
          >
            {error}
          </div>
        )}

        <div className="competitor-actions-row">
          <button
            type="button"
            className="gps-button"
            onClick={handleDetectGps}
            disabled={locating || loading}
          >
            {locating ? <Loader2 size={14} /> : <Navigation size={14} />}
            {locating ? "Detecting GPS..." : "Auto-Detect My GPS Location"}
          </button>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="primary-button"
              onClick={() => runSearch(false)}
              disabled={loading}
            >
              {loading ? <Loader2 size={15} /> : <Search size={15} />}
              {loading ? `Scanning ${radiusKm} km live...` : `Search Real Competitors (${radiusKm} km)`}
            </button>

            <button
              type="button"
              className="gps-button"
              onClick={() => runSearch(true)}
              disabled={loading}
              title="Bypass cache and query live public APIs right now"
            >
              <RefreshCw size={14} /> Refresh Live
            </button>
          </div>
        </div>
      </div>

      {data && (
        <>
          <div className="competitor-summary-grid">
            <div className="competitor-stat-card">
              <Users size={22} />
              <h2>{data.offlineCount}</h2>
              <span>Offline within {data.radiusKm} km</span>
            </div>

            <div className="competitor-stat-card">
              <Globe size={22} />
              <h2>{data.onlineCount}</h2>
              <span>Online Apps & Platforms (India)</span>
            </div>

            <div className="competitor-stat-card">
              <Clock size={22} />
              <h2>{(data.responseTimeMs / 1000).toFixed(2)}s</h2>
              <span>
                Real-time scan · {data.location?.city || data.location?.pinCode || "India"}
              </span>
            </div>
          </div>

          <div className="panel competitor-panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <div className="competitor-tabs" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className={`competitor-tab ${activeTab === "offline" ? "active" : ""}`}
                  onClick={() => setActiveTab("offline")}
                >
                  Offline ({data.radiusKm} km): {offlineList.length}
                </button>
                <button
                  type="button"
                  className={`competitor-tab ${activeTab === "online" ? "active" : ""}`}
                  onClick={() => setActiveTab("online")}
                >
                  Online Apps & Web: {onlineList.length}
                </button>
                <button
                  type="button"
                  className={`competitor-tab ${activeTab === "news" ? "active" : ""}`}
                  onClick={() => setActiveTab("news")}
                >
                  Market News: {newsList.length}
                </button>
              </div>

              <div style={{ fontSize: 12, color: "#6b7085", display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={14} />
                <span>{data.location?.displayName}</span>
              </div>
            </div>

            {data.broadenedToAllCategories && activeTab === "offline" && offlineList.length > 0 && (
              <div
                style={{
                  marginBottom: 14,
                  padding: "8px 12px",
                  borderRadius: 8,
                  background: "#fffbeb",
                  border: "1px solid #fde68a",
                  color: "#92400e",
                  fontSize: 12,
                }}
              >
                No exact <strong>{data.mappedOsmCategory}</strong> places were mapped in OpenStreetMap within{" "}
                {data.radiusKm} km here—showing real nearby mapped businesses in {data.radiusKm} km instead.
              </div>
            )}

            <div className="competitor-search">
              <Search size={18} />
              <input
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter discovered results..."
              />
            </div>

            {activeTab === "offline" && (
              <div style={{ overflowX: "auto" }}>
                <table className="competitor-table">
                  <thead>
                    <tr>
                      <th>BUSINESS NAME</th>
                      <th>CATEGORY</th>
                      <th>DISTANCE</th>
                      <th>ADDRESS</th>
                      <th>CONTACT / RATING</th>
                      <th>SOURCE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offlineList.map((b, idx) => (
                      <tr key={`${b.name}-${idx}`}>
                        <td>
                          <strong>{b.name}</strong>
                        </td>
                        <td>{b.categoryName || b.businessType || "Local Business"}</td>
                        <td>
                          <span className="competitor-badge green">
                            {b.distanceKm != null ? `${b.distanceKm} km` : "—"}
                          </span>
                        </td>
                        <td>{b.address || b.locality || b.city || "Address not mapped"}</td>
                        <td>
                          <div>{b.phone || "No phone in OSM"}</div>
                          <small style={{ color: "#888" }}>Rating: Not provided by OSM</small>
                        </td>
                        <td>
                          {b.sourceUrl ? (
                            <a href={b.sourceUrl} target="_blank" rel="noreferrer" style={{ color: "#6047ce" }}>
                              {b.sourceName || "OSM"} <ExternalLink size={12} />
                            </a>
                          ) : (
                            b.sourceName || "OSM"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {offlineList.length === 0 && (
                  <p className="competitor-empty">
                    No mapped OpenStreetMap businesses found within {data.radiusKm} km. Try expanding radius to 3 km or 5 km, or click Refresh Live.
                  </p>
                )}
              </div>
            )}

            {activeTab === "online" && (
              <div style={{ overflowX: "auto" }}>
                <table className="competitor-table">
                  <thead>
                    <tr>
                      <th>COMPETITOR / PLATFORM</th>
                      <th>SOURCE</th>
                      <th>CATEGORY</th>
                      <th>PRICE</th>
                      <th>RATING</th>
                      <th>LINK</th>
                    </tr>
                  </thead>
                  <tbody>
                    {onlineList.map((item, idx) => {
                      const meta = item.sourceMetadata || {};
                      return (
                        <tr key={`${item.title}-${idx}`}>
                          <td>
                            <strong>{item.title}</strong>
                            {item.description && (
                              <div style={{ fontSize: 12, color: "#777", marginTop: 4 }}>
                                {item.description.slice(0, 120)}...
                              </div>
                            )}
                          </td>
                          <td>
                            <span className="competitor-badge">{item.provider}</span>
                          </td>
                          <td>{item.category || "Digital"}</td>
                          <td>{meta.price || "Not provided"}</td>
                          <td>
                            {item.score != null && item.provider === "ITUNES_APPS"
                              ? `${Number(item.score).toFixed(1)} ★ (${meta.ratingCount || 0})`
                              : "Not provided"}
                          </td>
                          <td>
                            {item.url ? (
                              <a href={item.url} target="_blank" rel="noreferrer" style={{ color: "#6047ce" }}>
                                Open <ExternalLink size={12} />
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {onlineList.length === 0 && (
                  <p className="competitor-empty">No online app or platform matches returned for this query.</p>
                )}
              </div>
            )}

            {activeTab === "news" && (
              <div style={{ overflowX: "auto" }}>
                <table className="competitor-table">
                  <thead>
                    <tr>
                      <th>HEADLINE</th>
                      <th>PUBLISHER</th>
                      <th>PUBLISHED</th>
                      <th>LINK</th>
                    </tr>
                  </thead>
                  <tbody>
                    {newsList.map((article, idx) => (
                      <tr key={`${article.url}-${idx}`}>
                        <td>
                          <strong>{article.title}</strong>
                        </td>
                        <td>{article.sourceMetadata?.publisher || "Google News IN"}</td>
                        <td>{article.publishedAt || "Recent"}</td>
                        <td>
                          <a href={article.url} target="_blank" rel="noreferrer" style={{ color: "#6047ce" }}>
                            Read <ExternalLink size={12} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {newsList.length === 0 && (
                  <p className="competitor-empty">
                    <Newspaper size={16} /> No recent news articles found for this location/query.
                  </p>
                )}
              </div>
            )}

            <p style={{ marginTop: 18, fontSize: 12, color: "#777b91" }}>{data.coverageNote}</p>
          </div>
        </>
      )}

      {!data && !loading && (
        <div className="panel competitor-panel">
          <h3>Ready for Real-Time 2 km Competitor Discovery</h3>
          <p style={{ color: "#6b7085", fontSize: 14, marginBottom: 0 }}>
            Click <strong>Auto-Detect My GPS Location</strong> or enter a <strong>6-digit Indian PIN code</strong> (or city/area) above and click <strong>Search Real Competitors</strong>. Every single result comes live from OpenStreetMap, Apple App Store India, Google News India, and Wikipedia—zero fake or mocked entries.
          </p>
        </div>
      )}
    </div>
  );
}
