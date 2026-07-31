import Tooltip from "../../../common/Tooltip/Tooltip";
import { FARE_TYPE_INFO } from "../../../../constants/flight/fareTypes";

export default function FareType({ fareTypes, fareType, setFareType }) {
  return (
    <div className="fsb-fare-row">
      <span className="common-section-label">Fare Type</span>

      {fareTypes.map((item) => {
        const btn = (
          <button
            type="button"
            className={`common-fare-btn ${
              fareType === item ? "fsb-fare-active" : ""
            }`}
            onClick={() => setFareType(item)}
          >
            {fareType === item && <i className="bi bi-check-circle-fill fsb-fare-check" />}
            {item}
            {/* {FARE_TYPE_INFO[item] && (
              <i className="bi bi-info-circle-fill fsb-fare-info" />
            )} */}
          </button>
        );

        return FARE_TYPE_INFO[item] ? (
          <Tooltip
            key={item}
            message={FARE_TYPE_INFO[item]}
            position="bottom"
            width={240}
          >
            {btn}
          </Tooltip>
        ) : (
          <span key={item}>{btn}</span>
        );
      })}
    </div>
  );
}
