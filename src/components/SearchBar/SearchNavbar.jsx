import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const NAV_TABS = [
  {
    id: "flights",
    label: "Flights",
    route: "/",
    icon: "bi-airplane",
  },
  {
    id: "hotels",
    label: "Hotels",
    route: "/hotels",
    icon: "bi-building",
  },
  {
    id: "packages",
    label: "Packages",
    route: "/packages",
    icon: "bi-map",
  },
  {
    id: "visa",
    label: "Visa",
    route: "/visa",
    icon: "bi-passport",
  },
  {
    id: "cabs",
    label: "Cabs",
    route: "/cabs",
    icon: "bi-car-front",
  },
];

const SearchNavbar = (activeTab) => {
    const navigate = useNavigate();
    navigate(tab.route);
  return <div>SearchNavbar</div>;
};

export default SearchNavbar;
