import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CalendarDays,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ClipboardList,
  FileText,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import type { Analysis, Claim } from "../types";

interface ClaimDetailsProps {
  claims: Claim[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

function formatDate(date: string | null) {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date: string | null) {
  if (!date) return "Not provided";

  return new Date(date).toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatLabel(value: string) {
  return value.replace(/_/g, " ");
}

export default function ClaimDetails({
  claims,
  loading,
  onRefresh,
}: ClaimDetailsProps) {
  const { id } = useParams();
  const claimId = Number(id);

  const claim = claims.find((item) => item.id === claimId);

  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  async function handleStatusUpdate(status: string) {
    if (!claim) return;
    try {
      setUpdatingStatus(true);
      await api.updateClaimStatus(claim.id, status);
      await onRefresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function analyzeClaim() {
    if (!claim) return;

    try {
      setAnalyzing(true);
      setAnalysisError("");

      const result = await api.analyzeClaim(claim.id);

      setAnalysis(result);
      await onRefresh();
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Could not analyze this claim.",
      );
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <section className="panel claim-details-loading">
        Loading claim details…
      </section>
    );
  }

  if (!claim) {
    return (
      <section className="panel claim-not-found">
        <AlertTriangle size={42} />

        <h2>Claim not found</h2>

        <p>The requested claim does not exist or may have been removed.</p>

        <Link to="/claims" className="primary-btn">
          <ArrowLeft size={17} />
          Back to claims
        </Link>
      </section>
    );
  }

  const claimReference = `CLM-${String(claim.id).padStart(4, "0")}`;

  return (
    <div className="claim-details-page">
      <div className="details-page-header">
        <div>
          <Link to="/claims" className="back-link">
            <ArrowLeft size={17} />
            Back to claims
          </Link>

          <div className="claim-title-row">
            <div>
              <span className="eyebrow">Claim reference</span>
              <h2>{claimReference}</h2>
            </div>

            <span className={`status ${claim.status}`}>
              {formatLabel(claim.status)}
            </span>
          </div>

          <p>
            Registered on {formatDateTime(claim.created_at)} for policy{" "}
            <strong>{claim.policy_number}</strong>.
          </p>
        </div>

        <button
          className="primary-btn"
          type="button"
          disabled={analyzing}
          onClick={() => void analyzeClaim()}
        >
          <Bot size={18} />
          {analyzing ? "Analyzing claim..." : "Run AI Analysis"}
        </button>
      </div>

      {analysisError && (
        <div className="alert error">
          <AlertTriangle size={18} />
          {analysisError}
        </div>
      )}

      <div className="claim-details-grid">
        <div className="claim-details-main">
          <section className="panel details-section">
            <div className="details-section-heading">
              <UserRound size={20} />

              <div>
                <span className="eyebrow">Policy holder</span>
                <h3>Customer Information</h3>
              </div>
            </div>

            <div className="information-grid">
              <div className="information-item">
                <span>Customer name</span>
                <strong>{claim.customer?.name}</strong>
              </div>

              <div className="information-item">
                <span>Policy number</span>
                <strong>{claim.policy_number}</strong>
              </div>

              <div className="information-item">
                <span>Policy age</span>
                <strong>{claim.policy_age_days} days</strong>
              </div>

              <div className="information-item">
                <span>Previous claims</span>
                <strong>{claim.previous_claims}</strong>
              </div>
            </div>
          </section>

          <section className="panel details-section">
            <div className="details-section-heading">
              <Car size={20} />

              <div>
                <span className="eyebrow">Insured vehicle</span>
                <h3>Vehicle Information</h3>
              </div>
            </div>

            <div className="information-grid">
              <div className="information-item">
                <span>Brand</span>
                <strong>{claim.vehicle?.brand}</strong>
              </div>

              <div className="information-item">
                <span>Model</span>
                <strong>{claim.vehicle?.model}</strong>
              </div>

              <div className="information-item">
                <span>Manufacturing year</span>
                <strong>{claim.vehicle?.year}</strong>
              </div>

              <div className="information-item">
                <span>Claimed amount</span>
                <strong>
                  {claim.claim_amount.toLocaleString("en-US")} EGP
                </strong>
              </div>
            </div>
          </section>

          <section className="panel details-section">
            <div className="details-section-heading">
              <ClipboardList size={20} />

              <div>
                <span className="eyebrow">Incident record</span>
                <h3>Accident Information</h3>
              </div>
            </div>

            <div className="information-grid">
              <div className="information-item">
                <span>Accident type</span>
                <strong className="capitalize">
                  {formatLabel(claim.accident_type)}
                </strong>
              </div>

              <div className="information-item">
                <span>Accident date</span>
                <strong>{formatDateTime(claim.accident_at)}</strong>
              </div>
            </div>

            <div className="description-box">
              <span>Description</span>

              <p>
                {claim.description?.trim() ||
                  "No accident description was provided."}
              </p>
            </div>
          </section>

          <section className="panel details-section">
            <div className="details-section-heading">
              <FileText size={20} />

              <div>
                <span className="eyebrow">Evidence review</span>
                <h3>Documents and Attachments</h3>
              </div>
            </div>

            <div className="documents-grid">
              <div
                className={`document-card ${
                  claim.police_report ? "available" : "missing"
                }`}
              >
                <div className="document-icon">
                  <FileText size={20} />
                </div>

                <div>
                  <strong>Police Report</strong>

                  <span>
                    {claim.police_report
                      ? "Document marked as attached"
                      : "Document is currently missing"}
                  </span>
                </div>

                {claim.police_report ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <AlertTriangle size={19} />
                )}
              </div>

              <div
                className={`document-card ${
                  claim.photos_attached ? "available" : "missing"
                }`}
              >
                <div className="document-icon">
                  <Camera size={20} />
                </div>

                <div>
                  <strong>Damage Photos</strong>

                  <span>
                    {claim.photos_attached
                      ? "Photos marked as attached"
                      : "Damage photos are currently missing"}
                  </span>
                </div>

                {claim.photos_attached ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <AlertTriangle size={19} />
                )}
              </div>
            </div>
          </section>

          {analysis && (
            <section className="panel ai-analysis-panel">
              <div className="details-section-heading">
                <Bot size={21} />

                <div>
                  <span className="eyebrow light">AI decision support</span>
                  <h3>Risk Analysis Result</h3>
                </div>
              </div>

              <div className="analysis-result-layout">
                <div className={`risk-score ${analysis.risk_level}`}>
                  <strong>{analysis.risk_score}</strong>
                  <span>Risk score</span>
                </div>

                <div className="analysis-summary">
                  <span
                    className={`analysis-risk-label ${analysis.risk_level}`}
                  >
                    {analysis.risk_level} risk
                  </span>

                  <h4>{analysis.recommendation}</h4>

                  <ul>
                    {analysis.reasons.map((reason, index) => (
                      <li key={`${reason}-${index}`}>{reason}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="ai-disclaimer">
                <ShieldCheck size={17} />

                <span>
                  This result provides decision support only. The final decision
                  must be made by an authorized claim reviewer.
                </span>
              </div>
            </section>
          )}
        </div>

        <aside className="claim-details-side">
          <section className="panel timeline-panel">
            <div className="details-section-heading">
              <CalendarDays size={20} />

              <div>
                <span className="eyebrow">Workflow</span>
                <h3>Claim Timeline</h3>
              </div>
            </div>

            <div className="claim-timeline">
              <div className="timeline-item completed">
                <span className="timeline-marker">
                  <CheckCircle2 size={14} />
                </span>

                <div>
                  <strong>Claim registered</strong>
                  <span>{formatDateTime(claim.created_at)}</span>
                </div>
              </div>

              <div
                className={`timeline-item ${
                  claim.police_report || claim.photos_attached
                    ? "completed"
                    : "current"
                }`}
              >
                <span className="timeline-marker">
                  <FileText size={14} />
                </span>

                <div>
                  <strong>Documents received</strong>
                  <span>
                    {claim.police_report && claim.photos_attached
                      ? "Required evidence available"
                      : "Some evidence is still missing"}
                  </span>
                </div>
              </div>

              <div
                className={`timeline-item ${
                  analysis ? "completed" : "current"
                }`}
              >
                <span className="timeline-marker">
                  <Bot size={14} />
                </span>

                <div>
                  <strong>AI risk assessment</strong>
                  <span>
                    {analysis
                      ? `Completed with ${analysis.risk_level} risk`
                      : "Waiting for analysis"}
                  </span>
                </div>
              </div>

              <div className={`timeline-item ${['approved', 'rejected'].includes(claim.status) ? 'completed' : 'upcoming'}`}>
                <span className="timeline-marker">
                  <UserRound size={14} />
                </span>

                <div>
                  <strong>Reviewer decision</strong>
                  {['approved', 'rejected'].includes(claim.status) ? (
                    <span className="capitalize">Decision made: {formatLabel(claim.status)}</span>
                  ) : (
                    <span>Pending authorized review</span>
                  )}
                  {user?.role === 'admin' && !['approved', 'rejected'].includes(claim.status) && (
                    <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                       <button className="primary-btn" disabled={updatingStatus} onClick={() => void handleStatusUpdate('approved')}>
                         <Check size={16} /> Approve
                       </button>
                       <button className="secondary-btn" disabled={updatingStatus} onClick={() => void handleStatusUpdate('rejected')}>
                         <X size={16} /> Reject
                       </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="timeline-item upcoming">
                <span className="timeline-marker">
                  <ShieldCheck size={14} />
                </span>

                <div>
                  <strong>Final settlement</strong>
                  <span>Not started</span>
                </div>
              </div>
            </div>
          </section>

          <section className="panel claim-summary-panel">
            <span className="eyebrow">Claim summary</span>
            <h3>{claimReference}</h3>

            <div className="summary-row">
              <span>Status</span>
              <strong className="capitalize">
                {formatLabel(claim.status)}
              </strong>
            </div>

            <div className="summary-row">
              <span>Accident</span>
              <strong className="capitalize">
                {formatLabel(claim.accident_type)}
              </strong>
            </div>

            <div className="summary-row">
              <span>Amount</span>
              <strong>{claim.claim_amount.toLocaleString("en-US")} EGP</strong>
            </div>

            <div className="summary-row">
              <span>Evidence</span>
              <strong>
                {
                  [claim.police_report, claim.photos_attached].filter(Boolean)
                    .length
                }
                /2 available
              </strong>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
