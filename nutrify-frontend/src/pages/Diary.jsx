import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFoods, getTrackByDate, getTrackRecord } from "../api/api.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import Message from "../components/Message.jsx";
import NutritionSummary from "../components/NutritionSummary.jsx";
import { nutrientFor, round, todayISO } from "../utils/helpers.jsx";

export default function Diary() {
  const { user } = useAuth();
  const [date, setDate] = useState(todayISO());
  const [entries, setEntries] = useState([]);
  const [first, setFirst] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // POST /api/track/addtrackbydate/:id/:date
  useEffect(() => {
    if (!date) return;
    let ignore = false;
    setLoading(true);
    setError("");
    setEntries([]);
    getTrackByDate(user._id, date)
      .then((data) => !ignore && setEntries(data || []))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [date, user._id]);

  // GET /api/track/trackfood/:id returns one record, without food details
  useEffect(() => {
    Promise.all([getTrackRecord(user._id), getFoods()])
      .then(([record, foods]) => {
        if (!record) return;
        const food = foods.find((item) => item._id === record.foodId);
        setFirst({ ...record, food });
      })
      .catch(() => {}); // this extra section is optional
  }, [user._id]);

  return (
    <>
      <div className="diary-head">
        <h1>My diary</h1>
        <label className="field">
          <span>Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <Message>{error}</Message>
      <NutritionSummary entries={entries} />
      {loading ? (
        <p>Loading entries...</p>
      ) : entries.length === 0 ? (
        !error && <p>Nothing tracked on this date. <Link to="/foods">Add a food</Link></p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Food</th><th>Amount</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fats</th></tr>
            </thead>
            <tbody>
              {entries.map(({ _id, foodId: food, quantity }) => (
                <tr key={_id}>
                  <td>{food?.name || "Deleted food"}</td>
                  <td>{quantity} {food?.servingUnit}</td>
                  <td>{round(nutrientFor(food, quantity, "calories"))}</td>
                  <td>{round(nutrientFor(food, quantity, "protein"))} g</td>
                  <td>{round(nutrientFor(food, quantity, "carbs"))} g</td>
                  <td>{round(nutrientFor(food, quantity, "fats"))} g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {first && (
        <p className="hint first-record">
          First record on your account: {first.food?.name || "a food"}, {first.quantity}{" "}
          {first.food?.servingUnit} on {first.date}
        </p>
      )}
    </>
  );
}
