import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  Clock3,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Claim } from "../types";

export default function Dashboard({
  claims,
  loading,
}: {
  claims: Claim[];
  loading: boolean;
}) {
  const total = claims.length;
  const pending = claims.filter((c) => c.status === "pending").length;
  const review = claims.filter((c) => c.status === "needs_review").length;
  const value = claims.reduce((s, c) => s + c.claim_amount, 0);

  // Generate real monthly trend from claims data
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const now = new Date();
  const currentMonth = now.getMonth();

  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(currentMonth - 5 + i);
    const m = d.getMonth();
    return {
      name: months[m],
      claims: claims.filter((c) => new Date(c.created_at).getMonth() === m)
        .length,
    };
  });

  const riskData = [
    { name: "Pending", value: pending || 1 },
    { name: "Needs review", value: review || 0 },
    { name: "Other", value: Math.max(total - pending - review, 0) },
  ];
  const cards = [
    {
      label: "Total claims",
      value: total,
      icon: FileText,
      note: "All registered cases",
    },
    {
      label: "Pending review",
      value: pending,
      icon: Clock3,
      note: "Awaiting assessment",
    },
    {
      label: "High-risk flags",
      value: review,
      icon: AlertTriangle,
      note: "Require senior review",
    },
    {
      label: "Claimed value",
      value: `${value.toLocaleString()} EGP`,
      icon: Banknote,
      note: "Across all claims",
    },
  ];

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow light">Operations workspace</span>
          <h2>{greeting}, Review Officer</h2>
          <p>
            Monitor claim activity, prioritize high-risk cases, and keep your
            review queue moving.
          </p>
        </div>
        <Link className="primary-btn" to="/claims/new">
          Register claim <ArrowUpRight size={18} />
        </Link>
      </section>
      <section className="stats-grid">
        {cards.map(({ label, value, icon: Icon, note }) => (
          <article className="stat-card" key={label}>
            <div className="stat-icon">
              <Icon size={21} />
            </div>
            <div>
              <span>{label}</span>
              <strong>
                {loading ? <div className="skeleton-text short" /> : value}
              </strong>
              <small>{note}</small>
            </div>
          </article>
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-header">
            <div>
              <span className="eyebrow">Trend</span>
              <h3>Claims volume</h3>
            </div>
            <span className="period-chip">Last 6 months</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="claimsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2EA3E0" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2EA3E0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="claims"
                  stroke="#0a6db5"
                  strokeWidth={3}
                  fill="url(#claimsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="panel">
          <div className="panel-header">
            <div>
              <span className="eyebrow">Workload</span>
              <h3>Claim status</h3>
            </div>
          </div>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie
                  data={riskData}
                  dataKey="value"
                  innerRadius={62}
                  outerRadius={86}
                  paddingAngle={4}
                >
                  {riskData.map((_, i) => (
                    <Cell key={i} fill={["#2EA3E0", "#f59e0b", "#003D7A"][i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong>{total}</strong>
              <span>Total</span>
            </div>
          </div>
          <div className="legend">
            <span>
              <i className="blue" />
              Pending
            </span>
            <span>
              <i className="amber" />
              Needs review
            </span>
            <span>
              <i className="green" />
              Other
            </span>
          </div>
        </article>
      </section>
      <section className="panel recent-panel">
        <div className="panel-header">
          <div>
            <span className="eyebrow">Live queue</span>
            <h3>Recent claims</h3>
          </div>
          <Link className="text-link" to="/claims">
            View all claims
          </Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Claim</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {claims.slice(0, 5).map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>CLM-{String(c.id).padStart(4, "0")}</strong>
                    <span>{c.policy_number}</span>
                  </td>
                  <td>{c.customer?.name || `Customer #${c.customer_id}`}</td>
                  <td>
                    {c.vehicle?.brand} {c.vehicle?.model}
                  </td>
                  <td>{c.claim_amount.toLocaleString()} EGP</td>
                  <td>
                    <span className={`status ${c.status}`}>
                      {c.status.replace("_", " ")}
                    </span>
                  </td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {!claims.length && !loading && (
                <tr>
                  <td colSpan={6} className="empty">
                    <ShieldCheck size={28} />
                    <strong>No claims yet</strong>
                    <span>
                      Register your first claim to populate the dashboard.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
