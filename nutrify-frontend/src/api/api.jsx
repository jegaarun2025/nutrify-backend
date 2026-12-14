// All backend calls live in this one file.

async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  // Some backend errors never send a reply, so stop waiting after 10 seconds.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  let response;
  let text;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    text = await response.text();
  } catch {
    throw new Error("The server did not respond. Check the backend terminal.");
  } finally {
    clearTimeout(timer);
  }

  // The backend replies with JSON, plain text, or nothing at all.
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message = data?.message || (typeof data === "string" && !data.startsWith("<") ? data : "");
    if (message === "Invalid Token" || message === "Unauthorized User") {
      window.dispatchEvent(new Event("auth-expired"));
    }
    const error = new Error(message || `Request failed (${response.status}). Check the backend terminal.`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// Stops characters like ( or * from breaking the backend's $regex search.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Users
export const registerUser = (user) => request("/api/users/register", { method: "POST", body: user });
export const loginUser = (credentials) => request("/api/users/login", { method: "POST", body: credentials });
// Needs the optional backend route (see GUIDE.md)
export const getUsers = () => request("/api/users");

// Foods
export const getFoods = () => request("/api/foods/food");
export const searchFoods = (name) => request(`/api/foods/food/${encodeURIComponent(escapeRegex(name))}`);
export const addNewFood = (food) => request("/api/foods/addnewfood", { method: "POST", body: food });

// Tracking
export const addFoodTrack = (entry) => request("/api/track/addfoodtrack", { method: "POST", body: entry });
export const getTrackRecord = (userId) => request(`/api/track/trackfood/${userId}`);
// The backend uses POST here even though it only reads data.
// "T12:00:00" keeps the date from shifting because of time zones.
export const getTrackByDate = (userId, isoDate) =>
  request(`/api/track/addtrackbydate/${userId}/${encodeURIComponent(`${isoDate}T12:00:00`)}`, {
    method: "POST",
  });
