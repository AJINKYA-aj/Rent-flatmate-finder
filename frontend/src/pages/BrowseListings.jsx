import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import ListingCard from "../components/ListingCard";

export default function BrowseListings() {
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({ location: "", budgetMin: "", budgetMax: "" });
  const [interestedIds, setInterestedIds] = useState(new Set());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadListings() {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.location) params.location = filters.location;
      if (filters.budgetMin) params.budgetMin = filters.budgetMin;
      if (filters.budgetMax) params.budgetMax = filters.budgetMax;

      const { data } = await axiosClient.get("/listings/browse", { params });
      setListings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load listings");
    } finally {
      setLoading(false);
    }
  }

  async function loadMyInterests() {
    try {
      const { data } = await axiosClient.get("/interests/tenant");
      setInterestedIds(new Set(data.map((i) => i.listingId?._id).filter(Boolean)));
    } catch (err) {
      // Non-fatal for the browse page.
    }
  }

  useEffect(() => {
    loadListings();
    loadMyInterests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleExpressInterest(listingId) {
    try {
      await axiosClient.post("/interests", { listingId });
      setInterestedIds((prev) => new Set(prev).add(listingId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send interest");
    }
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadListings();
  }

  return (
    <div className="container">
      <h2>Browse Listings</h2>

      <form className="card" onSubmit={handleFilterSubmit} style={{ flexDirection: "row", flexWrap: "wrap", gap: "0.75rem", alignItems: "flex-end" }}>
        <div style={{ flex: "1 1 160px" }}>
          <label>Location</label>
          <input
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            placeholder="e.g. Pune"
          />
        </div>
        <div style={{ flex: "1 1 120px" }}>
          <label>Min Budget</label>
          <input
            type="number"
            value={filters.budgetMin}
            onChange={(e) => setFilters({ ...filters, budgetMin: e.target.value })}
          />
        </div>
        <div style={{ flex: "1 1 120px" }}>
          <label>Max Budget</label>
          <input
            type="number"
            value={filters.budgetMax}
            onChange={(e) => setFilters({ ...filters, budgetMax: e.target.value })}
          />
        </div>
        <button className="btn btn-primary" type="submit">
          Filter
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}
      {loading && <p className="muted">Loading listings…</p>}
      {!loading && listings.length === 0 && <p className="muted">No listings match your criteria.</p>}

      <div className="grid">
        {listings.map((listing) => (
          <ListingCard
            key={listing._id}
            listing={listing}
            onExpressInterest={handleExpressInterest}
            alreadyInterested={interestedIds.has(listing._id)}
          />
        ))}
      </div>
    </div>
  );
}
