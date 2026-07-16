import { useState, useEffect } from "react";
import {
  MdLocationOn,
  MdSwapHoriz,
  MdCalendarToday,
  MdSearch,
} from "react-icons/md";
import "./ModifySearchBar.css";

export default function ModifySearchBar({ initialValues, onSearch }) {
  const [form, setForm] = useState({
    from: "",
    to: "",
    journeyDate: "",
  });

  useEffect(() => {
    if (initialValues) {
      setForm(initialValues);
    }
  }, [initialValues]);

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSwap = () => {
    setForm((prev) => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    onSearch?.(form);
  };

  return (
      <div className="modify-search__container">
        <form className="modify-search__form" onSubmit={handleSubmit}>
          {/* FROM */}

          <div className="modify-search__field">
            <label htmlFor="modify-from">From</label>

            <div className="modify-search__input">
              <MdLocationOn />

              <input
                id="modify-from"
                type="text"
                value={form.from}
                onChange={(e) => updateField("from", e.target.value)}
                placeholder="Pickup location"
              />
            </div>
          </div>

          {/* SWAP */}

          <button
            type="button"
            className="modify-search__swap"
            onClick={handleSwap}
            aria-label="Swap locations"
          >
            <MdSwapHoriz />
          </button>

          {/* TO */}

          <div className="modify-search__field">
            <label htmlFor="modify-to">To</label>

            <div className="modify-search__input">
              <MdLocationOn />

              <input
                id="modify-to"
                type="text"
                value={form.to}
                onChange={(e) => updateField("to", e.target.value)}
                placeholder="Drop location"
              />
            </div>
          </div>

          {/* DATE */}

          <div className="modify-search__field">
            <label htmlFor="modify-date">Journey Date</label>

            <div className="modify-search__input">
              <MdCalendarToday />

              <input
                id="modify-date"
                type="date"
                value={form.journeyDate}
                onChange={(e) => updateField("journeyDate", e.target.value)}
              />
            </div>
          </div>

          {/* SEARCH */}

          <button type="submit" className="modify-search__button">
            <MdSearch />

            <span>Search</span>
          </button>
        </form>
      </div>
  );
}
