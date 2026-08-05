import goaIcon from "../../assets/icons/goa.png";
import dubaiIcon from "../../assets/icons/dubai.png";
import jaipurIcon from "../../assets/icons/jaipur.png";
import baliIcon from "../../assets/icons/bali.png";

export const POPULAR_ROUTES = [
  {
    from: "DEL",
    to: "GOI",
    fromName: "Delhi",
    toName: "Goa",
    image: goaIcon,
    subIcon: "✈️",
    subText: "Non-stop Flights",
  },
  {
    from: "BLR",
    to: "DXB",
    fromName: "Bengaluru",
    toName: "Dubai",
    image: dubaiIcon,
    subIcon: "🛫",
    subText: "International Direct",
  },
  {
    from: "BOM",
    to: "JAI",
    fromName: "Mumbai",
    toName: "Jaipur",
    image: jaipurIcon,
    subIcon: "✈️",
    subText: "Best Fare Deal",
  },
  {
    from: "DEL",
    to: "DPS",
    fromName: "Delhi",
    toName: "Bali",
    image: baliIcon,
    subIcon: "🏖️",
    subText: "Popular Getaway",
  },
];
