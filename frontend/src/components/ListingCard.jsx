function badgeClass(score) {
  if (score >= 70) return "badge badge-high";
  if (score >= 40) return "badge badge-mid";
  return "badge badge-low";
}

export default function ListingCard({ listing, onExpressInterest, alreadyInterested }) {
  const compat = listing.compatibility;

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h3 style={{ margin: "0 0 0.25rem" }}>{listing.location}</h3>
          <p className="muted" style={{ margin: 0 }}>
            {listing.roomType} · {listing.furnishingStatus}
          </p>
        </div>
        {compat && (
          <span className={badgeClass(compat.score)} title={compat.explanation}>
            {compat.score}% match
          </span>
        )}
      </div>

      <p style={{ margin: "0.75rem 0" }}>
        <strong>₹{listing.rent}</strong> / month · Available from{" "}
        {new Date(listing.availableFrom).toLocaleDateString()}
      </p>

      {compat && <p className="muted">{compat.explanation}</p>}

      {onExpressInterest && (
        <button
          className="btn btn-primary"
          disabled={alreadyInterested}
          onClick={() => onExpressInterest(listing._id)}
        >
          {alreadyInterested ? "Interest Sent" : "Express Interest"}
        </button>
      )}
    </div>
  );
}
