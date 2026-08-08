import api from "./api";

export const STATIC_CITIES = [
  { city: "New Delhi", label: "New Delhi, Delhi", state: "Delhi", type: "City" },
  { city: "Indira Gandhi International Airport", label: "Indira Gandhi International Airport (DEL)", state: "Delhi", type: "Airport" },
  { city: "New Delhi Railway Station", label: "New Delhi Railway Station (NDLS)", state: "Delhi", type: "Station" },
  { city: "Gurugram", label: "Gurugram Cyber Hub, Haryana", state: "Haryana", type: "City" },
  { city: "Noida", label: "Noida Sector 62, Uttar Pradesh", state: "Uttar Pradesh", type: "City" },
  { city: "Agra", label: "Agra, Uttar Pradesh", state: "Uttar Pradesh", type: "City" },
  { city: "Jaipur", label: "Jaipur, Rajasthan", state: "Rajasthan", type: "City" },
  { city: "Chandigarh", label: "Chandigarh, Punjab", state: "Punjab", type: "City" },
  { city: "Dehradun", label: "Dehradun, Uttarakhand", state: "Uttarakhand", type: "City" },
  { city: "Shimla", label: "Shimla, Himachal Pradesh", state: "Himachal Pradesh", type: "City" },
  { city: "Manali", label: "Manali, Himachal Pradesh", state: "Himachal Pradesh", type: "City" },
  { city: "Mumbai", label: "Mumbai, Maharashtra", state: "Maharashtra", type: "City" },
  { city: "Chhatrapati Shivaji Maharaj International Airport", label: "Chhatrapati Shivaji International Airport (BOM)", state: "Maharashtra", type: "Airport" },
  { city: "Bangalore", label: "Bangalore, Karnataka", state: "Karnataka", type: "City" },
  { city: "Kempegowda International Airport", label: "Kempegowda International Airport (BLR)", state: "Karnataka", type: "Airport" },
  { city: "Hyderabad", label: "Hyderabad, Telangana", state: "Telangana", type: "City" },
  { city: "Chennai", label: "Chennai, Tamil Nadu", state: "Tamil Nadu", type: "City" },
  { city: "Kolkata", label: "Kolkata, West Bengal", state: "West Bengal", type: "City" },
  { city: "Goa", label: "Goa (Dabolim / Mopa)", state: "Goa", type: "City" },
  { city: "Pune", label: "Pune, Maharashtra", state: "Maharashtra", type: "City" },
  { city: "Ahmedabad", label: "Ahmedabad, Gujarat", state: "Gujarat", type: "City" },
  { city: "Varanasi", label: "Varanasi, Uttar Pradesh", state: "Uttar Pradesh", type: "City" },
  { city: "Indore", label: "Indore, Madhya Pradesh", state: "Madhya Pradesh", type: "City" },
  { city: "Surat", label: "Surat, Gujarat", state: "Gujarat", type: "City" },
  { city: "Lucknow", label: "Lucknow, Uttar Pradesh", state: "Uttar Pradesh", type: "City" },
  { city: "Amritsar", label: "Amritsar, Punjab", state: "Punjab", type: "City" },
  { city: "Udaipur", label: "Udaipur, Rajasthan", state: "Rajasthan", type: "City" },
];

/**
 * Search live cities across backend API, live geocoding API, and local city directory
 */
export async function searchLiveCities(query) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const q = query.trim().toLowerCase();
  const results = [];
  const seenNames = new Set();

  // 1. Filter local popular cities first
  const localMatches = STATIC_CITIES.filter(
    (c) =>
      c.city.toLowerCase().includes(q) ||
      c.label.toLowerCase().includes(q) ||
      (c.state && c.state.toLowerCase().includes(q))
  );

  for (const c of localMatches) {
    seenNames.add(c.city.toLowerCase());
    results.push(c);
  }

  // 2. Fetch from backend city lookup endpoint (/api/flights/cities)
  try {
    const backendRes = await api.get("/api/flights/cities", { params: { query: q } }).catch(() => null);
    const citiesArr = backendRes?.data?.cities || backendRes?.data?.data || [];
    if (Array.isArray(citiesArr)) {
      for (const item of citiesArr) {
        const cityName = item.city_name || item.name || item.city;
        if (cityName && !seenNames.has(cityName.toLowerCase())) {
          seenNames.add(cityName.toLowerCase());
          results.push({
            city: cityName,
            label: `${cityName}${item.country_code ? `, ${item.country_code}` : ""}`,
            state: item.country_code || "",
            type: "City",
          });
        }
      }
    }
  } catch (err) {
    // silent catch
  }

  // 3. Fetch from public Photon Geocoding API for real-time worldwide & Indian cities
  try {
    const geoUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8`;
    const geoRes = await fetch(geoUrl).then((r) => r.json()).catch(() => null);
    if (geoRes?.features && Array.isArray(geoRes.features)) {
      for (const feat of geoRes.features) {
        const props = feat.properties;
        const name = props.name || props.city || props.town;
        if (name && !seenNames.has(name.toLowerCase())) {
          seenNames.add(name.toLowerCase());
          const state = props.state || props.county || props.country || "";
          const type = props.osm_value === "aeroway" || props.type === "airport" ? "Airport" : (props.osm_value === "station" ? "Station" : "City");
          results.push({
            city: name,
            label: `${name}${state ? `, ${state}` : ""}`,
            state: state,
            type: type,
          });
        }
      }
    }
  } catch (err) {
    // silent catch
  }

  return results.slice(0, 15);
}

/**
 * Get user's current GPS location and reverse geocode to place name
 */
export async function getLiveCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const res = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`);
          const data = await res.json();
          if (data?.features?.[0]?.properties) {
            const props = data.features[0].properties;
            const place = props.name || props.city || props.town || props.suburb || props.district || "Current Location";
            const state = props.state || props.county || props.country || "";
            resolve({
              city: place,
              label: `${place}${state ? `, ${state}` : ""}`,
              coordinates: { latitude: lat, longitude: lon },
            });
            return;
          }
          resolve({ city: `${lat.toFixed(4)}, ${lon.toFixed(4)}`, label: `Current Location (${lat.toFixed(2)}, ${lon.toFixed(2)})` });
        } catch (e) {
          resolve({ city: "Current Location", label: "My Current Location" });
        }
      },
      (err) => reject(err),
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
}

/**
 * Fetch cab cities dynamically from API
 */
export async function fetchCabCitiesFromApi(query = "") {
  if (!query || query.trim().length === 0) {
    return STATIC_CITIES;
  }
  return await searchLiveCities(query);
}

export default searchLiveCities;
