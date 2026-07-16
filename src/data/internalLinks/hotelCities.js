/**
 * hotelCities.js
 * ---------------------------------------------------------------------
 * Popular hotel destination cities. `to` reuses the existing
 * "/hotel-search-results" route with the city encoded as a query param.
 */

const buildHotelCityLink = (city, state, propertyCount) => ({
  id: city.toLowerCase().replace(/\s+/g, "-"),
  city,
  state,
  propertyCount,
  label: `Hotels in ${city}`,
  to: `/hotel-search-results?city=${encodeURIComponent(city)}`,
});

export const hotelCities = [
  buildHotelCityLink("Goa", "Goa", 1240),
  buildHotelCityLink("Manali", "Himachal Pradesh", 860),
  buildHotelCityLink("Jaipur", "Rajasthan", 970),
  buildHotelCityLink("Udaipur", "Rajasthan", 540),
  buildHotelCityLink("Shimla", "Himachal Pradesh", 610),
  buildHotelCityLink("Mumbai", "Maharashtra", 1520),
  buildHotelCityLink("Bengaluru", "Karnataka", 1330),
  buildHotelCityLink("Kochi", "Kerala", 780),
  buildHotelCityLink("Rishikesh", "Uttarakhand", 410),
  buildHotelCityLink("Darjeeling", "West Bengal", 330),
];
