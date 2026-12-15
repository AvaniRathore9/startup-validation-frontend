import "./Subscription.css";
import { useEffect, useState } from "react";
import { Check, Crown, Zap, Clock } from "lucide-react";
import { api } from "./api/client.js";

export default function Subscription() {
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .getSubscriptionUsage()
      .then((res) => {
        if (!cancelled) setUsage(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isPremium = Boolean(usage?.isPremium);

  return (
    <div className="subscription-page">
      <div className="eyebrow">PLANS & BILLING</div>
      <h1>Subscription</h1>
      <p className="subscription-subtitle">
        {loading
          ? "Loading your subscription usage..."
          : `Current Plan: ${usage?.plan || "FREE"} · Ideas used: ${usage?.ideasUsed ?? 0}/${usage?.ideaLimit ?? 3} · Reports used: ${usage?.reportsUsed ?? 0}/${usage?.reportLimit ?? 5}`}
      </p>

      <div className="subscription-grid">
        <div className="subscription-card">
          <div className="plan-icon"><Zap /></div>
          <h2>Free Plan</h2>
          <h1>₹0 <span>/ month</span></h1>
          <p>Get started with basic startup validation.</p>

          <ul>
            <li><Check /> 3 idea validations</li>
            <li><Check /> Real-time 2 km OSM & App Store scan</li>
            <li><Check /> Basic market research</li>
            <li><Check /> Up to 5 validation reports</li>
          </ul>

          <button className="plan-button current" disabled>
            {isPremium ? "Included" : "Current Plan"}
          </button>
        </div>

        <div className="subscription-card premium">
          <div className="plan-header-row">
            <div className="plan-icon"><Crown /></div>
            <span className="coming-soon-badge">Coming Soon</span>
          </div>
          <h2>Premium Plan</h2>
          <h1>₹499 <span>/ month</span></h1>
          <p>Unlock advanced tools for your startup — payment gateway launching soon.</p>

          <ul>
            <li><Check /> Up to 100 idea validations</li>
            <li><Check /> Full 14-section BI reports</li>
            <li><Check /> PDF / Markdown report downloads</li>
            <li><Check /> Shareable investor report links</li>
            <li><Check /> Priority support</li>
          </ul>

          <button
            type="button"
            className="plan-button coming-soon"
            disabled
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Clock size={15} /> {isPremium ? "Active Plan (Admin Assigned)" : "Coming Soon"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
