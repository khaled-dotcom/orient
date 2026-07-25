import { Save, ShieldCheck, User, Car, FileText, AlertTriangle, Image as ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { ClaimInput, Customer, Vehicle } from "../types";

export default function NewClaim({ onCreated }: { onCreated?: () => Promise<void> }) {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  
  const [formData, setFormData] = useState<ClaimInput>({
    customer_id: 0,
    vehicle_id: 0,
    policy_number: "",
    claim_amount: 0,
    previous_claims: 0,
    policy_age_days: 0,
    accident_type: "collision",
    police_report: false,
    photos_attached: false,
    description: "",
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [custs, vehs] = await Promise.all([
          api.getCustomers(),
          api.getVehicles()
        ]);
        setCustomers(custs);
        setVehicles(vehs);
        
        if (custs.length > 0) setFormData(f => ({ ...f, customer_id: custs[0].id }));
        if (vehs.length > 0) setFormData(f => ({ ...f, vehicle_id: vehs[0].id }));
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let finalValue: any = value;
    
    if (type === "checkbox") {
      finalValue = (e.target as HTMLInputElement).checked;
    } else if (type === "number" || name === "customer_id" || name === "vehicle_id") {
      finalValue = Number(value);
    }
    
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.createClaim(formData);
      if (onCreated) await onCreated();
      navigate("/claims");
    } catch (err: any) {
      setError(err.message || "Failed to create claim");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="form-layout">
      <div className="panel claim-form-v3">
        <div className="panel-header" style={{ marginBottom: 24 }}>
          <div>
            <span className="eyebrow">Claim Intake</span>
            <h2>Register New Claim</h2>
          </div>
        </div>
        
        {error && <div className="alert error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          
          <div className="section-heading">
            <span>1</span>
            <div>
              <h3>Policyholder Information</h3>
              <p>Select the customer and the vehicle involved in the claim.</p>
            </div>
          </div>
          
          <div className="form-grid">
            <label>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><User size={14} /> Customer</span>
              <select name="customer_id" value={formData.customer_id} onChange={handleChange} required>
                <option value="" disabled>Select a customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            
            <label>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Car size={14} /> Vehicle</span>
              <select name="vehicle_id" value={formData.vehicle_id} onChange={handleChange} required>
                <option value="" disabled>Select a vehicle</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.vin})</option>)}
              </select>
            </label>
          </div>

          <div className="section-heading">
            <span>2</span>
            <div>
              <h3>Policy & Incident Details</h3>
              <p>Provide information about the policy and what happened.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              <span>Policy Number</span>
              <input name="policy_number" value={formData.policy_number} onChange={handleChange} required placeholder="e.g. POL-12345" />
            </label>
            <label>
              <span>Claim Amount (EGP)</span>
              <input name="claim_amount" type="number" min="0" value={formData.claim_amount} onChange={handleChange} required placeholder="0.00" />
            </label>
            <label>
              <span>Previous Claims</span>
              <input name="previous_claims" type="number" min="0" value={formData.previous_claims} onChange={handleChange} required />
            </label>
            <label>
              <span>Policy Age (Days)</span>
              <input name="policy_age_days" type="number" min="0" value={formData.policy_age_days} onChange={handleChange} required />
            </label>
            <label>
              <span>Accident Type</span>
              <select name="accident_type" value={formData.accident_type} onChange={handleChange} required>
                <option value="collision">Collision</option>
                <option value="theft">Theft</option>
                <option value="fire">Fire</option>
                <option value="total_loss">Total Loss</option>
                <option value="glass">Glass</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>

          <div className="section-heading">
            <span>3</span>
            <div>
              <h3>Documentation & Description</h3>
              <p>Attach relevant documents and describe the incident.</p>
            </div>
          </div>

          <div className="checks">
            <label>
              <input name="police_report" type="checkbox" checked={formData.police_report} onChange={handleChange} />
              <FileText size={16} color="#617084" /> Police report attached
            </label>
            <label>
              <input name="photos_attached" type="checkbox" checked={formData.photos_attached} onChange={handleChange} />
              <ImageIcon size={16} color="#617084" /> Photos provided
            </label>
          </div>
          
          <label className="full">
            <span>Incident Description</span>
            <textarea name="description" rows={4} value={formData.description} onChange={handleChange} placeholder="Describe the incident in detail..." />
          </label>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={() => navigate("/claims")}>Cancel</button>
            <button type="submit" className="primary-btn" disabled={busy}>
              <Save size={16} /> {busy ? "Registering..." : "Submit Claim"}
            </button>
          </div>
        </form>
      </div>
      
      <div className="form-help">
        <div className="help-icon">
          <ShieldCheck size={24} />
        </div>
        <h3>Smart Intake</h3>
        <p>This form uses AI to analyze risk immediately after submission. Please ensure all data is accurate.</p>
        <ul>
          <li><strong>Amount:</strong> Total estimated repair cost.</li>
          <li><strong>Policy Age:</strong> Time since the policy was activated.</li>
          <li><strong>Previous Claims:</strong> Historical claims by this user.</li>
        </ul>
        <div className="alert" style={{ background: '#eaf4ff', border: '1px solid #c9e1fc', color: '#10529d', marginTop: 20 }}>
          <AlertTriangle size={16} /> 
          <span>High-value claims ({'>'} 50,000 EGP) are automatically flagged for manual review.</span>
        </div>
      </div>
    </div>
  );
}
