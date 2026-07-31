import brandLogo from "../../../../assets/images/logo/logo-dark.png";
import { COMPANY } from "../constants";

export default function VoucherBrand() {
  return (
    <header className="ht-brand">
      <div className="ht-brand__logo">
        <img
          src={COMPANY.logoPath}
          alt="YatraB2B"
          className="ht-brand__img"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <img src={brandLogo} alt="YatraB2B" className="ht-brand__fallback" />
      </div>
      <div className="ht-brand__meta">
        <strong>{COMPANY.name}</strong>
        <span>{COMPANY.address}</span>
        <span>{COMPANY.email}</span>
        <span>{COMPANY.phoneDisplay}</span>
      </div>
      <span className="ht-badge">
        <i className="bi bi-patch-check-fill" /> Confirmed
      </span>
    </header>
  );
}
