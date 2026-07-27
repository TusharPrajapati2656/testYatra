import FareType from "./FareType";
import PopularRoutes from "./PopularRoutes";
import SearchButton from "../SearchButton";

export default function FareSection({
  fareTypes,
  fareType,
  setFareType,
  popularRoutes,
  handlePopularRoute,
  handleSearch,
}) {
  return (
    <div className="common-bottom-section">
      <div className="common-filter-box">
        <FareType
          fareTypes={fareTypes}
          fareType={fareType}
          setFareType={setFareType}
        />

        <PopularRoutes routes={popularRoutes} onSelect={handlePopularRoute} />
      </div>

      <SearchButton onSearch={handleSearch} label="Search Flights" />
    </div>
  );
}
