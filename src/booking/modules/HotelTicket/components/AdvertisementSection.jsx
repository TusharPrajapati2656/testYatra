import "./AdvertisementSection.css";
import yatraLogo from "../../../../assets/images/logo/logo-white.png";

export default function AdvertisementSection() {
  return (
    <section className="ht-ad" aria-label="Yatra B2B agent promotion">
      <div className="ht-ad__promo">
        <div className="ht-ad__promo-left">
          <div className="ht-ad-logo-section">
            <img src={yatraLogo} alt="Yatra Logo" className="yatraLogo" />
            <h3 className="ht-ad__headline">
              Wholesale hotels.
              <span> Higher margins.</span>
            </h3>
          </div>
          <p className="ht-ad__sub">
            Net rates on 1L+ properties · Live inventory · Instant vouchers ·
            GST-ready invoices for your agency
          </p>
        </div>

        <div className="ht-ad__promo-center" aria-hidden="true">
          <div className="ht-ad__icon-ring">
            <i className="bi bi-buildings" />
          </div>
        </div>

        <div className="ht-ad__promo-right">
          <div className="ht-ad__pill">
            <span>Agent margin</span>
            <strong>UP TO 18%</strong>
          </div>
          <div className="ht-ad__deal">
            <em>Wallet top-up bonus</em>
            <b>Extra 1% cashback</b>
          </div>
        </div>
      </div>

      <div className="ht-ad__strip">
        <div className="ht-ad__chip">
          <i className="bi bi-globe2" aria-hidden="true" />
          Domestic &amp; international
        </div>
        <div className="ht-ad__chip">
          <i className="bi bi-wallet2" aria-hidden="true" />
          Prepaid agent wallet
        </div>
        <div className="ht-ad__chip">
          <i className="bi bi-receipt" aria-hidden="true" />
          100% GST invoices
        </div>
        <div className="ht-ad__chip">
          <i className="bi bi-headset" aria-hidden="true" />
          24×7 trade desk
        </div>
      </div>
    </section>
  );
}
