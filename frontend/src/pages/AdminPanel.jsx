import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [activity, setActivity] = useState(null);
  const [error, setError] = useState("");

  async function loadAll() {
    try {
      const [usersRes, listingsRes, activityRes] = await Promise.all([
        axiosClient.get("/admin/users"),
        axiosClient.get("/admin/listings"),
        axiosClient.get("/admin/activity"),
      ]);
      setUsers(usersRes.data);
      setListings(listingsRes.data);
      setActivity(activityRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin data");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleDeleteUser(id) {
    try {
      await axiosClient.delete(`/admin/users/${id}`);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    }
  }

  async function handleDeleteListing(id) {
    try {
      await axiosClient.delete(`/admin/listings/${id}`);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete listing");
    }
  }

  return (
    <div className="container">
      <h2>Admin Panel</h2>
      {error && <p className="error-text">{error}</p>}

      {activity && (
        <div className="card">
          <h3>Platform Activity</h3>
          <div className="grid">
            <div>Total Users: <strong>{activity.totalUsers}</strong></div>
            <div>Total Listings: <strong>{activity.totalListings}</strong></div>
            <div>Open Listings: <strong>{activity.openListings}</strong></div>
            <div>Interest Requests: <strong>{activity.totalInterestRequests}</strong></div>
            <div>Messages Sent: <strong>{activity.totalMessages}</strong></div>
          </div>
        </div>
      )}

      <div className="card">
        <h3>Manage Users</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <button className="btn btn-danger" onClick={() => handleDeleteUser(u._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Manage Listings</h3>
        <table>
          <thead>
            <tr>
              <th>Location</th>
              <th>Owner</th>
              <th>Rent</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l._id}>
                <td>{l.location}</td>
                <td>{l.ownerId?.name}</td>
                <td>₹{l.rent}</td>
                <td>{l.status}</td>
                <td>
                  <button className="btn btn-danger" onClick={() => handleDeleteListing(l._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
