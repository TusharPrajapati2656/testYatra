import {
  CalendarDays,
  Users,
  Compass,
  ShieldCheck,
  Palmtree,
  Camera,
  Coffee,
  Mountain,
  PawPrint,
  Landmark,
  Music2,
  ShoppingBag,
  Sparkles,
  Zap,
  Info,
  ArrowRight,
  CircleCheck,
  Briefcase,
  Utensils,
  Armchair,
  Tag,
  ChevronDown,
} from "lucide-react";

/**
 * icon-maps.js
 * ------------------------------------------------------------------
 * Presentation-only lookup tables. The data layer only ever stores a
 * `key` string ("duration", "beach", ...) — this file is the single
 * place that decides which icon and CSS modifier class represents
 * each key, so re-theming the card never requires touching
 * `destinations.data.js`. Modifier classes are defined in
 * `DestinationCard.css`.
 */

export const STAT_VISUALS = {
  duration: { icon: CalendarDays, modifierClass: "dc-stat__icon--duration" },
  reviews: { icon: Users, modifierClass: "dc-stat__icon--reviews" },
  activities: { icon: Compass, modifierClass: "dc-stat__icon--activities" },
  trusted: { icon: ShieldCheck, modifierClass: "dc-stat__icon--trusted" },
};

export const TAG_ICONS = {
  beach: Palmtree,
  sightseeing: Camera,
  breakfast: Coffee,
  adventure: Compass,
  trekking: Mountain,
  wildlife: PawPrint,
  heritage: Landmark,
  nightlife: Music2,
  shopping: ShoppingBag,
  wellness: Sparkles,
};

/**
 * icon-maps.js
 * ------------------------------------------------------------------
 * Presentation-only lookup tables. `flights.data.js` only ever stores
 * a `colorKey` string for the airline logo — this file is the single
 * place that resolves it to an actual color, so re-theming never
 * requires touching the data file. Icons used across the card are
 * also centralised here for easy swaps.
 */

export const AIRLINE_LOGO_COLORS = {
  navy: "#1e2a5e",
  maroon: "#8b1e3f",
  purple: "#5b2a86",
  crimson: "#c1272d",
  amber: "#d97706",
  red: "#e11d2e",
  teal: "#0f7173",
};

export const ICONS = {
  badge: Zap,
  seats: Users,
  priceInfo: Info,
  ctaArrow: ArrowRight,
  stopCheck: CircleCheck,
  checkin: Briefcase,
  meal: Utensils,
  comfort: Armchair,
  onTime: ShieldCheck,
  baggageTag: Tag,
  fares: Tag,
  freeCancellation: CircleCheck,
  detailsChevron: ChevronDown,
};