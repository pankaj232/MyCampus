const SearchFilter = ({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  categories,
  sortOptions,
  placeholder = 'Search...',
}) => (
  <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
    <div className="flex-1">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={placeholder}
        className="input-field"
      />
    </div>
    <select
      value={category}
      onChange={(e) => onCategoryChange(e.target.value)}
      className="input-field sm:w-44"
    >
      <option value="">All Categories</option>
      {categories.map((cat) => (
        <option key={cat} value={cat}>{cat}</option>
      ))}
    </select>
    <select
      value={sort}
      onChange={(e) => onSortChange(e.target.value)}
      className="input-field sm:w-44"
    >
      {sortOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

export default SearchFilter;
