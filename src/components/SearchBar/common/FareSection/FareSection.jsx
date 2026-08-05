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
    <>
      <FareType
        fareTypes={fareTypes}
        fareType={fareType}
        setFareType={setFareType}
      />

      <div className="common-bottom-section">
        <PopularRoutes routes={popularRoutes} onSelect={handlePopularRoute} />

        <SearchButton onSearch={handleSearch} label="Search Flights" />
      </div>
    </>
  );
}
