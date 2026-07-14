import { useNavigate } from "react-router-dom";
import { 
  MdSecurity, 
  MdCurrencyRupee, 
  MdAccessTime, 
  MdPerson, 
  MdPhone, 
  MdEmail, 
  MdDirectionsCar,
  MdVerified,
  MdSupportAgent,
  MdLocationOn,
  MdLuggage,
  MdChildCare,
  MdFlightLand,
  MdAccessible,
  MdLockOutline,
  MdArrowForward,
  MdAcUnit
} from "react-icons/md";
import Header from "../../../../components/common/Header/Header";

import { CAB_STEPS, defaultRider, money } from "../../shared/cabData";
import Sedan from '../../../../assets/images/logo/sedan.png'
import "./RiderDetails.css";

export default function RiderDetails({ cabBooking, rider, setRider }) {
  const navigate = useNavigate();
  const currentRider = rider || defaultRider;
  const cab = cabBooking?.cab;

  const update = (key, value) =>
    setRider?.((current) => ({ ...current, [key]: value }));

  const addInstructionTag = (text) => {
    const existing = currentRider.instructions || "";
    const combined = existing ? `${existing.trim()}, ${text}` : text;
    update("instructions", combined);
  };

  return (
    <>
      <Header />


      <main className="sb-container">
        
        {/* Full-width Hero Banner with responsive background */}
        <section className="sb-rider-hero-banner" aria-label="Booking Header">
          <div className="sb-rider-hero-overlay">
            <div className="sb-rider-hero-content">
              <span className="sb-rider-hero-badge">
                <MdDirectionsCar className="sb-rider-hero-badge-icon" />
                <span>Cab booking</span>
              </span>
              
              <h1 className="sb-rider-hero-title">Rider details</h1>
              <p className="sb-rider-hero-subtitle">
                Add rider contact details and pickup instructions.
              </p>

              {/* Glassmorphism Feature Cards */}
              <div className="sb-rider-feature-cards">
                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdSecurity className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>Safe & Secure</h6>
                    <p>Verified drivers</p>
                  </div>
                </div>

                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdCurrencyRupee className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>Best Price Guarantee</h6>
                    <p>No hidden charges</p>
                  </div>
                </div>

                <div className="sb-rider-glass-card">
                  <div className="sb-rider-glass-icon-wrapper">
                    <MdAccessTime className="sb-rider-glass-icon" />
                  </div>
                  <div className="sb-rider-glass-text">
                    <h6>On-time Pickup</h6>
                    <p>Reliable, always</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Layout System */}
        <div className="sb-flow-layout">
          
          {/* Main Rider Form Card */}
          <section className="sb-card sb-rider-card" aria-labelledby="form-heading">
            <div className="sb-rider-card-header">
              <div className="sb-title-icon-container">
                <MdPerson className="sb-title-icon" /> 
              </div>
              <div>
                <h2 id="form-heading" className="sb-card-title">Contact details</h2>
                <p className="sb-card-subtitle">We'll share ride details and driver contact on this number</p>
              </div>
            </div>
            
            <form onSubmit={(e) => e.preventDefault()} className="sb-rider-form-grid">
              <div className="sb-rider-field-block sb-rider-full">
                <label htmlFor="rider-name">Rider name</label>
                <input
                  id="rider-name"
                  type="text"
                  value={currentRider.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Enter full name"
                  required
                />
              </div>
              
              <div className="sb-rider-field-block">
                <label htmlFor="rider-phone">Mobile number</label>
                <div className="sb-rider-prefix-wrapper">
                  <span className="sb-rider-phone-prefix">+91</span>
                  <input
                    id="rider-phone"
                    type="tel"
                    value={currentRider.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    placeholder="90000 00000"
                    required
                  />
                </div>
              </div>
              
              <div className="sb-rider-field-block">
                <label htmlFor="rider-email">Email <span className="sb-rider-optional-text">(Optional)</span></label>
                <div className="sb-rider-icon-wrapper">
                  <MdEmail className="sb-rider-field-icon" />
                  <input
                    id="rider-email"
                    type="email"
                    value={currentRider.email}
                    onChange={(event) => update("email", event.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>
              
              <div className="sb-rider-field-block sb-rider-full">
                <label htmlFor="pickup-instructions">Pickup instructions <span className="sb-rider-optional-text">(Optional)</span></label>
                <textarea
                  id="pickup-instructions"
                  rows="3"
                  value={currentRider.instructions}
                  onChange={(event) => update("instructions", event.target.value)}
                  placeholder="Gate number, landmark, luggage count, or any special instructions..."
                />
              </div>
            </form>

            <div className="sb-rider-instruction-tags" aria-label="Quick instructions selection">
              <button type="button" className="sb-rider-tag-btn" onClick={() => addInstructionTag("I'll carry extra luggage")}>
                <MdLuggage className="sb-rider-tag-icon" /> <span>I'll carry extra luggage</span>
              </button>
              <button type="button" className="sb-rider-tag-btn" onClick={() => addInstructionTag("Need child seat")}>
                <MdChildCare className="sb-rider-tag-icon" /> <span>Need child seat</span>
              </button>
              <button type="button" className="sb-rider-tag-btn" onClick={() => addInstructionTag("Airport pickup")}>
                <MdFlightLand className="sb-rider-tag-icon" /> <span>Airport pickup (with flight info)</span>
              </button>
              <button type="button" className="sb-rider-tag-btn" onClick={() => addInstructionTag("Elderly assistance")}>
                <MdAccessible className="sb-rider-tag-icon" /> <span>Elderly / Special assistance</span>
              </button>
            </div>

            <div className="sb-rider-form-actions">
              <button
                className="sb-continue-btn sb-rider-continue-btn"
                onClick={() => navigate("/cab/review")}
              >
                <span>Continue to Review</span>
                <MdArrowForward className="sb-rider-btn-arrow" />
              </button>
              <div className="sb-rider-secure-info">
                <MdLockOutline className="sb-rider-secure-icon" />
                <span>Your information is safe with us</span>
              </div>
            </div>
          </section>

          {/* Sticky Visual Summary Card */}
          <aside className="sb-card sb-summary-card sb-rider-summary-card" aria-labelledby="summary-heading">
            <div className="sb-summary-header">
              <div className="sb-summary-title-group">
                <MdDirectionsCar className="sb-summary-heading-icon" />
                <h4 id="summary-heading" className="sb-summary-title">Selected cab</h4>
              </div>
              <span className="sb-rider-summary-recommended-badge">Recommended</span>
            </div>

            <div className="sb-rider-cab-product-info">
              <div className="sb-rider-cab-img-placeholder">
                {/* <MdDirectionsCar className="sb-rider-placeholder-car-svg" /> */}
                <img src={Sedan} alt="" />
              </div>
              <div className="sb-rider-cab-product-details">
                <span className="sb-rider-cab-type">{cab?.type || "Sedan"}</span>
                <span className="sb-rider-cab-model">{cab?.model || "Dzire or similar"}</span>
                <div className="sb-rider-cab-meta-specs">
                  <span><MdPerson className="sb-rider-spec-icon" /> 4 Seats</span>
                  <span><MdAcUnit className="sb-rider-spec-icon" /> AC</span>
                  <span><MdAccessTime className="sb-rider-spec-icon" /> 20 min</span>
                </div>
              </div>
            </div>

            <hr className="sb-summary-separator" />
            
            <div className="sb-summary-row sb-rider-summary-row">
              <span className="sb-row-label">Fare</span>
              <span className="sb-row-value sb-rider-fare-value">{money(cab?.fare || 1199)}</span>
            </div>
            
            <div className="sb-summary-row sb-rider-summary-row">
              <span className="sb-row-label">Estimated arrival</span>
              <span className="sb-row-value">{cab?.eta || "9 min"}</span>
            </div>

            <hr className="sb-summary-separator" />

            <div className="sb-rider-route-timeline" aria-label="Route breakdown">
              <div className="sb-rider-timeline-item">
                <div className="sb-rider-node sb-rider-node-start"></div>
                <div className="sb-rider-timeline-text">
                  <h6>New Delhi (DEL)</h6>
                  <p>Indira Gandhi International Airport</p>
                </div>
              </div>
              <div className="sb-rider-timeline-connector"></div>
              <div className="sb-rider-timeline-item">
                <div className="sb-rider-node sb-rider-node-end"><MdLocationOn className="sb-rider-node-marker" /></div>
                <div className="sb-rider-timeline-text">
                  <h6>Gurugram (GUR)</h6>
                  <p>Cyber City, Gurugram, Haryana</p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Trust Section */}
        <section className="sb-trust-container" aria-label="Trust and reliability features">
          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdVerified className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>100% Safe Rides</h6>
              <p>Verified partners & drivers</p>
            </div>
          </div>

          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdCurrencyRupee className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>Transparent Pricing</h6>
              <p>No hidden charges</p>
            </div>
          </div>

          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdLocationOn className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>Real-time Tracking</h6>
              <p>Know your driver location</p>
            </div>
          </div>

          <div className="sb-trust-item">
            <div className="sb-trust-icon-outer">
              <MdSupportAgent className="sb-trust-icon" />
            </div>
            <div className="sb-trust-meta">
              <h6>24x7 Customer Support</h6>
              <p>We're here to help</p>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}