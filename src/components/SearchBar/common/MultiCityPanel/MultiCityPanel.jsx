import MultiCityHeader from "./MultiCityHeader";
import MultiCityRow from "./MultiCityRow";

export default function MultiCityPanel({
  segments,
  cities,
  getToday,
  addSegment,
  removeSegment,
  updateSegment,
}) {
  return (
    <div className="fsb-multi-panel">
      <MultiCityHeader onAddSector={addSegment} />

      {segments.map((segment, index) => (
        <MultiCityRow
          key={`${index}-${segment.from}-${segment.to}`}
          index={index}
          segment={segment}
          cities={cities}
          minDate={
            index === 0 ? getToday() : segments[index - 1]?.date || getToday()
          }
          canRemove={segments.length > 2}
          onChange={updateSegment}
          onRemove={removeSegment}
        />
      ))}
    </div>
  );
}
