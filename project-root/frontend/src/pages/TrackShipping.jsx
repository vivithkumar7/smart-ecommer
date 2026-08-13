const shipments = [
  { id: "TRK-1024", status: "In transit", eta: "2 days", location: "Dallas, TX" },
  { id: "TRK-1025", status: "Delivered", eta: "Delivered", location: "Austin, TX" },
  { id: "TRK-1026", status: "Out for delivery", eta: "Today", location: "San Francisco, CA" },
];

export default function TrackShipping() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div>
          <h1>Track Shipping</h1>
          <p>See the latest shipment updates and delivery status for your orders.</p>
        </div>
      </div>

      <div className="card">
        <h2>Current shipments</h2>
        <div className="shipment-list">
          {shipments.map((shipment) => (
            <div className="shipment-card" key={shipment.id}>
              <div>
                <strong>{shipment.id}</strong>
                <p>{shipment.location}</p>
              </div>
              <div>
                <span className="status-pill">{shipment.status}</span>
                <p style={{ margin: "8px 0 0", color: "var(--muted)" }}>ETA: {shipment.eta}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
