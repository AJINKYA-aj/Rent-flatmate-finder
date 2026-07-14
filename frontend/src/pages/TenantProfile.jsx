import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function TenantProfile() {
  const [form, setForm] = useState({
    preferredLocation: "",
    budgetMin: "",
    budgetMax: "",
    moveInDate: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data } = await axiosClient.get("/tenant/profile");
        setForm({
          preferredLocation: data.preferredLocation,
          budgetMin: data.budgetMin,
          budgetMax: data.budgetMax,
          moveInDate: data.moveInDate.slice(0, 10),
        });
      } catch (err) {
        // No profile yet is expected for new tenants; ignore 404.
      }
    }
    loadProfile();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await axiosClient.put("/tenant/profile", {
        preferredLocation: form.preferredLocation,
        budgetMin: Number(form.budgetMin),
        budgetMax: Number(form.budgetMax),
        moveInDate: form.moveInDate,
      });
      setSuccess("Profile saved. Compatibility scores will refresh on your next browse.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile");
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <div className="card">
        <h2>My Tenant Profile</h2>
        {error && <p className="error-text">{error}</p>}
        {success && <p style={{ color: "var(--success)" }}>{success}</p>}
        <form onSubmit={handleSubmit}>
          <div>
            <label>Preferred Location</label>
            <input
              required
              value={form.preferredLocation}
              onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })}
            />
          </div>
          <div>
            <label>Budget Min (₹)</label>
            <input
              type="number"
              min="0"
              required
              value={form.budgetMin}
              onChange={(e) => setForm({ ...form, budgetMin: e.target.value })}
            />
          </div>
          <div>
            <label>Budget Max (₹)</label>
            <input
              type="number"
              min="0"
              required
              value={form.budgetMax}
              onChange={(e) => setForm({ ...form, budgetMax: e.target.value })}
            />
          </div>
          <div>
            <label>Move-in Date</label>
            <input
              type="date"
              required
              value={form.moveInDate}
              onChange={(e) => setForm({ ...form, moveInDate: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" type="submit">
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
