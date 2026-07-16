/**
 * infoContent.js
 * ---------------------------------------------------------------------
 * Static body copy for the generic InfoPage/GuidePage landing pages.
 * Deliberately kept separate from data/internalLinks/*.js — that layer
 * describes LINKS (id, label, to), this layer describes PAGE CONTENT
 * (title, paragraphs). Keeping them apart means adding a new link never
 * requires touching content, and vice versa.
 *
 * Content is keyed by the final URL segment used in each route (see
 * routes/internalLinksRoutes.jsx), so InfoPage/GuidePage can look it up
 * directly from `useParams()` without any extra mapping step.
 */

export const infoPageContent = {
  about: {
    "about-us": {
      title: "About YatraB2B",
      body: [
        "YatraB2B is a travel technology platform built for agents and businesses who need reliable flight, hotel, cab, holiday package and visa bookings at scale.",
        "We combine transparent pricing, real-time inventory and dedicated B2B support so our partners can book with confidence, every time.",
      ],
    },
    careers: {
      title: "Careers at YatraB2B",
      body: [
        "We're building the travel infrastructure that powers thousands of bookings every day, and we're always looking for people who care about getting the details right.",
        "Explore open roles across engineering, operations and customer success, and help us make business travel effortless.",
      ],
    },
    "our-partners": {
      title: "Our Partners",
      body: [
        "From airlines and hotel chains to cab operators and visa consulates, our partner network spans every corner of the travel industry.",
        "We work closely with each partner to keep availability, pricing and policies accurate for every booking made through our platform.",
      ],
    },
    press: {
      title: "Press",
      body: [
        "For media enquiries, interview requests or press kits, reach out to our communications team and we'll get back to you promptly.",
        "Recent coverage and company announcements will be listed here as they're published.",
      ],
    },
    "investor-relations": {
      title: "Investor Relations",
      body: [
        "YatraB2B is committed to sustainable, partner-led growth in the B2B travel technology space.",
        "For investor enquiries or financial disclosures, please contact our investor relations desk.",
      ],
    },
  },

  support: {
    "help-centre": {
      title: "Help Centre",
      body: [
        "Find answers to the most common questions about bookings, payments, cancellations and account management.",
        "Can't find what you're looking for? Our support team is available 24×7 to help.",
      ],
    },
    "contact-us": {
      title: "Contact Us",
      body: [
        "Reach our B2B support desk by phone, email or live chat — we're available around the clock to help with your bookings.",
        "For urgent trip-related issues, phone support is the fastest way to reach us.",
      ],
    },
    cancellation: {
      title: "Cancellation Policy",
      body: [
        "Cancellation terms vary by airline, hotel and cab operator. Review the fare rules shown at the time of booking for exact conditions.",
        "Most cancellations can be initiated instantly from your bookings dashboard.",
      ],
    },
    "refund-status": {
      title: "Refund Status",
      body: [
        "Refunds are typically processed within 5-7 business days after a successful cancellation, depending on your payment method and bank.",
        "You can track the live status of any refund from your bookings dashboard.",
      ],
    },
    faqs: {
      title: "Frequently Asked Questions",
      body: [
        "Browse answers to common questions about booking, payments, itinerary changes and account management.",
        "For anything not covered here, our support team is just a message away.",
      ],
    },
    "travel-guidelines": {
      title: "Travel Guidelines",
      body: [
        "Stay up to date with the latest domestic and international travel advisories, document requirements and health guidelines.",
        "Guidelines vary by destination — always check the specific requirements for your route before you travel.",
      ],
    },
  },

  corporate: {
    travel: {
      title: "Corporate Travel",
      body: [
        "Manage end-to-end corporate travel for your organisation — flights, hotels and cabs — from a single dashboard with centralised billing.",
        "Get policy-compliant booking options and real-time visibility into your company's travel spend.",
      ],
    },
    "business-solutions": {
      title: "Business Travel Solutions",
      body: [
        "Tailored travel management solutions for businesses of every size, with dedicated account support and negotiated rates.",
        "Streamline approvals, reporting and reconciliation with tools built for finance and travel teams.",
      ],
    },
    "bulk-booking": {
      title: "Bulk Booking Enquiry",
      body: [
        "Planning group travel for an event, offsite or conference? Our bulk booking desk can secure preferential rates across flights, hotels and cabs.",
        "Share your requirements and a dedicated specialist will get back to you with a tailored quote.",
      ],
    },
    "agent-portal": {
      title: "Travel Agent Portal",
      body: [
        "Access exclusive fares, faster booking workflows and dedicated support built specifically for travel agents.",
        "Sign up for the agent portal to start booking on behalf of your clients today.",
      ],
    },
    "api-partners": {
      title: "API Partner Program",
      body: [
        "Integrate live flight, hotel, cab and visa inventory directly into your own product with our partner APIs.",
        "Our API partner program includes documentation, sandbox access and dedicated integration support.",
      ],
    },
  },
};

/** Shown when a slug doesn't (yet) have dedicated content. */
export const infoPageFallback = {
  title: "Information",
  body: ["Content for this page is coming soon. In the meantime, explore the links below."],
};

export const guideContent = {
  "best-time-to-visit-goa": {
    title: "Best Time to Visit Goa",
    category: "Destination Guide",
    body: [
      "November to February is the sweet spot for Goa — warm days, cool evenings and minimal rainfall make it ideal for beaches and sightseeing.",
      "Peak season (December-January) brings festive crowds and higher prices; visit in November or February for a quieter, more affordable trip.",
    ],
  },
  "kerala-backwaters-guide": {
    title: "Kerala Backwaters Travel Guide",
    category: "Destination Guide",
    body: [
      "The Kerala backwaters are best explored on a houseboat cruise through Alleppey or Kumarakom, gliding past coconut groves and paddy fields.",
      "September to March offers the most comfortable weather for a backwater cruise, avoiding the monsoon months.",
    ],
  },
  "visa-free-countries-for-indians": {
    title: "Visa-Free Countries for Indians",
    category: "Visa Guide",
    body: [
      "Indian passport holders can travel visa-free or with visa-on-arrival to a growing list of destinations, including several in Asia, Africa and the Pacific.",
      "Always verify current visa requirements before you book, as policies can change without notice.",
    ],
  },
  "cabin-baggage-rules-india": {
    title: "Cabin Baggage Rules in India",
    category: "Flight Guide",
    body: [
      "Most domestic airlines in India allow one cabin bag up to 7kg plus one personal item, though exact limits vary by airline and fare type.",
      "Check your airline's specific baggage policy at the time of booking to avoid surprises at the airport.",
    ],
  },
  "first-time-international-travel-checklist": {
    title: "First-Time International Travel Checklist",
    category: "Travel Tips",
    body: [
      "Passport, visa, travel insurance, forex and a copy of your itinerary are the essentials no first-time international traveller should skip.",
      "Register your trip with your airline for real-time flight updates, and keep digital copies of every document.",
    ],
  },
  "budget-honeymoon-destinations": {
    title: "Budget Honeymoon Destinations",
    category: "Destination Guide",
    body: [
      "From Andaman's beaches to Himachal's hill stations, India offers stunning honeymoon destinations without the international price tag.",
      "Booking 2-3 months in advance and travelling in shoulder season can significantly reduce both flight and hotel costs.",
    ],
  },
};

/** Shown when a guide slug doesn't (yet) have dedicated content. */
export const guideFallback = {
  title: "Travel Guide",
  category: "Travel Tips",
  body: ["This guide is coming soon. In the meantime, explore more travel guides below."],
};
