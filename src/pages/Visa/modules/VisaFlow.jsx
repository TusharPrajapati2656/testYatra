import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import visaHero from "../../../assets/ui/assets/img/menu/visa.jpg";
import {
  VISA_STEPS,
  defaultVisaApplicant,
  money,
  visaDocuments,
  visaFee,
  visaPaymentMethods,
} from "../shared/visaData";

import "./VisaFlow.css";

/* ==========================================================
   SHARED SUB-COMPONENTS
   ========================================================== */

function PageBand({ step, label, title, children }) {
  return (
    <>
      <Header />
      <div className="sb-wrap sb-page-band">
        <span className="sb-pill">{label}</span>
        <h1>{title}</h1>
        <p className="sb-lead-dark">{children}</p>
      </div>
    </>
  );
}

function VisaSummary({ applicant }) {
  return (
    <aside className="sb-card sb-summary-card">
      <h4 className="sb-summary-card__title">
        <i className="bi bi-passport" aria-hidden="true" /> Visa Summary
      </h4>
      <div className="sb-summary-card__details">
        <p className="sb-summary-card__dest">
          <strong>{applicant.destination}</strong>
        </p>
        <p className="sb-summary-card__meta">
          {applicant.visaType} · Travel on {applicant.travelDate || "—"}
        </p>
      </div>
      
      <div className="sb-summary-table">
        <div className="sb-summary-row">
          <span>Visa Fee</span>
          <span>{money(visaFee.base)}</span>
        </div>
        <div className="sb-summary-row">
          <span>Service Charge</span>
          <span>{money(visaFee.service)}</span>
        </div>
        <div className="sb-summary-row">
          <span>Taxes &amp; Cess</span>
          <span>{money(visaFee.taxes)}</span>
        </div>
        <div className="sb-summary-row sb-summary-row--total">
          <span>Total Amount</span>
          <strong>{money(visaFee.total)}</strong>
        </div>
      </div>
    </aside>
  );
}

/* ==========================================================
   EXPORTED STEP COMPONENTS (RESTORING ORIGINAL NAMES)
   ========================================================== */

export function VisaApplicant({ applicant, setApplicant }) {
  const navigate = useNavigate();
  const data = applicant || defaultVisaApplicant;
  
  const update = (key, value) =>
    setApplicant?.((current) => ({ ...current, [key]: value }));

  return (
    <div className="visa-page">
      <Header />
      <main 
        className="visa-hero" 
        style={{ backgroundImage: `linear-gradient(180deg, rgba(9, 26, 59, 0.65) 0%, rgba(9, 26, 59, 0.9) 100%), url(${visaHero})` }}
      >
        <div className="visa-card">
          <span className="sb-pill">Visa Application</span>
          <h1 className="visa-card__heading">Apply for visa assistance</h1>
          <p className="visa-card__lead">
            Complete our secure step-by-step form, upload your travel documents, and process payments directly.
          </p>
          
          <div className="sb-form-grid">
            <div className="sb-field">
              <label>Destination</label>
              <select value={data.destination} onChange={(e) => update("destination", e.target.value)}>
                <option>Dubai, UAE</option>
                <option>Singapore</option>
                <option>Thailand</option>
                <option>United Kingdom</option>
              </select>
            </div>
            <div className="sb-field">
              <label>Visa type</label>
              <select value={data.visaType} onChange={(e) => update("visaType", e.target.value)}>
                <option>Tourist Visa</option>
                <option>Business Visa</option>
                <option>Transit Visa</option>
              </select>
            </div>
            <div className="sb-field">
              <label>Travel date</label>
              <input type="date" value={data.travelDate} onChange={(e) => update("travelDate", e.target.value)} />
            </div>
            <div className="sb-field">
              <label>Applicant name</label>
              <input value={data.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Full name" />
            </div>
            <div className="sb-field">
              <label>Phone</label>
              <input value={data.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 90000 00000" />
            </div>
            <div className="sb-field">
              <label>Email</label>
              <input value={data.email} onChange={(e) => update("email", e.target.value)} placeholder="name@example.com" />
            </div>
            <div className="sb-field sb-full-width">
              <label>Passport number</label>
              <input value={data.passport} onChange={(e) => update("passport", e.target.value)} placeholder="Passport number" />
            </div>
          </div>
          
          <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/visa/documents")}>
            Continue <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
        </div>
      </main>
    </div>
  );
}

export function VisaInformation({ applicant, setApplicant }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const data = applicant || defaultVisaApplicant;
  
  const update = (key, value) => 
    setApplicant?.((current) => ({ ...current, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setApplicant?.((current) => ({
      ...current,
      destination: searchParams.get("country") || current.destination,
      visaType: searchParams.get("type") || current.visaType,
    }));
    navigate("/visa/documents");
  };

  return (
    <div className="visa-page">
      <PageBand step={2} label="Traveller information" title="Tell us about your trip">
        Share your travel and passport details before uploading documents.
      </PageBand>
      <div className="sb-wrap sb-main-grid">
        <form className="sb-card" onSubmit={handleSubmit}>
          <h4 className="sb-form-title"><i className="bi bi-person-vcard" /> Applicant information</h4>
          <div className="sb-form-grid">
            <div className="sb-field">
              <label>Full name</label>
              <input required value={data.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="As shown on passport" />
            </div>
            <div className="sb-field">
              <label>Selected visa type</label>
              <input readOnly value={searchParams.get("type") || data.visaType} />
            </div>
            <div className="sb-field">
              <label>Email address</label>
              <input required type="email" value={data.email} onChange={(e) => update("email", e.target.value)} placeholder="name@example.com" />
            </div>
            <div className="sb-field">
              <label>Mobile number</label>
              <input required type="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 90000 00000" />
            </div>
            <div className="sb-field">
              <label>Passport number</label>
              <input required value={data.passport} onChange={(e) => update("passport", e.target.value)} placeholder="Passport number" />
            </div>
            <div className="sb-field">
              <label>Travel date</label>
              <input required type="date" value={data.travelDate} onChange={(e) => update("travelDate", e.target.value)} />
            </div>
            <div className="sb-field sb-full-width">
              <label>Purpose of travel</label>
              <select value={data.purpose || "Tourism"} onChange={(e) => update("purpose", e.target.value)}>
                <option>Tourism</option>
                <option>Business</option>
                <option>Study</option>
                <option>Transit</option>
                <option>Visit family or friends</option>
              </select>
            </div>
          </div>
          <button className="sb-btn sb-btn-primary sb-btn-lg sb-btn-submit" type="submit">
            Continue to documents <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
        </form>
        <VisaSummary applicant={data} />
      </div>
    </div>
  );
}

export function VisaDocuments({ applicant }) {
  const navigate = useNavigate();
  const [files, setFiles] = useState({});
  const data = applicant || defaultVisaApplicant;

  const uploadFile = (document, file) => 
    setFiles((current) => ({ ...current, [document]: file }));
  
  const isComplete = visaDocuments.every((doc) => files[doc]);

  return (
    <div className="visa-page">
      <PageBand step={3} label="Documents" title="Upload your documents">
        Upload clear PDF, JPG, or PNG files. Your files stay secure on this device until final submission.
      </PageBand>
      <div className="sb-wrap sb-main-grid">
        <div className="sb-card">
          <h4 className="sb-form-title"><i className="bi bi-files" /> Required documents</h4>
          <div className="visa-doc-list">
            {visaDocuments.map((doc) => (
              <label 
                key={doc} 
                className={`visa-doc-row ${files[doc] ? "is-selected" : ""}`}
              >
                <div className="visa-doc-row__check">
                  <i className={`bi ${files[doc] ? "bi-check-circle-fill text-success" : "bi-file-earmark-arrow-up"}`} />
                </div>
                <div className="visa-doc-row__content">
                  <span>{doc}</span>
                  <small>{files[doc] ? files[doc].name : "PDF, JPG or PNG · Max 5 MB"}</small>
                </div>
                <div className="visa-upload-button-wrapper">
                  <span className="sb-btn sb-btn-secondary btn-sm-custom">
                    {files[doc] ? "Replace" : "Upload"}
                  </span>
                  <input 
                    type="file" 
                    accept=".pdf,image/png,image/jpeg" 
                    onChange={(e) => uploadFile(doc, e.target.files?.[0])} 
                  />
                </div>
              </label>
            ))}
          </div>
          <button 
            className="sb-btn sb-btn-primary sb-btn-lg sb-btn-submit" 
            disabled={!isComplete} 
            onClick={() => navigate("/visa/review")}
          >
            Review Application <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
        </div>
        <VisaSummary applicant={data} />
      </div>
    </div>
  );
}

export function VisaReview({ applicant }) {
  const navigate = useNavigate();
  const data = applicant || defaultVisaApplicant;

  const reviewFields = [
    { label: "Full Name", value: data.fullName },
    { label: "Email Address", value: data.email },
    { label: "Mobile Number", value: data.phone },
    { label: "Passport Number", value: data.passport },
    { label: "Travel Destination", value: data.destination },
    { label: "Visa Type Category", value: data.visaType },
    { label: "Intended Travel Date", value: data.travelDate },
  ];

  return (
    <div className="visa-page">
      <PageBand step={4} label="Review" title="Review visa application">
        Confirm application and document details carefully before routing to secure payment loops.
      </PageBand>
      <div className="sb-wrap sb-main-grid">
        <div className="sb-card">
          <h4 className="sb-form-title"><i className="bi bi-person-vcard" /> Applicant Verification</h4>
          <div className="sb-review-list">
            {reviewFields.map((field, i) => (
              <div key={i} className="sb-review-row">
                <span className="sb-review-row__label">{field.label}</span>
                <strong className="sb-review-row__value">{field.value || "—"}</strong>
              </div>
            ))}
          </div>
          <button className="sb-btn sb-btn-primary sb-btn-lg sb-btn-submit" onClick={() => navigate("/visa/payment")}>
            Proceed to Payment <i className="bi bi-arrow-right" aria-hidden="true" />
          </button>
        </div>
        <VisaSummary applicant={data} />
      </div>
    </div>
  );
}

export function VisaPayment({ applicant, onConfirm }) {
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const data = applicant || defaultVisaApplicant;

  const payNow = () => {
    onConfirm?.({ applicationId: `VISA-${Date.now().toString().slice(-6)}`, method });
    navigate("/visa/success");
  };

  return (
    <div className="visa-page">
      <PageBand step={5} label="Payment" title="Pay visa fee">
        Your dynamic institutional visa application manifest initiates processing metrics immediately post-settlement.
      </PageBand>
      <div className="sb-wrap sb-main-grid">
        <div className="sb-card">
          <h4 className="sb-form-title"><i className="bi bi-credit-card" /> Choose Payment Option</h4>
          <div className="sb-pay-methods-grid">
            {visaPaymentMethods.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`sb-pay-method ${method === item.key ? "sb-active" : ""}`}
                onClick={() => setMethod(item.key)}
              >
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg sb-btn-submit" onClick={payNow}>
            Pay Now · {money(visaFee.total)}
          </button>
        </div>
        <VisaSummary applicant={data} />
      </div>
    </div>
  );
}

export function VisaSuccess({ applicant, confirmation }) {
  const navigate = useNavigate();
  return (
    <div className="visa-page">
      <Header />
      <div className="sb-wrap sb-success-hero">
        <div className="sb-success-check">
          <i className="bi bi-check-lg" aria-hidden="true" />
        </div>
        <h1 className="sb-success-title">Visa Application Submitted!</h1>
        <p className="sb-success-lead">
          We will verify documents and share updates at <strong>{applicant?.email || "your email"}</strong>.
        </p>
        <div className="sb-pill sb-booking-id">
          Application ID: {confirmation?.applicationId || "VISA-908421"}
        </div>
        
        <div className="sb-card sb-success-card">
          <h3 className="sb-success-card__title">Next Processing Steps</h3>
          <ul className="sb-success-steps">
            <li>
              <i className="bi bi-1-circle-fill" aria-hidden="true" />
              <div>
                <strong>Document Verification</strong>
                <p>Our immigration desk reviews formatting within 24 working hours.</p>
              </div>
            </li>
            <li>
              <i className="bi bi-2-circle-fill" aria-hidden="true" />
              <div>
                <strong>Embassy Submission</strong>
                <p>Verified manifests are dispatched forward directly onto administrative review hubs.</p>
              </div>
            </li>
            <li>
              <i className="bi bi-3-circle-fill" aria-hidden="true" />
              <div>
                <strong>eVisa Delivery</strong>
                <p>Approved passports and authorization grants are delivered straight via email.</p>
              </div>
            </li>
          </ul>
          <button className="sb-btn sb-btn-secondary" onClick={() => navigate("/")}>
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}