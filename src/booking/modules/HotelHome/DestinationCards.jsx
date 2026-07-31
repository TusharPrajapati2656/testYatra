import { useNavigate } from "react-router-dom";
import { destinationLinks } from "./data/destinationLinks";
import "./DestinationCards.css";

export default function DestinationCards({
  items = destinationLinks,
  title = "Popular destinations",
  subtitle = "Explore stays by city",
}) {
  const navigate = useNavigate();

  const handleOpen = (item) => {
    navigate("/hotel-search-results", {
      state: {
        city: item.city,
        destination: item.city,
        checkIn: "2026-06-01",
        checkInDate: "2026-06-01",
        checkOut: "2026-06-02",
        checkOutDate: "2026-06-02",
        nights: 1,
        rooms: 1,
        guests: 2,
        adults: 2,
        location: item.location,
        hotelTypes: item.types,
      },
    });
  };

  if (!items?.length) return null;

  return (
    <section className="dest-cards" aria-labelledby="dest-cards-heading">
      <div className="dest-cards__inner">
        <header className="dest-cards__header">
          <h2 id="dest-cards-heading" className="dest-cards__title">
            {title}
          </h2>
          {subtitle && <p className="dest-cards__subtitle">{subtitle}</p>}
        </header>

        <div className="dest-cards__rail" role="list">
          {items.map((item) => (
            <article
              key={item.id}
              className="dest-card"
              role="listitem"
              tabIndex={0}
              onClick={() => handleOpen(item)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpen(item);
                }
              }}
              aria-label={`Search hotels in ${item.city}`}
            >
              <span className="dest-card__accent" aria-hidden="true" />
              <div className="dest-card__thumb">
                <img src={item.image} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="dest-card__text">
                <div className="dest-card__row">
                  <h3 className="dest-card__city">{item.city}</h3>
                  <span className="dest-card__pin">{item.location}</span>
                </div>
                <p className="dest-card__types">{item.types.join(" · ")}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}