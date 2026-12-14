import { useState } from "react";

export default function SearchBar({ onSearch }) {
  const [term, setTerm] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(term.trim());
  };

  return (
    <form className="search" onSubmit={handleSubmit}>
      <input
        aria-label="Food name"
        placeholder="Search by name, e.g. banana"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <button className="btn">Search</button>
    </form>
  );
}
