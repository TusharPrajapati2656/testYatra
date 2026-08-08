import React, { useState, useMemo, useCallback, useEffect } from "react";
import { money } from "../../../shared/bookingData";
import {
  buildQuotePayload,
  shareQuoteViaWhatsApp,
  MAX_QUOTE_HOTELS,
  defaultValidity,
  formatQuoteDate,
} from "../utils/quoteHelpers";

/**
 * Agent quote builder modal — margins, WhatsApp share, Save / Update quote.
 * Supports reopening an existing saved quote via `editingQuote`.
 */
export default function ShareQuoteModal({
  isOpen,
  onClose,
  selectedHotels = [],
  onRemoveHotel,
  limitReachedAlert,
  searchDetails = {},
  editingQuote = null,
  onSaved,
  onUpdated,
  saving = false,
}) {
  const [marginType, setMarginType] = useState("fixed");
  const [globalMargin, setGlobalMargin] = useState(0);
  const [customMargins, setCustomMargins] = useState({});
  const [customerName, setCustomerName] = useState("Valued Guest");
  const [agentName, setAgentName] = useState("YatraB2B Partner Agent");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [saveFeedback, setSaveFeedback] = useState("");

  // Hydrate from editing quote or reset
  useEffect(() => {
    if (!isOpen) return;
    if (editingQuote) {
      setMarginType(editingQuote.marginType || "fixed");
      setGlobalMargin(editingQuote.globalMargin ?? 0);
      setCustomMargins(editingQuote.customMargins || {});
      setCustomerName(editingQuote.customerName || "Valued Guest");
      setAgentName(editingQuote.agentName || "YatraB2B Partner Agent");
      setCustomerPhone(editingQuote.customerPhone || "");
      setCustomerEmail(editingQuote.customerEmail || "");
      setTitle(editingQuote.title || "");
      setNotes(editingQuote.notes || "");
      setValidUntil(
        editingQuote.validUntil
          ? editingQuote.validUntil.slice(0, 10)
          : defaultValidity().slice(0, 10)
      );
    } else {
      setMarginType("fixed");
      setGlobalMargin(0);
      setCustomMargins({});
      setCustomerName("Valued Guest");
      setAgentName("YatraB2B Partner Agent");
      setCustomerPhone("");
      setCustomerEmail("");
      setTitle("");
      setNotes("");
      setValidUntil(defaultValidity().slice(0, 10));
    }
    setSaveFeedback("");
  }, [isOpen, editingQuote]);

  const handleGlobalMarginApply = useCallback(() => {
    const val = Number(globalMargin) || 0;
    const updated = {};
    selectedHotels.forEach((h) => {
      updated[h.id] = val;
    });
    setCustomMargins(updated);
  }, [globalMargin, selectedHotels]);

  const handleIndividualMarginChange = useCallback((id, val) => {
    setCustomMargins((prev) => ({
      ...prev,
      [id]: Number(val) || 0,
    }));
  }, []);

  const calculateFinalPrice = useCallback(
    (hotel) => {
      const marginVal =
        customMargins[hotel.id] !== undefined
          ? customMargins[hotel.id]
          : Number(globalMargin) || 0;
      const basePrice = Number(hotel.price) || 5000;

      if (marginType === "percent") {
        const added = Math.round((basePrice * marginVal) / 100);
        return {
          basePrice,
          added,
          finalPrice: basePrice + added,
          marginLabel: `+${marginVal}%`,
        };
      }

      return {
        basePrice,
        added: marginVal,
        finalPrice: basePrice + marginVal,
        marginLabel: `+₹${marginVal}`,
      };
    },
    [customMargins, globalMargin, marginType]
  );

  const draftFields = useMemo(
    () => ({
      existingId: editingQuote?.id,
      title,
      notes,
      customerName,
      agentName,
      customerPhone,
      customerEmail,
      searchDetails,
      marginType,
      globalMargin,
      customMargins,
      hotels: selectedHotels,
      validUntil: validUntil
        ? new Date(`${validUntil}T23:59:59`).toISOString()
        : defaultValidity(),
      createdAt: editingQuote?.createdAt,
      status: editingQuote?.status || "draft",
    }),
    [
      editingQuote,
      title,
      notes,
      customerName,
      agentName,
      customerPhone,
      customerEmail,
      searchDetails,
      marginType,
      globalMargin,
      customMargins,
      selectedHotels,
      validUntil,
    ]
  );

  const previewQuote = useMemo(
    () => buildQuotePayload(draftFields),
    [draftFields]
  );

  const whatsappMessage = useMemo(() => {
    const checkIn = searchDetails.checkIn || "Upcoming Stay";
    const checkOut = searchDetails.checkOut || "";
    const datesStr = checkOut ? `${checkIn} to ${checkOut}` : checkIn;

    let text = `🏨 *HOTEL QUOTE SUMMARY*\n`;
    if (editingQuote?.id) text += `🔖 *Quote ID:* ${editingQuote.id}\n`;
    text += `👤 *Guest:* ${customerName}\n`;
    text += `💼 *Agent:* ${agentName}\n`;
    if (datesStr) text += `📅 *Dates:* ${datesStr}\n`;
    text += `----------------------------------------\n\n`;

    selectedHotels.forEach((hotel, idx) => {
      const calc = calculateFinalPrice(hotel);
      const stars = Array.from({ length: hotel.starRating || 4 })
        .map(() => "⭐")
        .join("");

      text += `${idx + 1}️⃣ *${hotel.name}* ${stars}\n`;
      text += `📍 *Location:* ${hotel.location}\n`;
      text += `💰 *Rate:* ~${money(calc.basePrice)}~ *${money(calc.finalPrice)} / night*\n`;
      if (hotel.amenities?.length) {
        text += `✨ *Highlights:* ${hotel.amenities.slice(0, 3).join(", ")}\n`;
      }
      text += `\n`;
    });

    text += `----------------------------------------\n`;
    text += `📞 *Reply to this message to confirm & book your stay!*`;

    return text;
  }, [
    selectedHotels,
    customMargins,
    globalMargin,
    marginType,
    customerName,
    agentName,
    searchDetails,
    calculateFinalPrice,
    editingQuote,
  ]);

  const handleShareWhatsApp = useCallback(() => {
    const q = buildQuotePayload({ ...draftFields, status: "shared" });
    shareQuoteViaWhatsApp(q);
  }, [draftFields]);

  const handleSave = useCallback(async () => {
    if (!selectedHotels.length) return;
    try {
      if (editingQuote?.id && onUpdated) {
        await onUpdated(editingQuote.id, draftFields);
        setSaveFeedback("Quote updated");
      } else if (onSaved) {
        await onSaved(draftFields);
        setSaveFeedback("Quote saved");
      }
    } catch {
      setSaveFeedback("Save failed");
    }
  }, [selectedHotels.length, editingQuote, onUpdated, onSaved, draftFields]);

  if (!isOpen) return null;

  const unit = marginType === "fixed" ? "₹" : "%";
  const isEditing = Boolean(editingQuote?.id);

  return (
    <div className="sb-quote-modal-overlay" onClick={onClose}>
      <div
        className="sb-quote-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sb-quote-modal-title"
      >
        <div className="sb-quote-modal-header">
          <div className="sb-quote-modal-title">
            <i className="bi bi-whatsapp" aria-hidden="true" />
            <div>
              <h3 id="sb-quote-modal-title">
                {isEditing ? "Edit Saved Quote" : "Agent Share Quote"}
              </h3>
              <p>
                {isEditing
                  ? `${editingQuote.id} · update margins & reshare`
                  : "Margin + save + WhatsApp share"}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="sb-quote-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="sb-quote-modal-body">
          {limitReachedAlert && (
            <div className="sb-quote-limit-alert" role="alert">
              <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
              <span>Max {MAX_QUOTE_HOTELS} hotels reached for this quote.</span>
            </div>
          )}

          {saveFeedback && (
            <div className="sb-quote-save-feedback" role="status">
              {saveFeedback}
            </div>
          )}

          <div className="sb-quote-controls-card">
            <div className="sb-quote-input-group sb-quote-span-2">
              <label htmlFor="sb-quote-title">Quote title</label>
              <input
                id="sb-quote-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sharma family · Mumbai Jun 2026"
              />
            </div>

            <div className="sb-quote-input-group">
              <label htmlFor="sb-guest-name">Guest</label>
              <input
                id="sb-guest-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Guest name"
                autoComplete="name"
              />
            </div>

            <div className="sb-quote-input-group">
              <label htmlFor="sb-agent-name">Agent</label>
              <input
                id="sb-agent-name"
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="Agency name"
              />
            </div>

            <div className="sb-quote-input-group">
              <label htmlFor="sb-guest-phone">Guest phone (optional)</label>
              <input
                id="sb-guest-phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 …"
              />
            </div>

            <div className="sb-quote-input-group">
              <label htmlFor="sb-guest-email">Guest email (optional)</label>
              <input
                id="sb-guest-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="guest@email.com"
              />
            </div>

            <div className="sb-quote-input-group">
              <label>Margin type</label>
              <div
                className="sb-quote-margin-toggle"
                role="group"
                aria-label="Margin type"
              >
                <button
                  type="button"
                  className={marginType === "fixed" ? "active" : ""}
                  onClick={() => setMarginType("fixed")}
                  aria-pressed={marginType === "fixed"}
                >
                  Fixed ₹
                </button>
                <button
                  type="button"
                  className={marginType === "percent" ? "active" : ""}
                  onClick={() => setMarginType("percent")}
                  aria-pressed={marginType === "percent"}
                >
                  %
                </button>
              </div>
            </div>

            <div className="sb-quote-input-group">
              <label htmlFor="sb-global-margin">Global margin</label>
              <div className="sb-quote-margin-apply">
                <input
                  id="sb-global-margin"
                  type="number"
                  min="0"
                  value={globalMargin}
                  onChange={(e) => setGlobalMargin(e.target.value)}
                  placeholder="0"
                  aria-label={`Global margin in ${unit}`}
                />
                <button
                  type="button"
                  className="sb-btn-apply-all"
                  onClick={handleGlobalMarginApply}
                >
                  Apply all
                </button>
              </div>
            </div>

            <div className="sb-quote-input-group">
              <label htmlFor="sb-valid-until">Valid until</label>
              <input
                id="sb-valid-until"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </div>

            <div className="sb-quote-input-group sb-quote-span-2">
              <label htmlFor="sb-quote-notes">Notes</label>
              <input
                id="sb-quote-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal notes for this quote"
              />
            </div>
          </div>

          <div className="sb-quote-hotels-list">
            <div className="sb-quote-section-head">
              <h4>Selected hotels</h4>
              <span className="sb-quote-count-tag">
                {selectedHotels.length}/{MAX_QUOTE_HOTELS}
              </span>
            </div>

            {selectedHotels.length === 0 ? (
              <p className="sb-quote-empty">
                No hotels selected. Use &quot;Share Quote&quot; on search results.
              </p>
            ) : (
              selectedHotels.map((hotel) => {
                const calc = calculateFinalPrice(hotel);
                const currentMargin =
                  customMargins[hotel.id] !== undefined
                    ? customMargins[hotel.id]
                    : globalMargin;

                return (
                  <div key={hotel.id} className="sb-quote-hotel-card">
                    <img
                      src={hotel.imageUrl}
                      alt=""
                      className="sb-quote-hotel-img"
                      loading="lazy"
                    />

                    <div className="sb-quote-hotel-meta">
                      <h4 className="sb-quote-hotel-name" title={hotel.name}>
                        {hotel.name}
                      </h4>
                      <div className="sb-quote-tags">
                        <span className="sb-quote-tag sb-quote-tag--loc">
                          <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                          {hotel.location}
                        </span>
                        <span className="sb-quote-tag sb-quote-tag--stars">
                          {Array.from({ length: hotel.starRating || 4 }).map(
                            (_, idx) => (
                              <i
                                key={idx}
                                className="bi bi-star-fill"
                                aria-hidden="true"
                              />
                            )
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="sb-quote-price-block">
                      <div className="sb-quote-price-chips">
                        <span
                          className="sb-quote-chip sb-quote-chip--orig"
                          title="Original"
                        >
                          {money(calc.basePrice)}
                        </span>
                        <span
                          className="sb-quote-chip sb-quote-chip--final"
                          title="Final / night"
                        >
                          {money(calc.finalPrice)}
                          <small>/nt</small>
                        </span>
                      </div>
                      <div className="sb-quote-item-margin-input">
                        <span className="sb-quote-margin-label">{unit}</span>
                        <input
                          type="number"
                          min="0"
                          value={currentMargin}
                          onChange={(e) =>
                            handleIndividualMarginChange(
                              hotel.id,
                              e.target.value
                            )
                          }
                          aria-label={`Margin for ${hotel.name}`}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      className="sb-btn-remove-item"
                      onClick={() => onRemoveHotel(hotel.id)}
                      title="Remove from quote"
                      aria-label={`Remove ${hotel.name}`}
                    >
                      <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="sb-quote-modal-footer">
          <span className="sb-quote-footer-count">
            {selectedHotels.length} of {MAX_QUOTE_HOTELS} max
          </span>
          <div className="sb-quote-footer-actions">
            <button
              type="button"
              className="sb-btn-clear-quote"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="button"
              className="sb-btn-save-quote"
              onClick={handleSave}
              disabled={selectedHotels.length === 0 || saving}
            >
              <i className="bi bi-journal-check" aria-hidden="true" />
              <span>
                {saving
                  ? "Saving…"
                  : isEditing
                    ? "Update Quote"
                    : "Save Quote"}
              </span>
            </button>

            <button
              type="button"
              className="sb-btn-whatsapp-share"
              onClick={handleShareWhatsApp}
              disabled={selectedHotels.length === 0}
            >
              <i className="bi bi-whatsapp" aria-hidden="true" />
              <span>Share via WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
