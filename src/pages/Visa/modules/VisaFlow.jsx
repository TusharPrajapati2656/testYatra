import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/common/Header/Header";
import Stepper from "../../../components/common/Stepper/Stepper";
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

function PageBand({ step, label, title, children }) {
  return (
    <>
      <Header />
      <Stepper steps={VISA_STEPS} currentStep={step} variant="banded" />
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
      <h4><i className="bi bi-passport" /> Visa summary</h4>
      <p><strong>{applicant.destination}</strong></p>
      <p>{applicant.visaType} - Travel on {applicant.travelDate}</p>
      <div className="sb-summary-row"><span>Visa fee</span><span>{money(visaFee.base)}</span></div>
      <div className="sb-summary-row"><span>Service fee</span><span>{money(visaFee.service)}</span></div>
      <div className="sb-summary-row"><span>Taxes</span><span>{money(visaFee.taxes)}</span></div>
      <div className="sb-summary-row sb-total"><span>Total</span><span>{money(visaFee.total)}</span></div>
    </aside>
  );
}

export function VisaApplicant({ applicant, setApplicant }) {
  const navigate = useNavigate();
  const data = applicant || defaultVisaApplicant;
  const update = (key, value) =>
    setApplicant?.((current) => ({ ...current, [key]: value }));

  return (
    <div className="visa-page">
      <Header />
      <section
        className="visa-hero"
        style={{
          backgroundImage: `linear-gradient(105deg, rgba(15, 63, 56, .86), rgba(181, 114, 46, .50)), url(${visaHero})`,
        }}
      >
        <div className="visa-card">
          <span className="sb-pill">Visa</span>
          <h1>Apply for visa assistance</h1>
          <p>Mock application flow with applicant, documents, review and payment.</p>
          <div className="sb-form-grid">
            <div className="sb-field-block">
              <label>Destination</label>
              <select value={data.destination} onChange={(event) => update("destination", event.target.value)}>
                <option>Dubai, UAE</option>
                <option>Singapore</option>
                <option>Thailand</option>
                <option>United Kingdom</option>
              </select>
            </div>
            <div className="sb-field-block">
              <label>Visa type</label>
              <select value={data.visaType} onChange={(event) => update("visaType", event.target.value)}>
                <option>Tourist Visa</option>
                <option>Business Visa</option>
                <option>Transit Visa</option>
              </select>
            </div>
            <div className="sb-field-block">
              <label>Travel date</label>
              <input type="date" value={data.travelDate} onChange={(event) => update("travelDate", event.target.value)} />
            </div>
            <div className="sb-field-block">
              <label>Applicant name</label>
              <input value={data.fullName} onChange={(event) => update("fullName", event.target.value)} placeholder="Full name" />
            </div>
            <div className="sb-field-block">
              <label>Phone</label>
              <input value={data.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+91 90000 00000" />
            </div>
            <div className="sb-field-block">
              <label>Email</label>
              <input value={data.email} onChange={(event) => update("email", event.target.value)} placeholder="name@example.com" />
            </div>
            <div className="sb-field-block sb-full">
              <label>Passport number</label>
              <input value={data.passport} onChange={(event) => update("passport", event.target.value)} placeholder="Passport number" />
            </div>
          </div>
          <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/visa/documents")}>
            Continue
          </button>
        </div>
      </section>
    </div>
  );
}

export function VisaDocuments({ applicant }) {
  const navigate = useNavigate();
  return (
    <>
      <PageBand step={2} label="Documents" title="Upload documents">
        Mark required documents as ready to continue.
      </PageBand>
      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-files" /> Required documents</h4>
          {visaDocuments.map((doc) => (
            <label className="visa-doc-row" key={doc}>
              <input type="checkbox" defaultChecked />
              <span>{doc}</span>
              <em>Ready</em>
            </label>
          ))}
          <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/visa/review")}>
            Review Application
          </button>
        </div>
        <VisaSummary applicant={applicant || defaultVisaApplicant} />
      </div>
    </>
  );
}

export function VisaReview({ applicant }) {
  const navigate = useNavigate();
  const data = applicant || defaultVisaApplicant;
  return (
    <>
      <PageBand step={3} label="Review" title="Review visa application">
        Confirm application and document details before payment.
      </PageBand>
      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-person-vcard" /> Applicant</h4>
          <div className="sb-option-row"><div><h5>{data.fullName || "Guest Applicant"}</h5><p>{data.email || "guest@example.com"} - {data.phone || "+91 90000 00000"}</p></div></div>
          <div className="sb-option-row"><div><h5>{data.destination}</h5><p>{data.visaType} - Passport {data.passport || "Pending"}</p></div></div>
          <button className="sb-btn sb-btn-primary sb-btn-lg" onClick={() => navigate("/visa/payment")}>
            Proceed to Payment
          </button>
        </div>
        <VisaSummary applicant={data} />
      </div>
    </>
  );
}

export function VisaPayment({ applicant, onConfirm }) {
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const payNow = () => {
    onConfirm?.({ applicationId: `VISA-${Date.now().toString().slice(-6)}`, method });
    navigate("/visa/success");
  };

  return (
    <>
      <PageBand step={4} label="Payment" title="Pay visa fee">
        Your application will move to processing after payment.
      </PageBand>
      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-credit-card" /> Payment method</h4>
          <div className="sb-pay-methods">
            {visaPaymentMethods.map((item) => (
              <button key={item.key} className={`sb-pay-method ${method === item.key ? "sb-active" : ""}`} onClick={() => setMethod(item.key)}>
                <i className={`bi ${item.icon}`} />
                {item.label}
              </button>
            ))}
          </div>
          <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={payNow}>
            Pay Now - {money(visaFee.total)}
          </button>
        </div>
        <VisaSummary applicant={applicant || defaultVisaApplicant} />
      </div>
    </>
  );
}

export function VisaSuccess({ applicant, confirmation }) {
  const navigate = useNavigate();
  return (
    <>
      <Header />
      <Stepper steps={VISA_STEPS} currentStep={5} variant="banded" />
      <div className="sb-wrap sb-success-hero">
        <div className="sb-success-check"><i className="bi bi-check-lg" /></div>
        <h1>Visa Application Submitted!</h1>
        <p className="sb-lead-dark" style={{ margin: "0 auto", maxWidth: 520 }}>
          We will verify documents and share updates at {applicant?.email || "your email"}.
        </p>
        <div className="sb-pill sb-booking-id">
          Application ID: {confirmation?.applicationId || "VISA-908421"}
        </div>
        <button className="sb-btn sb-btn-primary sb-btn-lg" style={{ marginTop: 24 }} onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    </>
  );
}
