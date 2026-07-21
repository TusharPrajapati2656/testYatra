import { useEffect, useMemo, useRef, useState } from "react";

const useDropdown = ({
  data = [],
  value = null,
  onChange = () => {},
  searchable = true,
  closeOnSelect = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const [searchText, setSearchText] = useState("");

  const [selectedItem, setSelectedItem] = useState(value);

  const dropdownRef = useRef(null);

  const searchInputRef = useRef(null);
};

export default useDropdown;
