export default function HotelStaySection({
  hotel,
  hotelImage,
  hotelAddress,
  guestPhone,
  guestEmail,
  checkInDate,
  checkOutDate,
  nights,
}) {
  return (
    <section className="ht-stay">
      <div className="ht-hotel">
        <img src={hotelImage} alt={hotel.name} className="ht-hotel__img" />
        <div className="ht-hotel__body">
          <h2>{hotel.name}</h2>
          <p>
            <i className="bi bi-geo-alt-fill" aria-hidden="true" />
            {hotelAddress}
          </p>
          <div className="ht-hotel__contact">
            <span>
              <i className="bi bi-telephone-fill" aria-hidden="true" />
              {/* {guestPhone} */} 987654321
            </span>
            <span>
              <i className="bi bi-envelope-fill" aria-hidden="true" />
              {/* {guestEmail}  */} xyz@gmail.com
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