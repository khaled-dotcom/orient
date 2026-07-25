import { Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api";
import type { Customer, Vehicle } from "../types";

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    owner_id: 0,
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    vin: "",
  });

  async function load() {
    try {
      const [vehData, custData] = await Promise.all([
        api.getVehicles(),
        api.getCustomers(),
      ]);
      setVehicles(vehData);
      setCustomers(custData);
      if (custData.length > 0 && form.owner_id === 0) {
          setForm(f => ({ ...f, owner_id: custData[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = vehicles.filter(
    (v) =>
      v.brand.toLowerCase().includes(query.toLowerCase()) ||
      v.model.toLowerCase().includes(query.toLowerCase()) ||
      v.vin.toLowerCase().includes(query.toLowerCase())
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.createVehicle(form);
      setForm({
        owner_id: customers.length > 0 ? customers[0].id : 0,
        brand: "",
        model: "",
        year: new Date().getFullYear(),
        vin: "",
      });
      setShowModal(false);
      await load();
    } catch (err: any) {
      setError(err.message || "Failed to register vehicle");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel claims-page">
      <div className="page-toolbar">
        <label className="table-search">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vehicles or VIN..."
          />
        </label>
        <button className="primary-btn" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Register Vehicle
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Vehicle</th>
              <th>Year</th>
              <th>VIN</th>
              <th>Owner ID</th>
              <th>Registered Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((v) => (
              <tr key={v.id}>
                <td>
                  <strong>VEH-{v.id}</strong>
                </td>
                <td>
                  {v.brand} {v.model}
                </td>
                <td>{v.year}</td>
                <td>{v.vin}</td>
                <td>CUST-{v.owner_id}</td>
                <td>{new Date(v.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  No vehicles found. Click "Register Vehicle" to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {loading && <div className="loading-state">Loading vehicles...</div>}

      {/* Register Vehicle Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Register Vehicle</h3>
              <button
                className="icon-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            {error && <div className="alert error">{error}</div>}

            <form onSubmit={handleCreate}>
              <label>
                <span>Owner</span>
                <select
                  required
                  value={form.owner_id}
                  onChange={(e) =>
                    setForm({ ...form, owner_id: Number(e.target.value) })
                  }
                >
                  <option value={0} disabled>Select owner</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (CUST-{c.id})
                    </option>
                  ))}
                </select>
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <label>
                  <span>Brand</span>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="Toyota"
                  />
                </label>
                <label>
                  <span>Model</span>
                  <input
                    required
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="Corolla"
                  />
                </label>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <label>
                  <span>Year</span>
                  <input
                    required
                    type="number"
                    min={1980}
                    max={2100}
                    value={form.year}
                    onChange={(e) =>
                      setForm({ ...form, year: Number(e.target.value) })
                    }
                  />
                </label>
                <label>
                  <span>VIN (Vehicle Identification Number)</span>
                  <input
                    required
                    value={form.vin}
                    onChange={(e) => setForm({ ...form, vin: e.target.value })}
                    placeholder="17-character VIN"
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={saving || form.owner_id === 0}>
                  {saving ? "Registering..." : "Register Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
