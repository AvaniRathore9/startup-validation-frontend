
import { useState } from "react";
import { Lightbulb, Sparkles, ArrowLeft, CheckCircle2 } from "lucide-react";
import "./NewIdea.css";

function NewIdea({ onBack }) {
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    problem: "",
    audience: "",
    location: "",
    businessModel: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const updateField = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="idea-page">
        <div className="success-card">
          <div className="success-icon"><CheckCircle2 size={38} /></div>
          <h1>Your idea has been submitted!</h1>
          <p>
            <strong>{form.name}</strong> is ready for the next stage.
            The current frontend is demonstrating the submission flow.
          </p>
          <button className="idea-primary-button" onClick={onBack}>
            Back to dashboard
          </button>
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
          <p>Tell us about your startup. We'll help you understand its market potential.</p>
        </div>
      </div>

      <form className="idea-form" onSubmit={handleSubmit}>
        <div className="form-section-title">
          <span>01</span>
          <div><h3>Basic information</h3><p>Start with the essentials about your idea.</p></div>
        </div>

        <div className="form-field">
          <label htmlFor="idea-name">Startup idea name <span>*</span></label>
          <input
            id="idea-name"
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder="e.g. AI-powered personal finance assistant"
            required
          />
        </div>

        <div className="form-two-columns">
          <div className="form-field">
            <label htmlFor="idea-category">Industry / Category <span>*</span></label>
            <select id="idea-category" name="category" value={form.category} onChange={updateField} required>
              <option value="">Select an industry</option>
              <option>FinTech</option>
              <option>HealthTech</option>
              <option>EdTech</option>
              <option>E-commerce</option>
              <option>SaaS</option>
              <option>AI & Machine Learning</option>
              <option>Food & Delivery</option>
              <option>Other</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="idea-location">Target market / Location</label>
            <input
              id="idea-location"
              name="location"
              value={form.location}
              onChange={updateField}
              placeholder="e.g. India, United States, Global"
            />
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
            rows="4"
            required
          />
          <small>Explain your idea clearly. Include its main features and what makes it useful.</small>
        </div>

        <div className="form-section-title second-section">
          <span>02</span>
          <div><h3>Market understanding</h3><p>Help us understand the problem and your customers.</p></div>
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
              placeholder="e.g. Students, small businesses"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="idea-model">Business model</label>
            <select id="idea-model" name="businessModel" value={form.businessModel} onChange={updateField}>
              <option value="">Select a business model</option>
              <option>Subscription</option>
              <option>Freemium</option>
              <option>Marketplace commission</option>
              <option>One-time purchase</option>
              <option>Advertising</option>
              <option>Not decided yet</option>
            </select>
          </div>
        </div>

        <div className="idea-form-footer">
          <p><span>*</span> Required fields</p>
          <button type="submit" className="idea-primary-button">
            <Sparkles size={17} /> Submit idea for validation
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewIdea;
