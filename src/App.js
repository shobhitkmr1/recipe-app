import React, { useEffect, useState } from 'react';
import Recipe from './Recipe';
import './App.css';

const APP_ID = "e67ae94d";
const APP_KEY = "a51323e563d97be454099eb933987445";

function App() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("chicken");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();

    const fetchRecipes = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `https://api.edamam.com/api/recipes/v2?type=public&beta=true&q=${encodeURIComponent(query)}&app_id=${APP_ID}&app_key=${APP_KEY}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }
        const data = await response.json();
        if (!ignore) {
          setRecipes(Array.isArray(data?.hits) ? data.hits : []);
        }
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }
        if (!ignore) {
          setRecipes([]);
          setError("Unable to load recipes right now. Please try another search.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchRecipes();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [query]);

  const updateSearch = (e) => {
    setSearch(e.target.value);
  };

  const getSearch = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) {
      return;
    }
    setQuery(trimmed);
    setSearch("");
  };

  return (
    <div className="App">
      <form onSubmit={getSearch} className="search-form">
        <input
          onChange={updateSearch}
          className="search-bar"
          type="text"
          value={search}
          placeholder="Search recipes..."
          aria-label="Search recipes"
        />
        <button className="search-button" type="submit">
          Search
        </button>
      </form>
      {error && <p className="status-message" role="alert">{error}</p>}
      {loading && <p className="status-message">Loading recipes...</p>}
      {!loading && !error && recipes.length === 0 && (
        <p className="status-message">No recipes found for &ldquo;{query}&rdquo;.</p>
      )}
      <div className="recipes">
        {recipes.map((item) => (
          <Recipe
            key={item.recipe.uri || item.recipe.label}
            title={item.recipe.label}
            calories={item.recipe.calories}
            image={item.recipe.image}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
