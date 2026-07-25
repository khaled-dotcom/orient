import {
  AlertTriangle,
  Bot,
  Eye,
  Filter,
  RefreshCw,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import type { Analysis, Claim } from "../types";

interface ClaimsProps {
  claims: Claim[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export default function Claims({ claims, loading, onRefresh }: ClaimsProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [selected, setSelected] = useState<Claim | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return claims.filter((claim) =>
      `${claim.customer?.name} ${claim.policy_number} ${claim.vehicle?.brand} ${claim.vehicle?.model}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [claims, query]);

  function handleSearch(val: string) {
    setQuery(val);
    if (val) {
      searchParams.set("q", val);
    } else {
      searchParams.delete("q");
    }
    setSearchParams(searchParams);
  }

  async function analyze(claim: Claim) {
    try {
      setBusy(claim.id);
      setSelected(claim);
      setError(null);

      const result = await api.analyzeClaim(claim.id);

      setAnalysis(result);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="panel claims-page">
      <div className="page-toolbar">
        <label className="table-search">
          <Search size={18} />

          <input
            value={query}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search by customer, policy, or vehicle"
          />
        </label>

        <button className="secondary-btn" type="button">
          <Filter size={17} />
          Filters
        </button>

        <button
          className="icon-btn bordered"
          type="button"
          aria-label="Refresh claims"
          onClick={() => void onRefresh()}
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {error && (
        <div className="alert error">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Claim ID</th>
              <th>Customer & policy</th>
              <th>Vehicle</th>
              <th>Accident</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((claim) => (
              <tr key={claim.id}>
                <td>
                  <strong>CLM-{String(claim.id).padStart(4, "0")}</strong>

                  <span>
                    {new Date(claim.created_at).toLocaleDateString("en-US")}
                  </span>
                </td>

                <td>
                  <strong>{claim.customer?.name || `Customer #${claim.customer_id}`}</strong>
                  <span>{claim.policy_number}</span>
                </td>

                <td>
                  {claim.vehicle?.brand} {claim.vehicle?.model}
                  <span>{claim.vehicle?.year}</span>
                </td>

                <td className="capitalize">
                  {claim.accident_type.replace(/_/g, " ")}
                </td>

                <td>
                  <strong>
                    {claim.claim_amount.toLocaleString("en-US")} EGP
                  </strong>
                </td>

                <td>
                  <span className={`status ${claim.status}`}>
                    {claim.status.replace(/_/g, " ")}
                  </span>
                </td>

                <td>
                  <div className="claim-actions">
                    <Link className="view-claim-btn" to={`/claims/${claim.id}`}>
                      <Eye size={16} />
                      View
                    </Link>

                    <button
                      className="analyze-btn"
                      type="button"
                      disabled={busy === claim.id}
                      onClick={() => void analyze(claim)}
                    >
                      <Bot size={16} />

                      {busy === claim.id ? "Analyzing..." : "Analyze"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">
                  <Search size={28} />
                  <strong>No claims found</strong>
                  <span>Try using a different search term.</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {loading && <div className="loading-state">Loading claim queue…</div>}

      {analysis && selected && (
        <div className="analysis-drawer">
          <div>
            <span className="eyebrow">
              AI review for CLM-
              {String(selected.id).padStart(4, "0")}
            </span>

            <h3>
              {analysis.risk_level.toUpperCase()} RISK · {analysis.risk_score}
              /100
            </h3>

            <p>{analysis.recommendation}</p>
          </div>

          <div className={`risk-score ${analysis.risk_level}`}>
            <strong>{analysis.risk_score}</strong>
            <span>Risk score</span>
          </div>

          <ul>
            {analysis.reasons.map((reason, index) => (
              <li key={`${reason}-${index}`}>{reason}</li>
            ))}
          </ul>

          <button
            className="icon-btn"
            type="button"
            aria-label="Close analysis"
            onClick={() => setAnalysis(null)}
          >
            ×
          </button>
        </div>
      )}
    </section>
  );
}
