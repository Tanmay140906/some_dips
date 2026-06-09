export default function SearchSortBar({ filters, setFilters }) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  return (
    <div className="search-sort">
      <input value={filters.search || ""} onChange={(e) => update("search", e.target.value)} placeholder="Search events..." />
      <select value={filters.sortBy || "date"} onChange={(e) => update("sortBy", e.target.value)}>
        <option value="date">Sort by date</option>
        <option value="name">Sort by name</option>
        <option value="category">Sort by category</option>
      </select>
      <input value={filters.category || ""} onChange={(e) => update("category", e.target.value)} placeholder="Category" />
      <select value={filters.visibility || ""} onChange={(e) => update("visibility", e.target.value)}>
        <option value="">All visibility</option>
        <option value="public">Public</option>
        <option value="private">Private</option>
      </select>
    </div>
  );
}
