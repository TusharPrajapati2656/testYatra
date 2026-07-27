import airIndia from "../assets/airLogo/airIndia.png";
import airIndiaExpress from "../assets/airLogo/airIndiaExpress.svg";
import indigo from "../assets/airLogo/indigo.png";
import vistara from "../assets/airLogo/vistara.png";
import spiceJet from "../assets/airLogo/spiceJet.png";
import akasa from "../assets/airLogo/akasa.png";
import airAsia from "../assets/airLogo/airAsia.png";

export const AIRLINE_LOGOS = {
  "Air India": airIndia,
  // Backend's search normalizer (normalizeAirlineName in
  // flights/search/route.ts) reports this exact name for IX-coded flights.
  "Air India Express": airIndiaExpress,
  "IndiGo": indigo,
  "Vistara": vistara,
  "SpiceJet": spiceJet,
  "Akasa Air": akasa,
  "AirAsia": airAsia,
};
  
