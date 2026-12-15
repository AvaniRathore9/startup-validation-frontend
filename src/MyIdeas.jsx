import "./MyIdeas.css";
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Lightbulb,
  Filter,
  Trash2,
  MapPin,
  Radar,
} from "lucide-react";
import { api } from "./api/client.js";

function MyIdeas({ ideas: externalIdeas, onIdeasChanged, onNewIdea, onCheckCompetitors }) {
  const [ideas, setIdeas] = useState(externalIdeas || []);
  const [loading, setLoading] = useState(!externalIdeas);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    let cancelled = false;
    api
      .listIdeas()
      .then((list) => {
        if (cancelled) return;
        const normalized = Array.isArray(list) ? list : [];
        setIdeas(normalized);
        if (onIdeasChanged) onIdeasChanged(normalized);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load your startup ideas.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredIdeas = ideas.filter((idea) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (idea.name && idea.name.toLowerCase().includes(q)) ||
      (idea.category && idea.category.toLowerCase().includes(q)) ||
      (idea.location && idea.location.toLowerCase().includes(q));

    const matchesFilter = filter === "All" || idea.status === filter;
    return matchesSearch && matchesFilter;
  });

  const deleteIdea = async (id) => {
    if (!window.confirm("Delete this idea?")) return;
    try {
      await api.deleteIdea(id);
      const next = ideas.filter((idea) => idea.id !== id);
      setIdeas(next);
      if (onIdeasChanged) onIdeasChanged(next);
    } catch (err) {
      setError(err.message || "Failed to delete idea.");
    }
  };

  const scoredIdeas = ideas.filter((i) => i.validationScore != null);
  const avgScore = scoredIdeas.length
    ? Math.round(
        scoredIdeas.reduce((sum, i) => sum + Number(i.validationScore || 0), 0) / scoredIdeas.length
      )
    : null;

  return (
    <div className="my-ideas-page">
      <div className="my-ideas-heading">
        <div>
          <div className="eyebrow">YOUR STARTUP PORTFOLIO</div>
          <h1>My Ideas</h1>
          <p>Manage your saved startup ideas and launch real-time 2 km competitor scans.</p>
        </div>

        <button className="primary-button" onClick={onNewIdea}>
          <Plus size={18} /> Add New Idea
        </button>
      </div>

      {error && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            padding: "10px 14px",
            borderRadius: "8px",
            fontSize: "13px",
            marginTop: "14px",
          }}
        >
          {error}
        </div>
      )}

      <div className="idea-summary-grid">
        <div className="stat-card">
          <span>Total Ideas</span>
          <h2>{ideas.length}</h2>
        </div>
        <div className="stat-card">
          <span>High Potential</span>
          <h2>{ideas.filter((i) => i.status === "High potential").length}</h2>
        </div>
        <div className="stat-card">
          <span>Average Score</span>
          <h2>{avgScore != null ? avgScore : "—"}</h2>
        </div>
      </div>

      <div className="panel my-ideas-panel">
        <div className="ideas-toolbar">
          <div className="ideas-search">
            <Search size={18} />
            <input
              placeholder="Search your ideas by name, category, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="ideas-filter">
            <Filter size={17} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              <option>High potential</option>
              <option>Promising</option>
              <option>Needs research</option>
            </select>
          </div>
        </div>

        <div className="ideas-table-wrap">
          {loading ? (
            <div className="empty-ideas">
              <p>Loading your ideas from database...</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>STARTUP IDEA</th>
                  <th>CATEGORY</th>
                  <th>LOCATION</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredIdeas.map((idea) => {
                  const score = idea.validationScore;
                  const statusClass =
                    score >= 80
                      ? "green"
                      : score >= 60 || idea.status === "Promising"
                        ? "blue"
                        : "orange";
                  return (
                    <tr key={idea.id}>
                      <td>
                        <strong>{idea.name}</strong>
                        <small className="idea-description">{idea.description}</small>
                      </td>
                      <td>{idea.category}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <MapPin size={13} />
                          {idea.location || (idea.pinCode ? `PIN ${idea.pinCode}` : "India")}
                        </span>
                      </td>
                      <td>
                        <span className={`status ${statusClass}`}>{idea.status}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          {onCheckCompetitors && (
                            <button
                              className="more-button"
                              title="Scan real-time 2 km competitors"
                              onClick={() => onCheckCompetitors(idea)}
                              style={{
                                width: "auto",
                                padding: "6px 10px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                fontSize: 12,
                                fontWeight: 600,
                                color: "#5b43d6",
                                background: "#f3f0ff",
                                borderRadius: 8,
                              }}
                            >
                              <Radar size={14} /> 2km Scan
                            </button>
                          )}
                          <button
                            className="more-button"
                            title="Delete idea"
                            onClick={() => deleteIdea(idea.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {!loading && filteredIdeas.length === 0 && (
            <div className="empty-ideas">
              <Lightbulb size={30} />
              <h3>No ideas found</h3>
              <p>Click "Add New Idea" to save your first startup idea and scan real competitors.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyIdeas;
