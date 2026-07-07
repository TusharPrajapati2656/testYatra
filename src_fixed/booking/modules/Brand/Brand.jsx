import logoWhite from "../../../assets/images/logo/logo-white.png";
import logoDark from "../../../assets/images/logo/logo-dark.png";
import "./Brand.css";

export default function Brand({ light = false }) {
  return (
    <div className={`sb-brand ${light ? "sb-brand-light" : ""}`}>
      <span>
        {/* <i className="bi bi-airplane-fill" /> */}
        <img src={light ? logoWhite : logoDark} className="logo" alt="YatraB2B" />
      </span>
    </div>
  );
}
