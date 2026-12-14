import { useEffect, useState } from "react";
import { getFoods, searchFoods } from "../api/api.jsx";
import FoodCard from "../components/FoodCard.jsx";
import Message from "../components/Message.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { CATEGORIES, FOOD_TYPES } from "../utils/helpers.jsx";

export default function Foods() {
  const [foods, setFoods] = useState([]);
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("");
  const [foodType, setFoodType] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false; // ignore replies from an older search
    setLoading(true);
    setError("");
    (term ? searchFoods(term) : getFoods())
      .then((data) => !ignore && setFoods(data || []))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [term]);

  const visible = foods.filter(
    (food) =>
      (!category || food.category === category) && (!foodType || food.foodType === foodType)
  );

  return (
    <>
      <h1>Foods</h1>
      <div className="toolbar">
        <SearchBar onSearch={setTerm} />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Food type" value={foodType} onChange={(e) => setFoodType(e.target.value)}>
          <option value="">All food types</option>
          {FOOD_TYPES.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <Message>{error}</Message>
      {loading ? (
        <p>Loading foods...</p>
      ) : (
        !error && visible.length === 0 && (
          <p>No foods found. Try another search, or ask an admin to add the food.</p>
        )
      )}
      <div className="grid">
        {!loading && visible.map((food) => <FoodCard key={food._id} food={food} />)}
      </div>
    </>
  );
}
