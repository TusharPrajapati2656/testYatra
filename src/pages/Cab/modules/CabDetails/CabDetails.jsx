import { Navigate, useNavigate, useParams } from "react-router-dom";
import Header from "../../../../components/common/Header/Header";
import {
  defaultCabSearch,
  getCabById,
  getCabFareBreakup,
  money,
} from "../../shared/cabData";
import "../CabSearchBar/CabSearchBar.css";

export default function CabDetails({ cabSearch, setCabBooking }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const cab = getCabById(id);
  const search = cabSearch || defaultCabSearch;

  if (!cab) return <Navigate to="/cab-results" replace />;

  const fare = getCabFareBreakup(cab);

  const continueBooking = () => {
    setCabBooking?.({ cab, fare });
    navigate("/cab/rider-details");
  };

  return (
    <div className="cab-results-page">
      <Header />
      <main className="sb-wrap" style={{ paddingTop: 26, paddingBottom: 60 }}>
        <button className="sb-btn sb-btn-outline sb-btn-sm" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left" /> Back
        </button>

        <section className="cab-detail-hero" style={{ marginTop: 18 }}>
          <div
            className="cab-detail-img"
            style={{ backgroundImage: `url(${cab.image})` }}
          />
          <div className="sb-card">
            <span className="sb-pill">{cab.tag}</span>
            <h1>{cab.type} - {cab.model}</h1>
            <p>{search.pickup} to {search.drop}</p>
            <div className="cab-meta-grid">
              <span><i className="bi bi-people" /> {cab.seats} seats</span>
              <span><i className="bi bi-snow" /> {cab.ac ? "AC" : "Non-AC"}</span>
              <span><i className="bi bi-clock" /> ETA {cab.eta}</span>
              <span><i className="bi bi-suitcase2" /> {cab.baggage}</span>
            </div>
            <div className="sb-summary-row sb-total">
              <span>Total payable</span>
              <span>{money(fare.total)}</span>
            </div>
            <button className="sb-btn sb-btn-primary sb-btn-block sb-btn-lg" onClick={continueBooking}>
              Continue
            </button>
          </div>
        </section>

        <div className="sb-flow-layout" style={{ paddingTop: 24 }}>
          <div>
            <div className="sb-card" style={{ marginBottom: 18 }}>
              <h4><i className="bi bi-person-badge" /> Driver info</h4>
              <div className="sb-option-row">
                <div>
                  <h5>{cab.driver.name}</h5>
                  <p>{cab.driver.trips} trips - {cab.driver.rating} rated - {cab.driver.phone}</p>
                </div>
                <span className="sb-pill">Mock driver</span>
              </div>
            </div>

            <div className="sb-card" style={{ marginBottom: 18 }}>
              <h4><i className="bi bi-check-circle" /> Inclusions</h4>
              <ul className="cab-policy-list">
                <li><i className="bi bi-check-lg" /> Fuel charges and driver allowance included.</li>
                <li><i className="bi bi-check-lg" /> Doorstep pickup and luggage assistance included.</li>
                <li><i className="bi bi-check-lg" /> 24x7 customer support for this booking.</li>
              </ul>
            </div>

            <div className="sb-card">
              <h4><i className="bi bi-x-circle" /> Exclusions & cancellation</h4>
              <ul className="cab-policy-list">
                <li><i className="bi bi-info-circle" /> Toll, parking, state tax and extra km charges as applicable.</li>
                <li><i className="bi bi-info-circle" /> Free cancellation until 1 hour before pickup.</li>
                <li><i className="bi bi-info-circle" /> No-show after 30 minutes may be non-refundable.</li>
              </ul>
            </div>
          </div>

          <aside className="sb-card sb-summary-card">
            <h4><i className="bi bi-receipt" /> Fare breakdown</h4>
            <div className="sb-summary-row"><span>Base fare</span><span>{money(fare.base)}</span></div>
            <div className="sb-summary-row"><span>Taxes</span><span>{money(fare.taxes)}</span></div>
            <div className="sb-summary-row"><span>Convenience fee</span><span>{money(fare.convenience)}</span></div>
            <div className="sb-summary-row sb-total"><span>Total</span><span>{money(fare.total)}</span></div>
          </aside>
        </div>
      </main>
    </div>
  );
}
