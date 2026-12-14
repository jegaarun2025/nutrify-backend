import { nutrientFor, round } from "../utils/helpers.jsx";

export default function NutritionSummary({ entries }) {
  const total = (key) =>
    entries.reduce((sum, entry) => sum + nutrientFor(entry.foodId, entry.quantity, key), 0);

  const protein = total("protein");
  const carbs = total("carbs");
  const fats = total("fats");
  const grams = protein + carbs + fats || 1;

  return (
    <section className="summary">
      <p className="summary-calories">
        <strong>{Math.round(total("calories"))}</strong> kcal
      </p>
      <div className="plate-bar" aria-hidden="true">
        <span className="protein" style={{ width: `${(protein / grams) * 100}%` }} />
        <span className="carbs" style={{ width: `${(carbs / grams) * 100}%` }} />
        <span className="fats" style={{ width: `${(fats / grams) * 100}%` }} />
      </div>
      <ul className="macros">
        <li className="protein">Protein {round(protein)} g</li>
        <li className="carbs">Carbs {round(carbs)} g</li>
        <li className="fats">Fats {round(fats)} g</li>
        <li>Fiber {round(total("fiber"))} g</li>
        <li>Sugar {round(total("sugar"))} g</li>
      </ul>
    </section>
  );
}
