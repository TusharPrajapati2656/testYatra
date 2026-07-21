// src/utils/flight/cityUtils.js

export const findCityByCode = (code, cities, fallback = null) => {
  return cities.find((city) => city.code === code) || fallback;
};
