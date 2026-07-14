import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

function statusBadgeClass(status) {
  if (status === "accepted") return "badge badge-high";
  if (status === "declined") return "badge badge-low";
  return "badge badge-mid";
}

export default function InterestRequests() {
  const { user } = useAuth();
  const isOwner = user?.role === "owner";
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  async function loadRequests() {
    try {
      const endpoint = isOwner ? "/interests/owner" : "/interests/tenant";
      const { data } = await axiosClient.get(endpoint);
      setRequests(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load interest requests");
    }
  }

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwner]);

  async function handleRespond(id, decision) {
    try {
      await axiosClient.patch(`/interests/${id}/respond`, { decision });
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to respond to request");
    }
  }

  return (
    <div className="container">
      <h2>{isOwner ? "Interest Requests" : "My Interests"}</h2>
      {error && <p className="error-text">{error}</p>}
      {requests.length === 0 && <p className="muted">No interest requests yet.</p>}

      <div className="grid">
        {requests.map((req) => (
          <div className="card" key={req._id}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{req.listingId?.location}</strong>
              <span className={statusBadgeClass(req.status)}>{req.status}</span>
            </div>
            {isOwner && <p className="muted">Tenant: {req.tenantId?.name} ({req.tenantId?.email})</p>}
            <p className="muted">₹{req.listingId?.rent} / month · {req.listingId?.roomType}</p>

            {isOwner && req.status === "pending" && (
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn btn-success" onClick={() => handleRespond(req._id, "accepted")}>
                  Accept
                </button>
                <button className="btn btn-danger" onClick={() => handleRespond(req._id, "declined")}>
                  Decline
                </button>
              </div>
            )}

            {req.status === "accepted" && (
              <Link className="btn btn-outline" to={`/chat/${req._id}`}>
                Open Chat
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
