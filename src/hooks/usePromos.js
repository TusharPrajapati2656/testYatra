import { useEffect, useState } from "react";
import api from "../services/api";
import { OFFERS_DATA, CATEGORIES } from "../components/offers/data/offers";

const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id).filter((id) => id !== "all"));

const CATEGORY_ART = {
  flights: { brandLogo: "✈️", bannerImage: OFFERS_DATA[0].bannerImage },
  hotels: { brandLogo: "🏨", bannerImage: OFFERS_DATA[2].bannerImage },
  holidays: { brandLogo: "🌴", bannerImage: OFFERS_DATA[3].bannerImage },
  cabs: { brandLogo: "🚕", bannerImage: OFFERS_DATA[4].bannerImage },
  visa: { brandLogo: "🛂", bannerImage: OFFERS_DATA[5].bannerImage },
};

const mapPromo = (row) => {
  const category = CATEGORY_IDS.has(row.applicableTo) ? row.applicableTo : "flights";
  const art = CATEGORY_ART[category] || CATEGORY_ART.flights;
  const badge =
    row.discountPct != null
      ? `${row.discountPct}% OFF`
      : row.discountFlat != null
        ? `₹${row.discountFlat} OFF`
        : "OFFER";

  return {
    id: row.code || String(row.id),
    category,
    brandLogo: art.brandLogo,
    bannerImage: art.bannerImage,
    title: row.title,
    description: row.subtitle || "",
    couponCode: row.code,
    validity: row.validUntil ? `Valid till ${row.validUntil}` : "Limited period offer",
    badge,
    bookUrl: `#${category}`,
    detailsUrl: "#details",
  };
};

// Starts with the bundled promo catalogue so the carousel renders instantly,
// then swaps in the live /promos list once it resolves (requires an
// authenticated session — silently keeps the fallback otherwise).
export function usePromos() {
  const [offers, setOffers] = useState(OFFERS_DATA);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/promos", { validateStatus: (status) => status >= 200 && status < 300 })
      .then(({ data }) => {
        if (cancelled || !Array.isArray(data) || !data.length) return;
        setOffers(data.map(mapPromo));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return offers;
}
