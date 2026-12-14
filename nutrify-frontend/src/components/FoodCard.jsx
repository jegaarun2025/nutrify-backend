import { useState } from "react";
import AddToTrackForm from "./AddToTrackForm.jsx";

const DETAILS = [
  ["fiber", "Fiber", "g"],
  ["sugar", "Sugar", "g"],
  ["saturatedFat", "Saturated fat", "g"],
  ["cholesterol", "Cholesterol", "mg"],
  ["sodium", "Sodium", "mg"],
  ["potassium", "Potassium", "mg"],
  ["vitaminC", "Vitamin C", "mg"],
  ["calcium", "Calcium", "mg"],
  ["iron", "Iron", "mg"],
];

export default function FoodCard({ food }) {
  const [adding, setAdding] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="card food-card">
      {imageFailed ? (
        <div className="food-image placeholder">{food.name}</div>
      ) : (
        <img className="food-image" src={food.image} alt={food.name} onError={() => setImageFailed(true)} />
      )}
      <div className="food-body">
        <h3>{food.name}</h3>
        <p className="hint">{food.category}, {food.foodType}</p>
        <p className="calories">
          <strong>{food.calories}</strong> kcal per {food.servingSize} {food.servingUnit}
        </p>
        <ul className="macros">
          <li className="protein">Protein {food.protein} g</li>
          <li className="carbs">Carbs {food.carbs} g</li>
          <li className="fats">Fats {food.fats} g</li>
        </ul>
        <details>
          <summary>All nutrients</summary>
          <dl>
            {DETAILS.map(([key, label, unit]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{food[key]} {unit}</dd>
              </div>
            ))}
          </dl>
        </details>
        <button className="btn btn-ghost" onClick={() => setAdding(!adding)}>
          {adding ? "Close" : "Track this food"}
        </button>
        {adding && <AddToTrackForm food={food} />}
      </div>
    </article>
  );
}
