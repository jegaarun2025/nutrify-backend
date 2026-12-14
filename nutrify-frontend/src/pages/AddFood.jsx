import { useState } from "react";
import { addNewFood } from "../api/api.jsx";
import Field from "../components/Field.jsx";
import Message from "../components/Message.jsx";
import { CATEGORIES, FOOD_TYPES } from "../utils/helpers.jsx";

const NUMBERS = [
  ["calories", "Calories (kcal)"],
  ["protein", "Protein (g)"],
  ["carbs", "Carbs (g)"],
  ["fats", "Fats (g)"],
  ["fiber", "Fiber (g)"],
  ["sugar", "Sugar (g)"],
  ["saturatedFat", "Saturated fat (g)"],
  ["cholesterol", "Cholesterol (mg)"],
  ["sodium", "Sodium (mg)"],
  ["potassium", "Potassium (mg)"],
  ["vitaminC", "Vitamin C (mg)"],
  ["calcium", "Calcium (mg)"],
  ["iron", "Iron (mg)"],
];

const EMPTY = {
  name: "",
  category: CATEGORIES[0],
  foodType: FOOD_TYPES[0],
  image: "",
  servingSize: "100",
  servingUnit: "g",
  ...Object.fromEntries(NUMBERS.map(([key]) => [key, ""])),
};

export default function AddFood() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const bind = (name) => ({ name, value: form[name], onChange: handleChange });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus({ type: "", text: "" });
    const food = { ...form };
    ["servingSize", ...NUMBERS.map(([key]) => key)].forEach((key) => {
      food[key] = Number(food[key]);
    });
    try {
      const data = await addNewFood(food);
      setStatus({ type: "success", text: data.message });
      setForm(EMPTY);
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card wide-form" onSubmit={handleSubmit}>
      <h1>Add a food</h1>
      <div className="form-grid">
        <Field label="Name" minLength={2} {...bind("name")} />
        <Field label="Image URL" type="url" {...bind("image")} />
        <label className="field">
          <span>Category</span>
          <select {...bind("category")}>
            {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Food type</span>
          <select {...bind("foodType")}>
            {FOOD_TYPES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <Field label="Serving size" type="number" min="0.1" step="any" {...bind("servingSize")} />
        <Field label="Serving unit" {...bind("servingUnit")} />
        {NUMBERS.map(([key, label]) => (
          <Field key={key} label={label} type="number" min="0" step="any" {...bind(key)} />
        ))}
      </div>
      <Message type={status.type}>{status.text}</Message>
      <button className="btn" disabled={saving}>{saving ? "Saving..." : "Add food"}</button>
    </form>
  );
}
