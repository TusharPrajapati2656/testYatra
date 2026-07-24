import { useEffect, useState } from "react";
import CabCard from "./CabCard";
import api from "../../services/api";
import "./CabFleetSection.css";

/**
 * CabFleetSection.jsx
 * -----------------------------------------------------------------------
 * Landing-page section that renders the live fleet returned by the cab quote
 * endpoint. The card shape stays intentionally close to the search results.
 */
function CabFleetSection() {
  const [cabs, setCabs] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;

    const loadFleet = async () => {
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const { data } = await api.post("/api/cabs/quote", {
          tripType: 1,
          cabType: [1, 2, 3, 5, 6, 72, 73, 74],
          routes: [{
            source: {
              address: "New Delhi Railway Station",
              name: "New Delhi Railway Station",
              coordinates: { latitude: 28.6429, longitude: 77.2195 },
            },
            destination: {
              address: "Indira Gandhi International Airport",
              name: "Indira Gandhi International Airport",
              coordinates: { latitude: 28.5562, longitude: 77.1 },
            },
            startDate: tomorrow.toISOString().slice(0, 10),
            startTime: "09:30:00",
          }],
        });

        const liveCabs = (data?.data?.cabRate || []).map((rate, index) => {
          const cab = rate.cab || {};
          return {
            id: String(cab.id ?? rate.cabType ?? rate.id ?? `cab-${index}`),
            name: cab.type || cab.category || "Cab",
            category: cab.category || cab.type || "Cab",
            image: cab.image || "",
            seats: Number(cab.seatingCapacity || 0),
            ac: cab.ac !== false,
            rating: Number(cab.rating || 0),
            etaMinutes: Number(rate.etaMinutes || 0),
            distanceKm: Number(rate.distance || 0),
            fare: { amount: Number(rate.fare?.totalAmount || 0), currency: "INR" },
            pickup: "New Delhi Railway Station",
            drop: "Indira Gandhi International Airport",
            availability: "available",
          };
        }).filter((cab) => cab.fare.amount > 0);

        if (active) {
          setCabs(liveCabs);
          setStatus("success");
        }
      } catch {
        if (active) setStatus("error");
      }
    };

    loadFleet();
    return () => { active = false; };
  }, []);

  return (
    <section className="cab-fleet" aria-labelledby="cab-fleet-heading">
      <h2 id="cab-fleet-heading" className="cab-fleet__heading">
        Choose your ride
      </h2>
      {status === "loading" && <p className="cab-fleet__state">Loading available cabs...</p>}
      {status === "error" && <p className="cab-fleet__state">Live cab options are unavailable right now. Search for a ride to try again.</p>}
      {status === "success" && cabs.length === 0 && <p className="cab-fleet__state">No cabs are available for this route right now.</p>}
      {cabs.length > 0 && (
        <div className="cab-fleet__grid">
          {cabs.map((cab) => <CabCard key={cab.id} cab={cab} />)}
        </div>
      )}
    </section>
  );
}
export default CabFleetSection;
