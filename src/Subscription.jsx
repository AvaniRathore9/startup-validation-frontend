
import "./Subscription.css";
import { Check, Crown, Zap } from "lucide-react";

export default function Subscription() {
  return (
    <div className="subscription-page">
      <div className="eyebrow">PLANS & BILLING</div>
      <h1>Subscription</h1>
      <p className="subscription-subtitle">
        Choose the right plan to validate your startup ideas.
      </p>

      <div className="subscription-grid">
        <div className="subscription-card">
          <div className="plan-icon"><Zap /></div>
          <h2>Free Plan</h2>
          <h1>₹0 <span>/ month</span></h1>
          <p>Get started with basic startup validation.</p>

          <ul>
            <li><Check /> 3 idea validations</li>
            <li><Check /> Basic market research</li>
            <li><Check /> Basic competitor analysis</li>
            <li><Check /> Basic reports</li>
          </ul>

          <button className="plan-button current">
            Current Plan
          </button>
        </div>

        <div className="subscription-card premium">
          <div className="plan-icon"><Crown /></div>
          <h2>Premium Plan</h2>
          <h1>₹499 <span>/ month</span></h1>
          <p>Unlock advanced tools for your startup.</p>

          <ul>
            <li><Check /> Unlimited idea validations</li>
            <li><Check /> Detailed market research</li>
            <li><Check /> Advanced competitor analysis</li>
            <li><Check /> Advanced analytics</li>
            <li><Check /> Downloadable reports</li>
            <li><Check /> Priority support</li>
          </ul>

          <button
            className="plan-button upgrade"
            onClick={() => alert("Payment gateway will be connected later.")}
          >
            Upgrade to Premium
          </button>
        </div>
      </div>
    </div>
  );
}
