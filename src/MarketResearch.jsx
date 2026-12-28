import "./MarketResearch.css";
import { useEffect, useState } from "react";
import {
  Search,
  Globe,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
  Loader2,
  Database,
} from "lucide-react";
import { api } from "./api/client.js";
import { decodeHtmlEntities, formatEnumLabel } from "./utils/textUtils.js";

const FREE_RESEARCH_SOURCES = [
  "ITUNES_APPS",
  "INDIA_NEWS",
  "WIKIPEDIA",
  "STACK_EXCHANGE",
  "DUCKDUCKGO",
  "OPENALEX",
];

function MarketResearch() {
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [macro, setMacro] = useState(null);

  useEffect(() => {
    api
      .getIndiaMacro()
      .then((res) => setMacro(res))
      .catch(() => {});
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setError("");
    const q = keyword.trim();
    if (!q) {
      setError("Please enter a startup idea or industry first.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.searchMarketResearch({
        idea: q,
        keywords: [q, "India"],
        country: "IN",
        sources: FREE_RESEARCH_SOURCES,
        maxResultsPerProvider: 5,
      });
      setResult(res);
    } catch (err) {
      setError(err.message || "Market research search failed.");
    } finally {
      setLoading(false);
    }
  };

  const providerEntries = result?.providerResults
    ? Object.entries(result.providerResults).filter(([, items]) => Array.isArray(items) && items.length > 0)
    : [];

  return (
    <div className="market-page">
      <div className="market-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> LIVE MARKET INTELLIGENCE (100% FREE PUBLIC APIS)
          </div>
          <h1>Market Research</h1>
          <p>
            Search real-time Indian apps, market news, developer discussions, academic papers, and industry context.
          </p>
        </div>
      </div>

      <form className="market-search panel" onSubmit={handleSearch}>
        <Search size={20} />
        <input
          placeholder="Enter a startup idea or industry (e.g. Electric Vehicle Charging, UPI Expense App)..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? <Loader2 size={16} /> : null}
          {loading ? "Searching..." : "Research Market"} <ArrowUpRight size={16} />
        </button>
      </form>

      {error && (
        <div
          style={{
            marginTop: 14,
            padding: "10px 14px",
            borderRadius: 8,
            background: "#fef2f2",
            color: "#b91c1c",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {result && (
        <>
          <div className="market-stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Real Results</span>
                <div className="stat-icon purple"><Database /></div>
              </div>
              <h2>{result.totalResults}</h2>
              <div className="stat-foot">
                {result.cached ? "Served from MySQL cache" : "Fetched live now"}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Active Sources</span>
                <div className="stat-icon blue"><Globe /></div>
              </div>
              <h2>{(result.successfulProviders || []).length}</h2>
              <div className="stat-foot">
                {(result.successfulProviders || []).join(", ") || "None"}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Target Market</span>
                <div className="stat-icon green"><Sparkles /></div>
              </div>
              <h2>{result.country || "IN"}</h2>
              <div className="stat-foot">Query #{result.queryId}</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Provider Failures</span>
                <div className="stat-icon orange"><ArrowUpRight /></div>
              </div>
              <h2>{(result.failedProviders || []).length}</h2>
              <div className="stat-foot">Graceful partial fallback</div>
            </div>
          </div>

          {providerEntries.map(([provider, items]) => (
            <div className="panel market-opportunities" key={provider} style={{ marginTop: 20 }}>
              <div className="panel-header">
                <div>
                  <h3>{formatEnumLabel(provider)}</h3>
                  <p>{items.length} real results retrieved</p>
                </div>
                <span className="status green">Live Data</span>
              </div>

              <div className="opportunity-list">
                {items.map((item, idx) => (
                  <div className="opportunity-item" key={`${provider}-${idx}`}>
                    <div className="opportunity-icon"><Globe size={18} /></div>
                    <div style={{ flex: 1 }}>
                      <strong>{decodeHtmlEntities(item.title)}</strong>
                      {item.description && (
                        <p style={{ margin: "4px 0" }}>{decodeHtmlEntities(item.description).slice(0, 220)}</p>
                      )}
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: 12, color: "#6047ce" }}
                        >
                          Open source <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                    {item.score != null && (
                      <span className="status blue">
                        {provider === "ITUNES_APPS" ? `${Number(item.score).toFixed(1)} ★` : item.score}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      {(() => {
        const macroItems = macro
          ? Array.isArray(macro.indicators)
            ? macro.indicators
            : [
                macro.gdpGrowthAnnualPct,
                macro.internetUsersPctPopulation,
                macro.urbanPopulationPct,
              ].filter(Boolean)
          : [];
        if (macroItems.length === 0) return null;
        return (
          <div className="panel market-opportunities" style={{ marginTop: 22 }}>
            <div className="panel-header">
              <div>
                <h3>India Macro Context (World Bank Open Data)</h3>
                <p>Live economic indicators for India market sizing</p>
              </div>
              <span className="status blue">WORLD BANK</span>
            </div>
            <div className="opportunity-list">
              {macroItems.slice(0, 4).map((ind, idx) => {
                const rawVal = Number(ind.value);
                const formattedVal = Number.isFinite(rawVal)
                  ? `${rawVal.toFixed(2)}%`
                  : ind.value != null
                    ? String(ind.value)
                    : "N/A";
                return (
                  <div className="opportunity-item" key={idx}>
                    <div className="opportunity-icon"><Database size={18} /></div>
                    <div>
                      <strong>{ind.name || ind.indicator}</strong>
                      <p>
                        {formattedVal} ({ind.year || "Latest"})
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      <p className="market-disclaimer">
        {result?.dataAccuracyNote ||
          "All search results and macro indicators on this page come directly from live public APIs (Apple App Store India, Google News RSS, Wikipedia, Stack Exchange, DuckDuckGo, OpenAlex, and World Bank)."}
      </p>
    </div>
  );
}

export default MarketResearch;
