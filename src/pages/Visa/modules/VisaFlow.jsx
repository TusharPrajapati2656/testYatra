import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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

export function VisaInformation({ applicant, setApplicant }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const data = applicant || defaultVisaApplicant;
  const update = (key, value) => setApplicant?.((current) => ({ ...current, [key]: value }));
  return (
    <><PageBand step={2} label="Traveller information" title="Tell us about your trip">Share your travel and passport details before uploading documents.</PageBand>
      <div className="sb-wrap sb-flow-layout"><form className="sb-card visa-information-form" onSubmit={(event) => { event.preventDefault(); setApplicant?.((current) => ({ ...current, destination: searchParams.get("country") || current.destination, visaType: searchParams.get("type") || current.visaType })); navigate("/visa/documents"); }}><h4><i className="bi bi-person-vcard" /> Applicant information</h4>
        <div className="sb-form-grid"><div className="sb-field-block"><label>Full name</label><input required value={data.fullName} onChange={(event) => update("fullName", event.target.value)} placeholder="As shown on passport" /></div><div className="sb-field-block"><label>Selected visa type</label><input readOnly value={searchParams.get("type") || data.visaType} /></div><div className="sb-field-block"><label>Email address</label><input required type="email" value={data.email} onChange={(event) => update("email", event.target.value)} placeholder="name@example.com" /></div><div className="sb-field-block"><label>Mobile number</label><input required type="tel" value={data.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+91 90000 00000" /></div><div className="sb-field-block"><label>Passport number</label><input required value={data.passport} onChange={(event) => update("passport", event.target.value)} placeholder="Passport number" /></div><div className="sb-field-block"><label>Travel date</label><input required type="date" value={data.travelDate} onChange={(event) => update("travelDate", event.target.value)} /></div><div className="sb-field-block"><label>Purpose of travel</label><select value={data.purpose || "Tourism"} onChange={(event) => update("purpose", event.target.value)}><option>Tourism</option><option>Business</option><option>Study</option><option>Transit</option><option>Visit family or friends</option></select></div></div>
        <button className="sb-btn sb-btn-primary sb-btn-lg" type="submit">Continue to documents <i className="bi bi-arrow-right" /></button></form><VisaSummary applicant={data} /></div></>
  );
}

export function VisaDocuments({ applicant }) {
  const navigate = useNavigate();
  const [files, setFiles] = useState({});
  const uploadFile = (document, file) => setFiles((current) => ({ ...current, [document]: file }));
  const complete = visaDocuments.every((document) => files[document]);
  return (
    <>
      <PageBand step={3} label="Documents" title="Upload your documents">
        Upload clear PDF, JPG, or PNG files. Your files stay on this device until submission.
      </PageBand>
      <div className="sb-wrap sb-flow-layout">
        <div className="sb-card">
          <h4><i className="bi bi-files" /> Required documents</h4>
          {visaDocuments.map((doc) => (
            <div className={`visa-doc-row ${files[doc] ? "visa-doc-uploaded" : ""}`} key={doc}><div><i className={`bi ${files[doc] ? "bi-check-circle-fill" : "bi-file-earmark-arrow-up"}`} /></div><span><strong>{doc}</strong><small>{files[doc] ? files[doc].name : "PDF, JPG or PNG · Max 5 MB"}</small></span><label className="visa-upload-button">{files[doc] ? "Replace" : "Upload"}<input type="file" accept=".pdf,image/png,image/jpeg" onChange={(event) => uploadFile(doc, event.target.files?.[0])} /></label></div>
          ))}
          <button className="sb-btn sb-btn-primary sb-btn-lg" disabled={!complete} onClick={() => navigate("/visa/review")}>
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
      <PageBand step={4} label="Review" title="Review visa application">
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
      <PageBand step={5} label="Payment" title="Pay visa fee">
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
      <Stepper steps={VISA_STEPS} currentStep={6} variant="banded" />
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
