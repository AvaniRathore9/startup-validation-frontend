import { useState } from "react";
import {
  Lightbulb,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Navigation,
  ExternalLink,
  Globe,
  Store,
  Newspaper,
  Loader2,
} from "lucide-react";
import "./NewIdea.css";
import { api } from "./api/client.js";
import { STARTUP_CATEGORIES, RADIUS_OPTIONS_KM } from "./constants/categories.js";

function NewIdea({ onBack, onIdeaCreated, onOpenCompetitors }) {
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    problem: "",
    audience: "",
    city: "",
    locality: "",
    pinCode: "",
    latitude: null,
    longitude: null,
    radiusKm: 2,
    businessModel: "",
  });

  const [locating, setLocating] = useState(false);
  const [pinLookingUp, setPinLookingUp] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const [locationError, setLocationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [pendingIdea, setPendingIdea] = useState(null);
  const [savedIdea, setSavedIdea] = useState(null);
  const [liveResult, setLiveResult] = useState(null);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "city" || name === "locality" || name === "pinCode") {
        // Clear stale GPS coordinates when the user manually types another address/PIN
        next.latitude = null;
        next.longitude = null;
      }
      return next;
    });
  };

  const handlePinChange = async (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
    setLocationError("");
    setForm((prev) => ({
      ...prev,
      pinCode: digits,
      latitude: null,
      longitude: null,
    }));

    if (digits.length === 6) {
      setPinLookingUp(true);
      try {
        const pinInfo = await api.lookupPinCode(digits);
        const locality =
          (Array.isArray(pinInfo.localities) && pinInfo.localities[0]) ||
          pinInfo.postOffice ||
          pinInfo.locality ||
          "";
        const city = pinInfo.district || "";
        const state = pinInfo.state || "";
        if (String(pinInfo.status).toLowerCase() !== "success" || (!locality && !city)) {
          setLocationStatus("");
          setLocationError(pinInfo.message || `PIN code ${digits} was not found in India Post.`);
          return;
        }
        setForm((prev) => ({
          ...prev,
          pinCode: digits,
          locality: locality || prev.locality,
          city: city || prev.city,
        }));
        setLocationStatus(
          `PIN ${digits} resolved: ${[locality, city, state].filter(Boolean).join(", ")}`
        );
      } catch (err) {
        setLocationStatus("");
        setLocationError(err.message || `Could not verify PIN code ${digits}`);
      } finally {
        setPinLookingUp(false);
      }
    } else {
      setLocationStatus("");
    }
  };

  const handleDetectGps = () => {
    setLocationError("");
    setLocationStatus("");
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser. Enter a 6-digit PIN code or city instead.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lon = Number(pos.coords.longitude.toFixed(6));
        try {
          const rev = await api.reverseGeocode(lat, lon, form.radiusKm);
          setForm((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lon,
            locality: rev.locality || prev.locality || "",
            city: rev.city || rev.district || prev.city || "",
            pinCode: rev.pinCode || prev.pinCode || "",
          }));
          setLocationStatus(
            `GPS detected: ${rev.displayName || `${lat}, ${lon}`} (${form.radiusKm} km radius)`
          );
        } catch {
          setForm((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lon,
          }));
          setLocationStatus(`GPS coordinates captured: ${lat}, ${lon}`);
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        setLocationError(
          err.code === 1
            ? "Location permission denied. Please enter your 6-digit PIN code or city below."
            : "Unable to get GPS fix. Please enter your 6-digit PIN code or city."
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (event, skipSave = false) => {
    if (event) event.preventDefault();
    setSubmitError("");

    const hasGps = form.latitude != null && form.longitude != null;
    const hasPin = /^\d{6}$/.test(form.pinCode.trim());
    const hasCity = Boolean(form.city.trim() || form.locality.trim());

    if (!form.name.trim() || !form.category) {
      setSubmitError("Please provide your startup idea name and category.");
      return;
    }

    if (!hasGps && !hasPin && !hasCity) {
      setSubmitError(
        "Please detect your current location, enter a 6-digit PIN code, or provide a city/area for the 2 km competitor search."
      );
      return;
    }

    if (form.pinCode.trim() && !hasPin) {
      setSubmitError("PIN code must be exactly 6 digits.");
      return;
    }

    const formattedLocation = [
      form.locality.trim(),
      form.city.trim(),
      hasPin ? `PIN ${form.pinCode.trim()}` : "",
    ]
      .filter(Boolean)
      .join(", ");

    setSubmitting(true);
    try {
      let ideaRecord = pendingIdea;
      if (!skipSave && !ideaRecord) {
        ideaRecord = await api.createIdea({
          name: form.name.trim(),
          category: form.category,
          description: form.description.trim() || form.name.trim(),
          problem: form.problem.trim(),
          audience: form.audience.trim(),
          location: formattedLocation || (hasGps ? `${form.latitude}, ${form.longitude}` : "India"),
          pinCode: hasPin ? form.pinCode.trim() : "",
          latitude: form.latitude,
          longitude: form.longitude,
          businessModel: form.businessModel,
        });
        setPendingIdea(ideaRecord);
      }

      const live = await api.searchLiveCompetitors({
        ideaId: ideaRecord?.id,
        ideaName: (ideaRecord?.name || form.name).trim(),
        category: ideaRecord?.category || form.category,
        description: (ideaRecord?.description || form.description).trim(),
        latitude: form.latitude,
        longitude: form.longitude,
        pinCode: hasPin ? form.pinCode.trim() : undefined,
        locality: form.locality.trim() || undefined,
        city: form.city.trim() || undefined,
        radiusKm: Number(form.radiusKm) || 2,
        includeAllNearbyIfEmpty: true,
        forceRefresh: true,
      });

      const displayIdea = ideaRecord || {
        id: null,
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        location: formattedLocation || "India",
        pinCode: hasPin ? form.pinCode.trim() : "",
        latitude: form.latitude,
        longitude: form.longitude,
      };
      setSavedIdea(displayIdea);
      setLiveResult(live);
      if (ideaRecord && onIdeaCreated) {
        onIdeaCreated(ideaRecord, live);
      }
    } catch (err) {
      if (err.code === "PREMIUM_REQUIRED") {
        setLimitReached(true);
      }
      setSubmitError(err.message || "Failed to save idea and search real-time competitors.");
    } finally {
      setSubmitting(false);
    }
  };

  if (savedIdea && liveResult) {
    const offline = liveResult.offlineCompetitors || [];
    const online = liveResult.onlineCompetitors || [];
    const news = liveResult.marketNews || [];
    const resolvedArea =
      liveResult.location?.displayName || savedIdea.location || "Selected India Area";

    return (
      <div className="idea-page">
        <div className="live-results-shell">
          <div className="live-results-header">
            <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
              <div className="success-icon" style={{ margin: 0, width: 48, height: 48 }}>
                <CheckCircle2 size={28} />
              </div>
              <div>
                <div className="idea-eyebrow">
                  <Sparkles size={13} /> IDEA SAVED & REAL-TIME {liveResult.radiusKm} KM SCAN COMPLETE
                </div>
                <h2 style={{ margin: "4px 0", fontSize: 20, color: "#25263b" }}>{savedIdea.name}</h2>
                <p style={{ margin: 0, fontSize: 12, color: "#6b7085" }}>
                  Area: <strong>{resolvedArea}</strong> · Category:{" "}
                  <strong>{savedIdea.category}</strong> · Completed in{" "}
                  <strong>{(liveResult.responseTimeMs / 1000).toFixed(2)}s</strong>
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {onOpenCompetitors && (
                <button
                  type="button"
                  className="idea-primary-button"
                  onClick={() => onOpenCompetitors(savedIdea, liveResult)}
                >
                  Open Competitors View
                </button>
              )}
              <button type="button" className="gps-button" onClick={onBack}>
                Back to Dashboard
              </button>
            </div>
          </div>

          <div className="live-results-metrics">
            <div className="live-metric-card">
              <span>Offline within {liveResult.radiusKm} km</span>
              <strong>{liveResult.offlineCount}</strong>
            </div>
            <div className="live-metric-card">
              <span>Online Apps & Platforms</span>
              <strong>{liveResult.onlineCount}</strong>
            </div>
            <div className="live-metric-card">
              <span>Live India News Signals</span>
              <strong>{news.length}</strong>
            </div>
            <div className="live-metric-card">
              <span>Live Search Speed</span>
              <strong>{(liveResult.responseTimeMs / 1000).toFixed(2)}s</strong>
            </div>
          </div>

          {liveResult.broadenedToAllCategories && offline.length > 0 && (
            <div className="location-status-pill">
              No exact <strong>{liveResult.mappedOsmCategory}</strong> listings were mapped on OpenStreetMap within{" "}
              {liveResult.radiusKm} km of this point—showing real nearby mapped businesses within {liveResult.radiusKm} km instead.
            </div>
          )}

          <div className="live-section-title">
            <Store size={16} /> Offline Competitors within {liveResult.radiusKm} km ({offline.length})
          </div>
          {offline.length === 0 ? (
            <p style={{ fontSize: 12, color: "#6b7085" }}>
              No mapped OpenStreetMap businesses found within {liveResult.radiusKm} km of this exact spot. Try increasing radius to 3 km or 5 km in the Competitors tab.
            </p>
          ) : (
            <div className="live-card-list">
              {offline.slice(0, 12).map((biz, idx) => (
                <div className="live-competitor-card" key={`${biz.name}-${idx}`}>
                  <h5>
                    <span>{biz.name}</span>
                    <span className="live-badge green">
                      {biz.distanceKm != null ? `${biz.distanceKm} km` : "Nearby"}
                    </span>
                  </h5>
                  <div className="live-competitor-meta">
                    <div>
                      <strong>Category:</strong> {biz.categoryName || biz.businessType || "Local Business"}
                    </div>
                    {biz.address && (
                      <div>
                        <strong>Address:</strong> {biz.address}
                      </div>
                    )}
                    <div>
                      <strong>Phone:</strong> {biz.phone || "Not provided by OSM"} ·{" "}
                      <strong>Rating:</strong> Not provided by OSM
                    </div>
                    <div style={{ marginTop: 6, display: "flex", gap: 12 }}>
                      {biz.sourceUrl && (
                        <a href={biz.sourceUrl} target="_blank" rel="noreferrer" style={{ color: "#6047ce" }}>
                          OpenStreetMap <ExternalLink size={11} />
                        </a>
                      )}
                      {biz.website && (
                        <a href={biz.website} target="_blank" rel="noreferrer" style={{ color: "#0f766e" }}>
                          Website <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="live-section-title">
            <Globe size={16} /> Online Competitors (India Apps & Platforms) ({online.length})
          </div>
          {online.length === 0 ? (
            <p style={{ fontSize: 12, color: "#6b7085" }}>
              No matching apps or Wikipedia listings returned for this exact title.
            </p>
          ) : (
            <div className="live-card-list">
              {online.slice(0, 10).map((item, idx) => {
                const meta = item.sourceMetadata || {};
                return (
                  <div className="live-competitor-card" key={`${item.title}-${idx}`}>
                    <h5>
                      <span>{item.title}</span>
                      <span className="live-badge">{item.provider}</span>
                    </h5>
                    <div className="live-competitor-meta">
                      {item.description && <div>{item.description.slice(0, 140)}...</div>}
                      <div style={{ marginTop: 4 }}>
                        <strong>Rating:</strong>{" "}
                        {item.score != null && item.provider === "ITUNES_APPS"
                          ? `${Number(item.score).toFixed(1)} ★ (${meta.ratingCount || 0} reviews)`
                          : "Not provided"}
                        {meta.price ? ` · Price: ${meta.price}` : ""}
                      </div>
                      {item.url && (
                        <div style={{ marginTop: 6 }}>
                          <a href={item.url} target="_blank" rel="noreferrer" style={{ color: "#6047ce" }}>
                            View Source <ExternalLink size={11} />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {news.length > 0 && (
            <>
              <div className="live-section-title">
                <Newspaper size={16} /> Live India Market News ({news.length})
              </div>
              <div className="live-card-list">
                {news.slice(0, 4).map((article, idx) => (
                  <div className="live-competitor-card" key={`${article.url}-${idx}`}>
                    <h5>
                      <span>{article.title}</span>
                      <span className="live-badge">{article.sourceMetadata?.publisher || "News"}</span>
                    </h5>
                    <div className="live-competitor-meta">
                      {article.publishedAt && <div>{article.publishedAt}</div>}
                      {article.url && (
                        <a href={article.url} target="_blank" rel="noreferrer" style={{ color: "#6047ce" }}>
                          Read article <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <p style={{ marginTop: 20, fontSize: 11, color: "#85889b" }}>
            {liveResult.coverageNote}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="idea-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={17} /> Back to dashboard
      </button>

      <div className="idea-heading">
        <div className="idea-heading-icon"><Lightbulb size={25} /></div>
        <div>
          <div className="idea-eyebrow"><Sparkles size={13} /> IDEA VALIDATION</div>
          <h1>Let's validate your idea.</h1>
          <p>
            Save your startup idea and automatically scan real offline (2 km) and online competitors in real time.
          </p>
        </div>
      </div>

      {submitError && (
        <div className="location-error-pill" style={{ marginBottom: 16 }}>
          {submitError}
        </div>
      )}

      <form className="idea-form" onSubmit={handleSubmit}>
        <div className="form-section-title">
          <span>01</span>
          <div>
            <h3>Basic information</h3>
            <p>Start with the essentials about your idea.</p>
          </div>
        </div>

        <div className="form-two-columns">
          <div className="form-field">
            <label htmlFor="idea-name">Startup idea name <span>*</span></label>
            <input
              id="idea-name"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="e.g. Hyperlocal Grocery Delivery, Fitness Studio"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="idea-category">Industry / Category <span>*</span></label>
            <select
              id="idea-category"
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              <option value="">Select an industry</option>
              {STARTUP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="location-box">
          <div className="location-box-header">
            <h4>
              <MapPin size={15} /> Target Area (2 km Real-Time Competitor Scan)
            </h4>
            <button
              type="button"
              className="gps-button"
              onClick={handleDetectGps}
              disabled={locating}
            >
              {locating ? <Loader2 size={14} /> : <Navigation size={14} />}
              {locating ? "Detecting location..." : "Use My Current Location (GPS)"}
            </button>
          </div>

          {locationStatus && <div className="location-status-pill">{locationStatus}</div>}
          {locationError && <div className="location-error-pill">{locationError}</div>}

          <div className="form-two-columns">
            <div className="form-field">
              <label htmlFor="idea-pincode">6-Digit Indian PIN Code</label>
              <input
                id="idea-pincode"
                name="pinCode"
                inputMode="numeric"
                maxLength={6}
                value={form.pinCode}
                onChange={handlePinChange}
                placeholder="e.g. 462011 (auto-resolves area)"
              />
              {pinLookingUp && <small>Looking up India Post PIN details...</small>}
            </div>

            <div className="form-field">
              <label htmlFor="idea-radius">Search Radius</label>
              <select
                id="idea-radius"
                name="radiusKm"
                value={form.radiusKm}
                onChange={updateField}
              >
                {RADIUS_OPTIONS_KM.map((km) => (
                  <option key={km} value={km}>
                    {km} km {km === 2 ? "(Default)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-two-columns">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="idea-locality">Area / Locality</label>
              <input
                id="idea-locality"
                name="locality"
                value={form.locality}
                onChange={updateField}
                placeholder="e.g. MP Nagar, Vijay Nagar"
              />
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="idea-city">City</label>
              <input
                id="idea-city"
                name="city"
                value={form.city}
                onChange={updateField}
                placeholder="e.g. Bhopal, Indore, Jaipur"
              />
            </div>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="idea-description">Describe your startup idea <span>*</span></label>
          <textarea
            id="idea-description"
            name="description"
            value={form.description}
            onChange={updateField}
            placeholder="What does your product or service do? How will it work?"
            rows="3"
            required
          />
          <small>Explain your idea clearly. Include its main features and what makes it useful.</small>
        </div>

        <div className="form-section-title second-section">
          <span>02</span>
          <div>
            <h3>Market understanding</h3>
            <p>Help us understand the problem and your customers.</p>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="idea-problem">What problem are you solving? <span>*</span></label>
          <textarea
            id="idea-problem"
            name="problem"
            value={form.problem}
            onChange={updateField}
            placeholder="Describe the problem people currently face..."
            rows="3"
            required
          />
        </div>

        <div className="form-two-columns">
          <div className="form-field">
            <label htmlFor="idea-audience">Who is your target audience? <span>*</span></label>
            <input
              id="idea-audience"
              name="audience"
              value={form.audience}
              onChange={updateField}
              placeholder="e.g. Students, working professionals, local families"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="idea-model">Business model</label>
            <select
              id="idea-model"
              name="businessModel"
              value={form.businessModel}
              onChange={updateField}
            >
              <option value="">Select a business model</option>
              <option>Subscription</option>
              <option>Freemium</option>
              <option>Marketplace commission</option>
              <option>One-time purchase</option>
              <option>Advertising</option>
              <option>Direct Retail / Service</option>
              <option>Not decided yet</option>
            </select>
          </div>
        </div>

        {submitError && (
          <div className="location-error-pill" style={{ marginTop: 12 }}>
            {submitError}
          </div>
        )}

        <div className="idea-form-footer">
          <p>
            <span>*</span> Required fields (provide GPS, 6-digit PIN code, or City)
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {limitReached && (
              <button
                type="button"
                className="gps-button"
                disabled={submitting}
                onClick={() => handleSubmit(null, true)}
              >
                Scan {form.radiusKm} km Without Saving
              </button>
            )}
            <button type="submit" className="idea-primary-button" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={17} /> Saving & scanning real-time {form.radiusKm} km competitors...
                </>
              ) : (
                <>
                  <Sparkles size={17} /> Submit & Find Real Competitors ({form.radiusKm} km)
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default NewIdea;
