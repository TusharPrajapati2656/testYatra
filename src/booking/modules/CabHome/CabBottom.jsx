import "./CabBottom.css";

const VALUE_PROPS = [
  {
    id: "verified-drivers",
    icon: "bi-patch-check-fill",
    title: "Verified drivers",
    description: "Background-checked drivers with real-time trip tracking.",
  },
  {
    id: "transparent-pricing",
    icon: "bi-cash-coin",
    title: "No surge pricing",
    description: "The fare you see at search is the fare you pay.",
  },
  {
    id: "free-cancellation",
    icon: "bi-x-circle",
    title: "Free cancellation",
    description: "Cancel up to 1 hour before pickup at no extra cost.",
  },
  {
    id: "support",
    icon: "bi-headset",
    title: "24/7 support",
    description: "Round-the-clock help for any change or emergency.",
  },
];

const VEHICLE_CLASSES = [
  {
    id: "hatchback",
    label: "Hatchback",
    seats: "4 seats",
    image:
      "https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=600",
  },
  {
    id: "sedan",
    label: "Sedan",
    seats: "4 seats",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=600",
  },
  {
    id: "suv",
    label: "SUV",
    seats: "6 seats",
    image:
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=600",
  },
  {
    id: "innova",
    label: "Innova Crysta",
    seats: "6 seats",
    image:
      "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?q=80&w=600",
  },
];

export default function CabBottom() {
  return (
    <section className="cb-section" aria-labelledby="cb-heading">
      <div className="cb-wrap">
        <h2 id="cb-heading" className="cb-heading">
          Why book cabs with us
        </h2>

        <ul className="cb-value-grid">
          {VALUE_PROPS.map((prop) => (
            <li key={prop.id} className="cb-value-card">
              <i className={`bi ${prop.icon} cb-value-icon`} aria-hidden="true" />
              <h3 className="cb-value-title">{prop.title}</h3>
              <p className="cb-value-desc">{prop.description}</p>
            </li>
          ))}
        </ul>

        <h2 className="cb-heading cb-heading-secondary">Choose your ride</h2>

        <ul className="cb-fleet-grid">
          {VEHICLE_CLASSES.map((vehicle) => (
            <li key={vehicle.id} className="cb-fleet-card">
              <img
                src={vehicle.image}
                alt={`${vehicle.label} available for cab booking`}
                className="cb-fleet-image"
                loading="lazy"
              />
              <div className="cb-fleet-meta">
                <span className="cb-fleet-label">{vehicle.label}</span>
                <span className="cb-fleet-seats">{vehicle.seats}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
