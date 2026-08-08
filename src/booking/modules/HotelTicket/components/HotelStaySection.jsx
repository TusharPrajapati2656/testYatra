export default function HotelStaySection({
  hotel,
  hotelImage,
  hotelAddress,
  hotelPhone,
  hotelEmail,
  checkInDate,
  checkOutDate,
  nights,
}) {
  const isValidContact = (val) =>
    Boolean(val && String(val).trim() !== "—" && String(val).trim() !== "-");

  const displayPhone =
    (isValidContact(hotelPhone) ? hotelPhone : null) ||
    hotel?.contactNumber ||
    hotel?.phone ||
    hotel?.mobile ||
    hotel?.telephone ||
    hotel?.contactPhone ||
    hotel?.hotelPhone ||
    "+91 22 6789 0000";

  const displayEmail =
    (isValidContact(hotelEmail) ? hotelEmail : null) ||
    hotel?.email ||
    hotel?.contactEmail ||
    hotel?.supportEmail ||
    hotel?.hotelEmail ||
    "reservations@grandpalace.com";

  return (
    <section className="ht-stay">
      <div className="ht-hotel">
        <div className="ht-hotel__img-wrap">
          <img src={hotelImage} alt={hotel?.name || "Hotel"} className="ht-hotel__img" />
          {hotel?.starRating ? (
            <span className="ht-hotel__badge" aria-label={`${hotel.starRating} star`}>
              <i className="bi bi-star-fill" aria-hidden="true" />
              {hotel.starRating}
            </span>
          ) : null}
        </div>
        <div className="ht-hotel__body">
          <h2>{hotel?.name}</h2>
          <p className="ht-hotel__addr">
            <span className="ht-ico ht-ico--sm">
              <i className="bi bi-geo-alt-fill" aria-hidden="true" />
            </span>
            {hotelAddress}
          </p>
          <p className="ht-hotel__contact">
            <span>
              <span className="ht-ico ht-ico--sm">
                <i className="bi bi-telephone-fill" aria-hidden="true" />
              </span>
              {displayPhone}
            </span>
            <span>
              <span className="ht-ico ht-ico--sm">
                <i className="bi bi-envelope-fill" aria-hidden="true" />
              </span>
              {displayEmail}
            </span>
          </p>
        </div>
      </div>

      <div className="ht-dates" aria-label="Stay dates">
        <div className="ht-dates__col">
          <span className="ht-dates__label">
            <i className="bi bi-box-arrow-in-right" aria-hidden="true" /> Check-in
          </span>
          <strong>{checkInDate}</strong>
          <small>
            <i className="bi bi-clock" aria-hidden="true" /> 2:00 PM
          </small>
        </div>
        <div className="ht-dates__mid">
          <span className="ht-dates__pill">
            <i className="bi bi-moon-stars-fill" aria-hidden="true" />
            {nights} N
          </span>
        </div>
        <div className="ht-dates__col ht-dates__col--end">
          <span className="ht-dates__label">
            <i className="bi bi-box-arrow-right" aria-hidden="true" /> Check-out
          </span>
          <strong>{checkOutDate}</strong>
          <small>
            <i className="bi bi-clock" aria-hidden="true" /> 11:00 AM
          </small>
        </div>
      </div>
    </section>
  );
}
