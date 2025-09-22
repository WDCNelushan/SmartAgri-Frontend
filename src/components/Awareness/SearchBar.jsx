import { useState } from 'react';

export default function SearchBar({ onSearch, searchTerm }){

  const [term, setTerm] = useState(searchTerm || '');
  
  function handleSubmit(e){
    e.preventDefault();
    onSearch(searchTerm);
    onSearch(term);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setTerm(value);
    if (value === '') {
      onSearch(''); // trigger fetchData when input is cleared
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="relative mb-8">
      <input
        type="text"
        value={term}
        onChange={handleChange}
        className="w-full py-3 px-5 border border-gray-300 rounded-full text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        placeholder="Search for tutorials, videos, articles..."
      />
      <button
        type="submit"
        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-primary text-lg"
      >
        <i className="fas fa-search"></i>
      </button>
    </form>
  );
};

