import { useEffect, useState } from "react";
import { Mail, Send, MessageSquare, Paperclip, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { api } from "./api/client.js";
import "./FeedbackSupport.css";

const FEEDBACK_TYPES = [
  "Bug report",
  "Technical issue",
  "Incorrect market research data",
  "Account problem",
  "Payment/subscription issue",
  "Feature request",
  "General feedback",
  "Other",
];

const MODULES = [
  "General",
  "Overview Dashboard",
  "My Ideas",
  "Competitors",
  "Market Research",
  "Reports",
  "Analytics",
  "User Profile",
  "Subscription",
  "Settings",
];

const PRIORITIES = ["Low", "Medium", "High", "Critical"];

export default function FeedbackSupport() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    feedbackType: "Bug report",
    priority: "Medium",
    relatedModule: "General",
    subject: "",
    description: "",
    attachmentName: "",
    attachmentData: "",
  });

  const [activeTicket, setActiveTicket] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const list = await api.listMyFeedback();
      setTickets(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Could not load your support tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .listMyFeedback()
      .then((list) => {
        if (!cancelled) setTickets(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load your support tickets.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAttachment = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.size > 2 * 1024 * 1024) {
      setError("Attachment must be smaller than 2 MB.");
      e.target.value = "";
      return;
    }
    const allowed = ["image/png", "image/jpeg", "image/jpg", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setError("Only PNG, JPG, or PDF attachments are allowed.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        attachmentName: file.name,
        attachmentData: typeof reader.result === "string" ? reader.result : "",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.subject.trim() || !form.description.trim()) {
      setError("Please enter both a subject and detailed description.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.submitFeedback({
        feedbackType: form.feedbackType,
        priority: form.priority,
        relatedModule: form.relatedModule,
        subject: form.subject.trim(),
        description: form.description.trim(),
        attachmentName: form.attachmentName || undefined,
        attachmentData: form.attachmentData || undefined,
      });

      const emailStatus = created?.supportEmailSent
        ? "Support team email notification sent"
        : "Saved in dashboard (email notification queued/failed)";
      setSuccess(
        `Ticket ${created.ticketId} submitted! ${emailStatus}${created?.userAckEmailSent ? " and acknowledgement sent to your email." : "."}`
      );
      setForm({
        feedbackType: "Bug report",
        priority: "Medium",
        relatedModule: "General",
        subject: "",
        description: "",
        attachmentName: "",
        attachmentData: "",
      });
      await loadTickets();
    } catch (err) {
      setError(err.message || "Failed to submit feedback ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  const openTicket = async (ticketId) => {
    setLoadingDetail(true);
    setError("");
    try {
      const detail = await api.getMyFeedbackTicket(ticketId);
      setActiveTicket(detail);
      setReplyText("");
    } catch (err) {
      setError(err.message || "Could not load ticket details.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSendingReply(true);
    setError("");
    try {
      await api.replyFeedbackTicket(activeTicket.ticketId, replyText.trim());
      setReplyText("");
      await openTicket(activeTicket.ticketId);
      await loadTickets();
      setSuccess(`Reply sent on ticket ${activeTicket.ticketId} and emailed to our support team.`);
    } catch (err) {
      setError(err.message || "Failed to send reply.");
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="feedback-page">
      <div className="feedback-header">
        <div>
          <div className="eyebrow">HELP &amp; FEEDBACK</div>
          <h1>Feedback &amp; Support</h1>
          <p>Report bugs, incorrect data, or feature requests. Every ticket is saved here and emailed to our support team with an acknowledgement to your email.</p>
        </div>
        <button type="button" className="report-view-button" onClick={loadTickets}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {success && (
        <div className="feedback-alert feedback-success">
          <CheckCircle2 size={16} /> <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="feedback-alert feedback-error">
          <AlertCircle size={16} /> <span>{error}</span>
        </div>
      )}

      <div className="feedback-grid">
        <form className="panel feedback-form-card" onSubmit={handleSubmit}>
          <h3>Submit Feedback / Complaint</h3>
          <p className="feedback-muted">We send a copy to FirstCheck Support and email your ticket ID to you.</p>

          <div className="feedback-row">
            <label>
              Feedback Type
              <select
                value={form.feedbackType}
                onChange={(e) => setForm((p) => ({ ...p, feedbackType: e.target.value }))}
              >
                {FEEDBACK_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>

            <label>
              Priority
              <select
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Related Page / Module
            <select
              value={form.relatedModule}
              onChange={(e) => setForm((p) => ({ ...p, relatedModule: e.target.value }))}
            >
              {MODULES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>

          <label>
            Subject
            <input
              type="text"
              placeholder="Short summary of your issue or suggestion"
              value={form.subject}
              onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
              required
            />
          </label>

          <label>
            Detailed Description
            <textarea
              rows={4}
              placeholder="Describe what happened, steps to reproduce, or what you'd like improved..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              required
            />
          </label>

          <div className="feedback-attach-row">
            <label className="feedback-attach-btn">
              <Paperclip size={15} /> {form.attachmentName ? form.attachmentName : "Attach screenshot / PDF (optional, max 2 MB)"}
              <input type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={handleAttachment} hidden />
            </label>
            {form.attachmentName && (
              <button
                type="button"
                className="feedback-clear-file"
                onClick={() => setForm((p) => ({ ...p, attachmentName: "", attachmentData: "" }))}
              >
                Remove
              </button>
            )}
          </div>

          <button type="submit" className="primary-button feedback-submit" disabled={submitting}>
            <Send size={16} /> {submitting ? "Sending..." : "Submit Ticket & Send Email"}
          </button>
        </form>

        <div className="panel feedback-list-card">
          <h3>My Support Tickets ({tickets.length})</h3>
          <p className="feedback-muted">Track status updates and email delivery confirmation.</p>

          {loading ? (
            <p className="feedback-muted" style={{ padding: "24px 0" }}>Loading your tickets...</p>
          ) : tickets.length === 0 ? (
            <div className="feedback-empty">
              <MessageSquare size={28} />
              <p>No support tickets submitted yet.</p>
            </div>
          ) : (
            <div className="feedback-tickets">
              {tickets.map((t) => (
                <button
                  key={t.ticketId}
                  type="button"
                  className={`feedback-ticket-item ${activeTicket?.ticketId === t.ticketId ? "selected" : ""}`}
                  onClick={() => openTicket(t.ticketId)}
                >
                  <div className="feedback-ticket-top">
                    <strong data-no-translate="true">{t.ticketId}</strong>
                    <span className={`feedback-status status-${String(t.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                      {t.status}
                    </span>
                  </div>
                  <div className="feedback-ticket-subject">{t.subject}</div>
                  <div className="feedback-ticket-meta">
                    <span>{t.feedbackType} · {t.priority}</span>
                    <span className="feedback-mail-badge">
                      <Mail size={12} /> {t.supportEmailSent ? "Mailed" : "Email pending"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {loadingDetail && (
        <div className="panel" style={{ marginTop: 20, padding: 20 }}>
          Loading ticket conversation...
        </div>
      )}

      {activeTicket && !loadingDetail && (
        <div className="panel feedback-detail-card">
          <div className="feedback-detail-head">
            <div>
              <h3 style={{ margin: 0 }}>{activeTicket.subject}</h3>
              <p className="feedback-muted" style={{ marginTop: 4 }}>
                <span data-no-translate="true">{activeTicket.ticketId}</span> · {activeTicket.feedbackType} · {activeTicket.relatedModule} · Priority: {activeTicket.priority}
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span className="feedback-mail-pill">
                <Mail size={13} /> Support mail: {activeTicket.supportEmailSent ? "Sent" : "Failed"}
              </span>
              <span className="feedback-mail-pill">
                <Mail size={13} /> Ack mail: {activeTicket.userAckEmailSent ? "Sent" : "Pending"}
              </span>
              <button type="button" className="report-view-button" onClick={() => setActiveTicket(null)}>
                Close
              </button>
            </div>
          </div>

          <div className="feedback-desc-box">{activeTicket.description}</div>

          {activeTicket.latestAdminUpdate && (
            <div className="feedback-admin-note">
              <strong>Latest Support Update:</strong> {activeTicket.latestAdminUpdate}
            </div>
          )}

          {Array.isArray(activeTicket.messages) && activeTicket.messages.length > 0 && (
            <div className="feedback-thread">
              <h4>Conversation</h4>
              {activeTicket.messages.map((m) => (
                <div
                  key={m.id}
                  className={`feedback-msg ${m.senderRole === "ADMIN" ? "from-admin" : "from-user"}`}
                >
                  <div className="feedback-msg-meta">
                    <strong data-no-translate="true">{m.senderName || m.senderEmail}</strong>
                    <span>{m.senderRole}</span>
                  </div>
                  <p>{m.message}</p>
                </div>
              ))}
            </div>
          )}

          <form className="feedback-reply-form" onSubmit={handleReply}>
            <textarea
              rows={2}
              placeholder="Write a follow-up reply (also emailed to FirstCheck Support)..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              required
            />
            <button type="submit" className="primary-button" disabled={sendingReply}>
              <Send size={15} /> {sendingReply ? "Sending..." : "Send Reply"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
