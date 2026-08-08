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
        <img src={hotelImage} alt={hotel?.name || "Hotel"} className="ht-hotel__img" />
        <div className="ht-hotel__body">
          <h2>{hotel?.name}</h2>
          <p>
            <i className="bi bi-geo-alt-fill" aria-hidden="true" />
            {hotelAddress}
          </p>
          <div className="ht-hotel__contact">
            <span>
              <i className="bi bi-telephone-fill" aria-hidden="true" />
              {displayPhone}
            </span>
            <span>
              <i className="bi bi-envelope-fill" aria-hidden="true" />
              {displayEmail}
            </span>
          </div>
        </div>
      </div>

      <div className="ht-dates">
        <div className="ht-dates__col">
          <span>Check-in</span>
          <strong>{checkInDate}</strong>
          <small>From 2:00 PM</small>
        </div>
        <div className="ht-dates__mid">
          <i className="bi bi-moon-stars-fill" aria-hidden="true" />
          <span>
            {nights} night{nights > 1 ? "s" : ""}
          </span>
        </div>
        <div className="ht-dates__col ht-dates__col--end">
          <span>Check-out</span>
          <strong>{checkOutDate}</strong>
          <small>Until 11:00 AM</small>
        </div>
      </div>
    </section>
  );
}