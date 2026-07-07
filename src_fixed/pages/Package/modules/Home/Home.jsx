import "./Home.css";
import PackageSearchBar from "../PackageSearchBar";
import DealsSection from "./DealsSection";
import FeaturedPackages from "./FeaturedPackages";
import Header from "../../../../booking/modules/Header/Header";

export default function Home({ search, setSearch }) {
  return (
    <>
      <div className="pb-page">
        <Header />
        <section className="home-search-section">
          <PackageSearchBar initialSearch={search} onSearch={setSearch} />
        </section>
      </div>

      <DealsSection />
      <FeaturedPackages />
    </>
  );
}
