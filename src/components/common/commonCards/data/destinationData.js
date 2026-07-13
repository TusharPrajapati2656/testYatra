/**
 * destinationData.js
 * -----------------------------------------------------------------------
 * Static/mock destination catalogue used to seed the flight landing page.
 * In production this shape should mirror GET /api/v1/destinations (see
 * DestinationCard.propTypes for the contract). Replace this export with a
 * data-fetching hook (React Query) once the backend endpoint is live.
 */

export const destinationOptions = [
  {
    id: "goa",
    city: "Goa",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
    originCode: "DEL",
    destinationCode: "GOI",
    stops: 0,
    durationLabel: "2h 15m",
    startingFare: { amount: 3499, currency: "₹" },
    discountPercent: 18,
    bestTimeToFly: "Nov – Feb",
    isTrending: true,
  },

  // 6 New Demo Flight Destinations
  {
    id: "mumbai",
    city: "Mumbai",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80",
    originCode: "DEL",
    destinationCode: "BOM",
    stops: 0,
    durationLabel: "2h 05m",
    startingFare: { amount: 2899, currency: "₹" },
    discountPercent: 22,
    bestTimeToFly: "Oct – Mar",
    isTrending: true,
  },

  {
    id: "bangalore",
    city: "Bengaluru",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80",
    originCode: "DEL",
    destinationCode: "BLR",
    stops: 0,
    durationLabel: "2h 40m",
    startingFare: { amount: 3199, currency: "₹" },
    discountPercent: 15,
    bestTimeToFly: "Year-round",
    isTrending: false,
  },

  {
    id: "jaipur",
    city: "Jaipur",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=900&q=80",
    originCode: "DEL",
    destinationCode: "JAI",
    stops: 0,
    durationLabel: "1h 05m",
    startingFare: { amount: 2199, currency: "₹" },
    discountPercent: 25,
    bestTimeToFly: "Oct – Mar",
    isTrending: true,
  },

  {
    id: "kolkata",
    city: "Kolkata",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
    originCode: "DEL",
    destinationCode: "CCU",
    stops: 0,
    durationLabel: "2h 20m",
    startingFare: { amount: 3299, currency: "₹" },
    discountPercent: 12,
    bestTimeToFly: "Nov – Feb",
    isTrending: false,
  },

  {
    id: "dubai",
    city: "Dubai",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    originCode: "DEL",
    destinationCode: "DXB",
    stops: 0,
    durationLabel: "3h 30m",
    startingFare: { amount: 12499, currency: "₹" },
    discountPercent: 20,
    bestTimeToFly: "Nov – Apr",
    isTrending: true,
  },

  {
    id: "varanasi",
    city: "Varanasi",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    originCode: "DEL",
    destinationCode: "VNS",
    stops: 0,
    durationLabel: "1h 25m",
    startingFare: { amount: 2599, currency: "₹" },
    discountPercent: 30,
    bestTimeToFly: "Oct – Mar",
    isTrending: false,
  },
  {
    id: "bangkok",
    city: "Bangkok",
    country: "Thailand",
    image:
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80",
    originCode: "DEL",
    destinationCode: "BKK",
    stops: 1,
    durationLabel: "6h 50m",
    startingFare: { amount: 11250, currency: "₹" },
    discountPercent: 12,
    bestTimeToFly: "Nov – Mar",
    isTrending: true,
  },
];
