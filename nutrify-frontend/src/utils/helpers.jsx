export const CATEGORIES = ["Fruits", "Vegetables", "Grains", "Indian Dishes", "Protein", "Dairy", "Nuts"];
export const FOOD_TYPES = ["Vegetarian", "Non-Vegetarian"];

// Today as YYYY-MM-DD (the format of <input type="date">)
export function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// The backend searches dates as D/M/YYYY with no leading zeros.
export function toBackendDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${day}/${month}/${year}`;
}

// Quantity is measured in the food's serving unit (for example grams).
export function nutrientFor(food, quantity, key) {
  if (!food?.servingSize) return 0;
  return (food[key] * quantity) / food.servingSize;
}

export const round = (value) => Math.round(value * 10) / 10;
