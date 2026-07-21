export const filterItems = (items, searchText, searchKeys = []) => {
  if (!searchText.trim()) {
    return items;
  }

  const query = searchText.toLowerCase();

  return items.filter((item) =>
    searchKeys.some((key) =>
      String(item[key] ?? "")
        .toLowerCase()
        .includes(query)
    )
  );
};