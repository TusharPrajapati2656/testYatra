import { useMemo, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import Footer from "../../../../components/common/Footer/Footer";
import { getCabFareBreakup } from "../../shared/cabData";
import { fetchCabTourByIdApi } from "../../../../services/cabService";
import "./TaxiTourDetails.css";

const CAB_CAR_IMAGES = {
  sedan: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80",
  ertiga: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80",
  carens: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80",
  hycross: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
  crysta: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80",
};

const DEFAULT_TOURS_DATA = {
  "delhi-jaipur-taxi": {
    fromCity: "Delhi",
    toCity: "Jaipur",
    distanceKm: 275,
    cabs: [
      { id: "sedan", title: "Sedan Taxi Cabs", model: "Maruti Suzuki Dzire", seats: 4, oneWayFare: 3000, returnRate: "Rs 11 per km", desc: "Minimum charge per day of Rs 2,500 for return trip.", image: CAB_CAR_IMAGES.sedan },
      { id: "ertiga", title: "Ertiga Taxi Cab", model: "Maruti Ertiga", seats: 6, oneWayFare: 4500, returnRate: "Rs 14 per km", desc: "All Ertiga cabs are CNG, so luggage will be also placed on top carrier.", image: CAB_CAR_IMAGES.ertiga },
      { id: "carens", title: "Carens Taxi Cab", model: "Kia Carens", seats: 6, oneWayFare: 5500, returnRate: "Rs 15 per km", desc: "This is our new Diesel, almost same size as Ertiga, best for 5-6 people group.", image: CAB_CAR_IMAGES.carens },
      { id: "hycross", title: "Hycross Taxi Cab", model: "Toyota Innova Hycross", seats: 7, oneWayFare: 6500, returnRate: "Rs 16 per km", desc: "Book the new Innova Cab, the Toyota Innova Hycross Petrol car, best for 6 people group", image: CAB_CAR_IMAGES.hycross },
    ]
  },
  "delhi-manali-taxi": {
    fromCity: "Delhi",
    toCity: "Manali",
    distanceKm: 550,
    cabs: [
      { id: "sedan", title: "Sedan Taxi Cabs", model: "Maruti Suzuki Dzire", seats: 4, oneWayFare: 5999, returnRate: "Rs 10 per km", desc: "Minimum charge per day of Rs 2,500 for return trip.", image: CAB_CAR_IMAGES.sedan },
      { id: "ertiga", title: "Ertiga Taxi Cab", model: "Maruti Ertiga", seats: 6, oneWayFare: 9000, returnRate: "Rs 14 per km", desc: "All Ertiga cabs are CNG, so luggage will be also placed on top carrier.", image: CAB_CAR_IMAGES.ertiga },
      { id: "carens", title: "Carens Taxi Cab", model: "Kia Carens", seats: 6, oneWayFare: 11000, returnRate: "Rs 15 per km", desc: "This is our new Diesel, almost same size as Ertiga, best for 5-6 people group.", image: CAB_CAR_IMAGES.carens },
      { id: "hycross", title: "Hycross Taxi Cab", model: "Toyota Innova Hycross", seats: 7, oneWayFare: 12000, returnRate: "Rs 16 per km", desc: "Book the new Innova Cab, the Toyota Innova Hycross Petrol car, best for 6 people group", image: CAB_CAR_IMAGES.hycross },
    ]
  },
  "delhi-agra-taxi": {
    fromCity: "Delhi",
    toCity: "Agra",
    distanceKm: 250,
    cabs: [
      { id: "sedan", title: "Sedan Taxi Cabs", model: "Maruti Suzuki Dzire", seats: 4, oneWayFare: 3000, returnRate: "Rs 11 per km", desc: "Same day return trip fare starts at Rs 11/km.", image: CAB_CAR_IMAGES.sedan },
      { id: "ertiga", title: "Ertiga Taxi Cab", model: "Maruti Ertiga", seats: 6, oneWayFare: 4200, returnRate: "Rs 14 per km", desc: "Spacious Ertiga cab with luggage roof carrier.", image: CAB_CAR_IMAGES.ertiga },
      { id: "carens", title: "Carens Taxi Cab", model: "Kia Carens", seats: 6, oneWayFare: 5200, returnRate: "Rs 15 per km", desc: "Smooth diesel ride for 5-6 family members.", image: CAB_CAR_IMAGES.carens },
      { id: "hycross", title: "Hycross Taxi Cab", model: "Toyota Innova Hycross", seats: 7, oneWayFare: 6200, returnRate: "Rs 16 per km", desc: "Luxury automatic petrol cab for Agra same day tour.", image: CAB_CAR_IMAGES.hycross },
    ]
  },
  "delhi-shimla-taxi": {
    fromCity: "Delhi",
    toCity: "Shimla",
    distanceKm: 350,
    cabs: [
      { id: "sedan", title: "Sedan Taxi Cabs", model: "Maruti Suzuki Dzire", seats: 4, oneWayFare: 4500, returnRate: "Rs 11 per km", desc: "Hill road expert drivers for Delhi to Shimla trip.", image: CAB_CAR_IMAGES.sedan },
      { id: "ertiga", title: "Ertiga Taxi Cab", model: "Maruti Ertiga", seats: 6, oneWayFare: 6500, returnRate: "Rs 14 per km", desc: "Ideal for family hill station vacations.", image: CAB_CAR_IMAGES.ertiga },
      { id: "carens", title: "Carens Taxi Cab", model: "Kia Carens", seats: 6, oneWayFare: 8000, returnRate: "Rs 15 per km", desc: "Comfortable suspension for winding mountain roads.", image: CAB_CAR_IMAGES.carens },
      { id: "hycross", title: "Hycross Taxi Cab", model: "Toyota Innova Hycross", seats: 7, oneWayFare: 9200, returnRate: "Rs 16 per km", desc: "Premium Toyota Hycross for ultimate hill station comfort.", image: CAB_CAR_IMAGES.hycross },
    ]
  }
};

const FAMOUS_PLACE_IMAGES = {
  jaipur: [
    "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900&auto=format&fit=crop&q=80", // Hawa Mahal / Amber Fort
    "https://images.unsplash.com/photo-1615836245337-f5b9b2303f1c?w=900&auto=format&fit=crop&q=80", // City Palace & Lake
    "https://images.unsplash.com/photo-1603201667141-5a2d4c67337e?w=900&auto=format&fit=crop&q=80", // Jal Mahal Jaipur
    "https://images.unsplash.com/photo-1572445271230-a78b5944a659?w=900&auto=format&fit=crop&q=80", // Nahargarh Fort View
  ],
  udaipur: [
    "https://images.unsplash.com/photo-1615836245337-f5b9b2303f1c?w=900&auto=format&fit=crop&q=80", // Udaipur City Palace & Lake Pichola
    "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=900&auto=format&fit=crop&q=80", // Jag Mandir Island
    "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900&auto=format&fit=crop&q=80", // Royal Haveli Palace
    "https://images.unsplash.com/photo-1572445271230-a78b5944a659?w=900&auto=format&fit=crop&q=80", // Monsoon Palace View
  ],
  manali: [
    "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&auto=format&fit=crop&q=80", // Solang Valley Snow Peaks
    "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=900&auto=format&fit=crop&q=80", // Rohtang Pass View
    "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=900&auto=format&fit=crop&q=80", // Pine Tree Mountains
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900&auto=format&fit=crop&q=80", // Kullu River Valley
  ],
  agra: [
    "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=900&auto=format&fit=crop&q=80", // Taj Mahal Sunset
    "https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?w=900&auto=format&fit=crop&q=80", // Agra Fort Red Sandstone
    "https://images.unsplash.com/photo-1548013146-72479768bada?w=900&auto=format&fit=crop&q=80", // Fatehpur Sikri
    "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900&auto=format&fit=crop&q=80", // Mehtab Bagh View
  ],
  shimla: [
    "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=900&auto=format&fit=crop&q=80", // Shimla Ridge Church
    "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=900&auto=format&fit=crop&q=80", // Kufri Valley Hills
    "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&auto=format&fit=crop&q=80", // Mall Road View
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900&auto=format&fit=crop&q=80", // Himachal Ranges
  ],
};

const DEFAULT_FAMOUS_IMAGES = [
  "https://images.unsplash.com/photo-1615836245337-f5b9b2303f1c?w=900&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=900&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&auto=format&fit=crop&q=80",
];

export default function TaxiTourDetails({ setCabBooking }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const tourId = searchParams.get("tour") || location.state?.id || "delhi-manali-taxi";

  const [apiTour, setApiTour] = useState(null);

  useEffect(() => {
    let isMounted = true;
    fetchCabTourByIdApi(tourId).then((res) => {
      if (isMounted && res) setApiTour(res);
    });
    return () => { isMounted = false; };
  }, [tourId]);

  const tourData = useMemo(() => {
    if (apiTour && apiTour.cabs) return apiTour;
    if (DEFAULT_TOURS_DATA[tourId]) return DEFAULT_TOURS_DATA[tourId];
    
    // Construct dynamic fallback for any tour ID
    const fromCity = apiTour?.fromCity || location.state?.fromCity || "Delhi";
    const toCity = apiTour?.toCity || location.state?.toCity || tourId.split("-")[1] || "Destination";
    const capitalizedTo = toCity.charAt(0).toUpperCase() + toCity.slice(1);

    return {
      fromCity,
      toCity: capitalizedTo,
      distanceKm: apiTour?.distanceKm || location.state?.distanceKm || 400,
      cabs: DEFAULT_TOURS_DATA["delhi-manali-taxi"].cabs,
    };
  }, [tourId, location.state, apiTour]);

  const handleSelectCab = (cab) => {
    const bookingCab = {
      id: cab.id,
      image: cab.image,
      name: cab.title,
      type: cab.title,
      model: cab.model,
      seats: cab.seats,
      fare: cab.oneWayFare,
      eta: "As per booking",
      tripType: "outstation",
    };

    setCabBooking?.({
      cab: bookingCab,
      fare: getCabFareBreakup(bookingCab),
      tripType: "outstation",
      backendRequest: {
        tripType: 5,
        routes: [
          {
            source: { name: tourData.fromCity, address: tourData.fromCity },
            destination: { name: tourData.toCity, address: tourData.toCity },
          },
        ],
      },
    });

    navigate("/cab/rider-details");
  };

  const cityKey = String(tourData.toCity || "").toLowerCase();
  const cityFamousImages = FAMOUS_PLACE_IMAGES[cityKey] || DEFAULT_FAMOUS_IMAGES;

  return (
    <div className="ttd-page">
      <Header />

      <main className="ttd-main">
        <div className="ttd-container">
          {/* Top Header Banner */}
          <header className="ttd-header">
            <h1 className="ttd-heading">
              {tourData.fromCity} to {tourData.toCity} taxi for the {new Date().getFullYear()} year:
            </h1>
          </header>

          {/* Grid of Cabs with card design matching user screenshot */}
          <div className="ttd-cabs-grid">
            {tourData.cabs.map((cab, index) => {
              const cardImg = cityFamousImages[index % cityFamousImages.length];

              return (
                <div key={cab.id} className="ttd-cab-card">
                  <div className="ttd-card-img-wrap">
                    <img
                      src={cardImg}
                      alt={`${tourData.fromCity} to ${tourData.toCity} famous landmark`}
                      className="ttd-card-img"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_FAMOUS_IMAGES[0];
                      }}
                    />
                  </div>

                  {/* Floating white overlay card matching user screenshot */}
                  <div className="ttd-card-overlay">
                    {/* Route Display: CITY to CITY with compass icon */}
                    <div className="ttd-card-route">
                      <span className="ttd-card-city">{String(tourData.fromCity).toUpperCase()}</span>
                      
                      <div className="ttd-card-compass" aria-hidden="true">
                        <svg viewBox="0 0 40 40" className="ttd-compass-svg">
                          <circle cx="20" cy="20" r="17" stroke="#334155" strokeWidth="1.8" fill="none" />
                          <line x1="20" y1="3" x2="20" y2="37" stroke="#cbd5e1" strokeWidth="1.2" />
                          <line x1="3" y1="20" x2="37" y2="20" stroke="#cbd5e1" strokeWidth="1.2" />
                          <polygon points="20,7 23,20 20,20 17,20" fill="#0f172a" />
                          <polygon points="20,33 23,20 20,20 17,20" fill="#94a3b8" />
                        </svg>
                        <span className="ttd-compass-badge">to</span>
                      </div>

                      <span className="ttd-card-city">{String(tourData.toCity).toUpperCase()}</span>
                    </div>

                    <div className="ttd-card-divider" />

                    {/* Price & Book Now button */}
                    <div className="ttd-card-bottom">
                      <div className="ttd-card-price-block">
                        <span className="ttd-card-price-label">Starting From</span>
                        <span className="ttd-card-price">₹ {Number(cab.oneWayFare || 6700).toLocaleString("en-IN")}</span>
                      </div>

                      <button
                        type="button"
                        className="ttd-card-book-btn"
                        onClick={() => handleSelectCab(cab)}
                      >
                        Book Now <span className="ttd-btn-arrow">➔</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
