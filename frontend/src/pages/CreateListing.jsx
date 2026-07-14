import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function CreateListing() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    location: "",
    rent: "",
    availableFrom: "",
    roomType: "single",
    furnishingStatus: "unfurnished",
    photosText: "",
  });
  const [photoFiles, setPhotoFiles] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const urlPhotos = form.photosText
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean);

      let uploadedPhotos = [];
      if (photoFiles.length > 0) {
        const formData = new FormData();
        photoFiles.forEach((file) => formData.append("photos", file));
        const { data } = await axiosClient.post("/uploads/photos", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedPhotos = data.urls;
      }

      // Both upload methods feed the same `photos` field on the listing.
      const photos = [...uploadedPhotos, ...urlPhotos];

      await axiosClient.post("/listings", {
        location: form.location,
        rent: Number(form.rent),
        availableFrom: form.availableFrom,
        roomType: form.roomType,
        furnishingStatus: form.furnishingStatus,
        photos,
      });

      navigate("/owner");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create listing");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <div className="card">
        <h2>New Listing</h2>
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div>
            <label>Location</label>
            <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div>
            <label>Rent (₹ / month)</label>
            <input
              type="number"
              min="0"
              required
              value={form.rent}
              onChange={(e) => setForm({ ...form, rent: e.target.value })}
            />
          </div>
          <div>
            <label>Available From</label>
            <input
              type="date"
              required
              value={form.availableFrom}
              onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
            />
          </div>
          <div>
            <label>Room Type</label>
            <select value={form.roomType} onChange={(e) => setForm({ ...form, roomType: e.target.value })}>
              <option value="single">Single</option>
              <option value="shared">Shared</option>
              <option value="1bhk">1 BHK</option>
              <option value="2bhk">2 BHK</option>
              <option value="3bhk">3 BHK</option>
            </select>
          </div>
          <div>
            <label>Furnishing Status</label>
            <select
              value={form.furnishingStatus}
              onChange={(e) => setForm({ ...form, furnishingStatus: e.target.value })}
            >
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="fully-furnished">Fully Furnished</option>
            </select>
          </div>
          <div>
            <label>Upload Photos (optional)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setPhotoFiles(Array.from(e.target.files))}
            />
            {photoFiles.length > 0 && (
              <p className="muted">{photoFiles.length} file(s) selected</p>
            )}
          </div>
          <div>
            <label>Or Photo URLs (comma separated, optional)</label>
            <textarea
              rows={2}
              value={form.photosText}
              onChange={(e) => setForm({ ...form, photosText: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Creating…" : "Create Listing"}
          </button>
        </form>
      </div>
    </div>
  );
}
