import { useNavigate } from "react-router-dom";
import { TAB_ROUTES } from "./serviceNavbarData";

const useServiceNavbar = () => {
  const navigate = useNavigate();

  const handleNavigation = (tabId) => {
    const route = TAB_ROUTES[tabId];

    if (route) {
      navigate(route);
    }
  };

  return {
    handleNavigation,
  };
};

export default useServiceNavbar;