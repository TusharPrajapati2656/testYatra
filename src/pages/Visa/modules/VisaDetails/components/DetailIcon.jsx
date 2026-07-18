import PropTypes from "prop-types";

export default function DetailIcon({ icon, label, value }) {
  return (
    <div className="vd-stat">
      <span>
          <i className={`bi ${icon}`} />
        </span>
        <small>{label}</small>
        <strong>{value}</strong>
    </div>
  );
}

DetailIcon.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
};
