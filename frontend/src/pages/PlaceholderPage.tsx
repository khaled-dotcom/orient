import { Construction } from "lucide-react";

export default function PlaceholderPage({ title, description }: { title: string; description?: string }) {
  return (
    <section className="panel placeholder">
      <div className="placeholder-icon">
        <Construction />
      </div>
      <span className="eyebrow">Planned module</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      <div className="roadmap-chip">SmartClaim AI roadmap</div>
    </section>
  );
}
