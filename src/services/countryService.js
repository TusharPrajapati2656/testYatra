// Service to fetch country details (Country name, ISO code, dial code, flag) from REST API

let countryCache = null;

export const DEFAULT_COUNTRIES = [
  { name: "India", cca2: "IN", cca3: "IND", dialCode: "+91", flag: "🇮🇳" },
  { name: "United States", cca2: "US", cca3: "USA", dialCode: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", cca2: "GB", cca3: "GBR", dialCode: "+44", flag: "🇬🇧" },
  { name: "United Arab Emirates", cca2: "AE", cca3: "ARE", dialCode: "+971", flag: "🇦🇪" },
  { name: "Nepal", cca2: "NP", cca3: "NPL", dialCode: "+977", flag: "🇳🇵" },
  { name: "Canada", cca2: "CA", cca3: "CAN", dialCode: "+1", flag: "🇨🇦" },
  { name: "Australia", cca2: "AU", cca3: "AUS", dialCode: "+61", flag: "🇦🇺" },
  { name: "Singapore", cca2: "SG", cca3: "SGP", dialCode: "+65", flag: "🇸🇬" },
  { name: "Saudi Arabia", cca2: "SA", cca3: "SAU", dialCode: "+966", flag: "🇸🇦" },
  { name: "Germany", cca2: "DE", cca3: "DEU", dialCode: "+49", flag: "🇩🇪" },
  { name: "France", cca2: "FR", cca3: "FRA", dialCode: "+33", flag: "🇫🇷" },
  { name: "Bhutan", cca2: "BT", cca3: "BTN", dialCode: "+975", flag: "🇧🇹" },
  { name: "Sri Lanka", cca2: "LK", cca3: "LKA", dialCode: "+94", flag: "🇱🇰" },
  { name: "Malaysia", cca2: "MY", cca3: "MYS", dialCode: "+60", flag: "🇲🇾" },
  { name: "Thailand", cca2: "TH", cca3: "THA", dialCode: "+66", flag: "🇹🇭" },
];

export async function fetchCountriesFromApi() {
  if (countryCache) return countryCache;

  try {
    const res = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2,cca3,idd,flag");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const formatted = data
      .map((c) => {
        const root = c.idd?.root || "";
        const suffix = c.idd?.suffixes ? c.idd.suffixes[0] || "" : "";
        const dialCode = root + (suffix.length <= 4 ? suffix : "");
        const name = c.name?.common || c.name?.official || "";
        const flag = c.flag || "";
        const cca2 = c.cca2 || "";
        const cca3 = c.cca3 || "";
        return { name, cca2, cca3, dialCode, flag };
      })
      .filter((c) => c.name && c.cca2);

    const priority = ["IN", "US", "GB", "AE", "NP", "CA", "AU", "SG", "SA"];
    formatted.sort((a, b) => {
      const idxA = priority.indexOf(a.cca2);
      const idxB = priority.indexOf(b.cca2);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.name.localeCompare(b.name);
    });

    countryCache = formatted;
    return formatted;
  } catch (err) {
    console.warn("Using fallback country list due to API fetch notice:", err);
    return DEFAULT_COUNTRIES;
  }
}
