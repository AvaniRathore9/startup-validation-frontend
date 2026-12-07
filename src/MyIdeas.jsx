
import "./MyIdeas.css";
import { useState } from "react";
import {
  Search,
  Plus,
  MoreHorizontal,
  Lightbulb,
  ArrowUpRight,
  Filter,
  Pencil,
  Trash2
} from "lucide-react";

const initialIdeas = [
  {
    id: 1,
    name: "AI Personal Finance Assistant",
    category: "FinTech",
    description: "An AI assistant that helps people manage their finances.",
    score: 87,
    status: "High potential"
  },
  {
    id: 2,
    name: "Smart Grocery Delivery",
    category: "E-commerce",
    description: "A smart grocery delivery platform.",
    score: 72,
    status: "Promising"
  },
  {
    id: 3,
    name: "Virtual Fitness Coach",
    category: "HealthTech",
    description: "A virtual fitness coaching application.",
    score: 64,
    status: "Needs research"
  }
];

function MyIdeas({ onNewIdea }) {
  const [ideas, setIdeas] = useState(initialIdeas);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredIdeas = ideas.filter((idea) => {
    const matchesSearch =
      idea.name.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || idea.status === filter;

    return matchesSearch && matchesFilter;
  });

  const deleteIdea = (id) => {
    if (window.confirm("Delete this idea?")) {
      setIdeas(ideas.filter((idea) => idea.id !== id));
    }
  };

  return (
    <div className="my-ideas-page">
      <div className="my-ideas-heading">
        <div>
          <div className="eyebrow">YOUR STARTUP PORTFOLIO</div>
          <h1>My Ideas</h1>
          <p>Manage and track all your startup ideas in one place.</p>
        </div>

        <button className="primary-button" onClick={onNewIdea}>
          <Plus size={18} /> Add New Idea
        </button>
      </div>

      <div className="idea-summary-grid">
        <div className="stat-card">
          <span>Total Ideas</span>
          <h2>{ideas.length}</h2>
        </div>
        <div className="stat-card">
          <span>High Potential</span>
          <h2>{ideas.filter(i => i.status === "High potential").length}</h2>
        </div>
        <div className="stat-card">
          <span>Average Score</span>
          <h2>
            {ideas.length
              ? Math.round(ideas.reduce((sum, i) => sum + i.score, 0) / ideas.length)
              : 0}
          </h2>
        </div>
      </div>

      <div className="panel my-ideas-panel">
        <div className="ideas-toolbar">
          <div className="ideas-search">
            <Search size={18} />
            <input
              placeholder="Search your ideas..."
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
          <table>
            <thead>
              <tr>
                <th>STARTUP IDEA</th>
                <th>CATEGORY</th>
                <th>VALIDATION SCORE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredIdeas.map((idea) => (
                <tr key={idea.id}>
                  <td>
                    <strong>{idea.name}</strong>
                    <small className="idea-description">{idea.description}</small>
                  </td>
                  <td>{idea.category}</td>
                  <td>
                    <div className="score-cell">
                      <div className="mini-progress">
                        <i style={{ width: `${idea.score}%` }} />
                      </div>
                      <strong>{idea.score}</strong>
                    </div>
                  </td>
                  <td>
                    <span className={`status ${
                      idea.score >= 80 ? "green" :
                      idea.score >= 70 ? "blue" : "orange"
                    }`}>
                      {idea.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="more-button"
                      title="Edit idea"
                      onClick={() => alert("Edit feature coming next!")}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="more-button"
                      title="Delete idea"
                      onClick={() => deleteIdea(idea.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredIdeas.length === 0 && (
            <div className="empty-ideas">
              <Lightbulb size={30} />
              <h3>No ideas found</h3>
              <p>Try another search or filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyIdeas;
