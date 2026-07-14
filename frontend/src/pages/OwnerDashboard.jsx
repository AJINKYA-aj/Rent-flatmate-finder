import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function OwnerDashboard() {
  const [listings, setListings] = useState([]);
  const [error, setError] = useState("");

  async function loadListings() {
    try {
      const { data } = await axiosClient.get("/listings/mine");
      setListings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load listings");
    }
  }

  useEffect(() => {
    loadListings();
  }, []);

  async function handleMarkFilled(id) {
    try {
      await axiosClient.patch(`/listings/${id}/fill`);
      loadListings();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update listing");
    }
  }

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>My Listings</h2>
        <Link to="/owner/create" className="btn btn-primary">
          + New Listing
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {listings.length === 0 && <p className="muted">You haven't created any listings yet.</p>}

      <div className="grid">
        {listings.map((listing) => (
          <div className="card" key={listing._id}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0 }}>{listing.location}</h3>
              <span className="badge badge-mid">{listing.status}</span>
            </div>
            <p className="muted">
              {listing.roomType} · {listing.furnishingStatus}
            </p>
            <p>
              <strong>₹{listing.rent}</strong> / month · Available from{" "}
              {new Date(listing.availableFrom).toLocaleDateString()}
            </p>
            {listing.status === "open" && (
              <button className="btn btn-outline" onClick={() => handleMarkFilled(listing._id)}>
                Mark as Filled
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
