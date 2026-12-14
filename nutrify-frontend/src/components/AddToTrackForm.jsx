import { useState } from "react";
import { addFoodTrack } from "../api/api.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { nutrientFor, round, toBackendDate, todayISO } from "../utils/helpers.jsx";
import Message from "./Message.jsx";

export default function AddToTrackForm({ food }) {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(food.servingSize);
  const [date, setDate] = useState(todayISO());
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus({ type: "", text: "" });
    try {
      await addFoodTrack({
        userId: user._id,
        foodId: food._id,
        quantity: Number(quantity),
        date: toBackendDate(date),
      });
      setStatus({ type: "success", text: "Added to your diary" });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="track-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Amount ({food.servingUnit})</span>
        <input type="number" min="0.1" step="any" required value={quantity}
          onChange={(e) => setQuantity(e.target.value)} />
      </label>
      <label className="field">
        <span>Date</span>
        <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <p className="hint">{round(nutrientFor(food, Number(quantity), "calories"))} kcal</p>
      <button className="btn" disabled={saving}>{saving ? "Adding..." : "Add to diary"}</button>
      <Message type={status.type}>{status.text}</Message>
    </form>
  );
}
