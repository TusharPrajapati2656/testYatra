export default function MultiCityHeader({ onAddSector }) {
  return (
    <div className="fsb-multi-head">
      <span>Multi City Sectors</span>

      <button type="button" onClick={onAddSector}>
        <i className="bi bi-plus-lg" />
        Add Sector
      </button>
    </div>
  );
}
