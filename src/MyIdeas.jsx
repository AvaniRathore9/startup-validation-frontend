import "./MyIdeas.css";
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Lightbulb,
  Filter,
  Pencil,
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
  const [editingIdea, setEditingIdea] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const saveEditIdea = async (e) => {
    e.preventDefault();
    if (!editingIdea) return;
    if (!editingIdea.name?.trim() || !editingIdea.category?.trim() || !editingIdea.description?.trim()) {
      setError("Name, category, and description are required.");
      return;
    }
    setSavingEdit(true);
    setError("");
    try {
      const updated = await api.updateIdea(editingIdea.id, {
        name: editingIdea.name.trim(),
        category: editingIdea.category.trim(),
        description: editingIdea.description.trim(),
        location: editingIdea.location?.trim() || "",
        status: editingIdea.status || "Needs research",
      });
      const next = ideas.map((i) => (i.id === updated.id ? updated : i));
      setIdeas(next);
      if (onIdeasChanged) onIdeasChanged(next);
      setEditingIdea(null);
    } catch (err) {
      setError(err.message || "Failed to update idea.");
    } finally {
      setSavingEdit(false);
    }
  };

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
                        <strong data-no-translate="true">{idea.name}</strong>
                        <small className="idea-description">{idea.description}</small>
                      </td>
                      <td>{idea.category}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }} data-no-translate="true">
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
                            title="Edit idea"
                            onClick={() => setEditingIdea({ ...idea })}
                          >
                            <Pencil size={15} />
                          </button>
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

      {editingIdea && (
        <div className="panel" style={{ padding: 22, marginTop: 20 }}>
          <h3 style={{ marginTop: 0 }}>Edit Startup Idea</h3>
          <form onSubmit={saveEditIdea} style={{ display: "grid", gap: 12, maxWidth: 640 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 13 }}>
              Idea Name
              <input
                value={editingIdea.name || ""}
                onChange={(e) => setEditingIdea((p) => ({ ...p, name: e.target.value }))}
                style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #d7dae5" }}
                required
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 13 }}>
              Category
              <input
                value={editingIdea.category || ""}
                onChange={(e) => setEditingIdea((p) => ({ ...p, category: e.target.value }))}
                style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #d7dae5" }}
                required
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 13 }}>
              Location
              <input
                value={editingIdea.location || ""}
                onChange={(e) => setEditingIdea((p) => ({ ...p, location: e.target.value }))}
                style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #d7dae5" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 13 }}>
              Description
              <textarea
                rows={3}
                value={editingIdea.description || ""}
                onChange={(e) => setEditingIdea((p) => ({ ...p, description: e.target.value }))}
                style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #d7dae5" }}
                required
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 13 }}>
              Status
              <select
                value={editingIdea.status || "Needs research"}
                onChange={(e) => setEditingIdea((p) => ({ ...p, status: e.target.value }))}
                style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #d7dae5" }}
              >
                <option value="Needs research">Needs research</option>
                <option value="Promising">Promising</option>
                <option value="High potential">High potential</option>
                <option value="Validated">Validated</option>
              </select>
            </label>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="primary-button" disabled={savingEdit}>
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="report-view-button"
                onClick={() => setEditingIdea(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default MyIdeas;
