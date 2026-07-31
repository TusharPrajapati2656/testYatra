import "../styles/sidebar.css";

const BADGES = [
  { icon: "bi-shield-lock-fill", label: "Secure payment" },
  { icon: "bi-arrow-counterclockwise", label: "Free cancellation*" },
  { icon: "bi-headset", label: "24×7 support" },
];

export default function TrustBadges() {
  return (
    <div className="hgd-trust-mini">
      {BADGES.map(({ icon, label }) => (
        <div key={label}>
          <i className={`bi ${icon}`} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}