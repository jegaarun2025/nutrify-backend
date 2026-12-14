# Nutrify frontend guide

## What the backend offers

| Method | Route | Who | Where in the frontend |
|---|---|---|---|
| POST | `/api/users/register` | anyone | Register page |
| POST | `/api/users/login` | anyone | Login page |
| GET | `/api/foods/food` | logged in | Foods page |
| GET | `/api/foods/food/:name` | logged in | Search bar |
| POST | `/api/foods/addnewfood` | admin | Add food page |
| POST | `/api/track/addfoodtrack` | logged in | Track this food |
| GET | `/api/track/trackfood/:id` | logged in | Bottom of My diary |
| POST | `/api/track/addtrackbydate/:id/:date` | logged in | My diary (reads entries for a date) |
| GET | `/api/users` | admin | Users page (needs the optional backend step) |

There are no update or delete routes, so the frontend has no edit or delete buttons.

**Assumption:** `quantity` is the amount in the food's serving unit. 150 of a food with a 100 g serving counts as 1.5 servings. If you meant "number of servings", change `nutrientFor` in `src/utils/helpers.jsx`.

**Note:** `index.js` in your backend is an older single-file version. `npm start` runs `server.js`, so the frontend follows `server.js`.

**Before putting this online:** anyone can currently register as admin, and a logged-in user can read or add diary entries for another user ID. Both need fixing in the backend.

## Run it

You need Node.js 20.19 or newer (`node -v`) and MongoDB running on your computer (your `.env` points to a local database).

**1. Start MongoDB.** On Windows, open Services and check that "MongoDB Server" is Running. MongoDB Compass is a handy way to confirm you can connect.

**2. Start the backend** (terminal 1):

```bash
cd "path/to/nutrify - Copy"
npm install
npm start
```

Wait for `Server is Running on port 3000` and `Connected to Database`.

**3. Start the frontend** (terminal 2, leave terminal 1 open):

```bash
cd path/to/nutrify-frontend
npm install
npm run dev
```

**4. Open** http://localhost:5173

No `.env` or CORS change is needed: `vite.config.js` forwards `/api` to port 3000.

## Test every feature

1. **Register** with role **Admin** (age 16+, password 8+ characters).
2. **Log in** with that email and password.
3. **Add food** with this sample. Name `Banana`, category `Fruits`, type `Vegetarian`, any direct image link, serving `100` `g`, calories `89`, protein `1.1`, carbs `22.8`, fats `0.3`, fiber `2.6`, sugar `12.2`, saturated fat `0.1`, cholesterol `0`, sodium `1`, potassium `358`, vitamin C `8.7`, calcium `5`, iron `0.3`.
4. **Foods**: search `ban`, press **Track this food**, enter `150`, press **Add to diary**.
5. **My diary**: today should show about 134 kcal.
6. **Users**: works after the optional backend step below.
7. **Log out**, register a normal **User**, and check that Add food and Users are hidden.

## Problems and fixes

| What you see | What to do |
|---|---|
| "please try after 5 minutes" | Login and register share a limit of 5 tries per 5 minutes. Wait, or type `rs` in the backend terminal to reset it. |
| Backend says `app crashed` after registering | The email was already used. Type `rs`, or apply the optional backend step. |
| "The server did not respond" or "Request failed (500)" | Check that the backend is running and MongoDB is connected. |
| `vite` is not recognized | Run `npm install` inside `nutrify-frontend`. |
| Port 3000 differs in your `.env` | Change the proxy address in `vite.config.js`. |

## Optional backend step (recommended)

Back up these files first, make the changes inside your backend folder, then restart with `npm start`.

### A. `controllers/usercontrollers.js` (replace the whole file)

This stops the server crashing on a duplicate email, and adds the users list.

```js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../schema/userschema');

const register = async (req, res) => {
    try {
        const hpass = await bcrypt.hash(req.body.password, 10);
        await userModel.create({ ...req.body, password: hpass });
        res.status(201).send({ "message": "User Created Succesfully" });
    }
    catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(409).send({ "message": "Email already registered" });
        }
        res.status(400).send({ "message": "Registration failed. Check your details." });
    }
}

const login = async (req, res) => {
    let userCred = req.body;
    try {
        let data = await userModel.findOne({ email: userCred.email });
        if (!data) {
            return res.send({ "message": "User Not Found" });
        }
        const match = await bcrypt.compare(userCred.password, data.password);
        if (!match) {
            return res.send({ "message": "incorrect password" });
        }
        const token = jwt.sign({ _id: data._id, role: data.role, email: data.email }, process.env.secret_Key);
        res.send({ "message": "User Login Sucess", "token": token });
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Server failed to load" });
    }
}

const getusers = async (req, res) => {
    try {
        let data = await userModel.find().select("-password");
        res.status(200).send(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ "message": "Server failed to load" });
    }
}

module.exports = { login, register, getusers };
```

### B. `routes/userroutes.js` (replace the whole file)

```js
const express = require('express');
const router = express.Router();

const { login, register, getusers } = require('../controllers/usercontrollers');
const { middlewares, adminmiddleware } = require('../middlewares/authmiddleware');
const rateLimit = require('../middlewares/ratelimiter');

router.post("/login", rateLimit, login);
router.post("/register", rateLimit, register);
router.get("/", middlewares, adminmiddleware, getusers);

module.exports = router;
```

### C. `controllers/trackcontrollers.js` (change one line)

This stops password hashes being sent with diary entries. In `addtrackbydate`, change `.populate('userId')` to:

```js
.populate('userId', '-password')
```

## Build it from scratch (skip this if you use the zip)

### Create the folders

```bash
mkdir nutrify-frontend
cd nutrify-frontend
mkdir src
mkdir src/api src/context src/utils src/components src/pages
```

On Windows Command Prompt, use backslashes for the last line: `mkdir src\api src\context src\utils src\components src\pages`

### Create each file and paste its code

#### 1. `package.json`

```json
{
  "name": "nutrify-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "react-router-dom": "^7.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.5.0",
    "vite": "^6.3.5"
  }
}
```

#### 2. `vite.config.js`

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Every request starting with /api is forwarded to your Express server.
// If you change "port" in the backend .env, change it here too.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
```

#### 3. `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Nutrify</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### 4. `.gitignore`

```
node_modules
dist
```

#### 5. `src/main.jsx`

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

#### 6. `src/App.jsx`

```jsx
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Foods from "./pages/Foods.jsx";
import Diary from "./pages/Diary.jsx";
import AddFood from "./pages/AddFood.jsx";
import Users from "./pages/Users.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<Navigate to="/foods" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/foods" element={<ProtectedRoute><Foods /></ProtectedRoute>} />
          <Route path="/diary" element={<ProtectedRoute><Diary /></ProtectedRoute>} />
          <Route path="/add-food" element={<ProtectedRoute adminOnly><AddFood /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute adminOnly><Users /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
```

#### 7. `src/index.css`

```css
@import url("https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap");

:root {
  --bg: #f3f7f4;
  --surface: #ffffff;
  --ink: #14261c;
  --muted: #55685d;
  --line: #d5e0d9;
  --leaf: #1d6b45;
  --protein: #8a3b62;
  --carbs: #c98a00;
  --fats: #2f6f9f;
  --danger: #a82a2a;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Figtree", system-ui, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.5; }
a { color: var(--leaf); }
h1 { font-size: 2rem; font-weight: 800; margin-bottom: 1rem; }
h3 { font-size: 1.15rem; }
:focus-visible { outline: 3px solid var(--carbs); outline-offset: 2px; }

/* Layout */
.page { max-width: 1100px; margin: 0 auto; padding: 2rem 1rem 4rem; }
.navbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; padding: 0.9rem 1.5rem; background: var(--leaf); color: #fff; }
.brand { font-size: 1.4rem; font-weight: 800; }
.navbar nav { display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem; }
.navbar a { color: #fff; text-decoration: none; padding-bottom: 2px; border-bottom: 2px solid transparent; }
.navbar a.active { border-bottom-color: #fff; }
.navbar .btn-ghost { color: #fff; border-color: #fff; }

/* Controls */
input, select { width: 100%; font: inherit; color: inherit; background: var(--surface); border: 1px solid var(--line); border-radius: 6px; padding: 0.55rem 0.7rem; }
.field { display: flex; flex-direction: column; gap: 0.25rem; font-weight: 600; font-size: 0.9rem; }
.btn { font: inherit; font-weight: 600; cursor: pointer; background: var(--leaf); color: #fff; border: 1px solid var(--leaf); border-radius: 6px; padding: 0.55rem 1.1rem; }
.btn:disabled { opacity: 0.6; cursor: wait; }
.btn-ghost { background: transparent; color: var(--leaf); }
.message { padding: 0.6rem 0.8rem; border-radius: 6px; margin: 0.5rem 0; }
.message-error { background: #fbeaea; color: var(--danger); }
.message-success { background: #e3f3e9; color: var(--leaf); }
.hint { color: var(--muted); font-size: 0.9rem; }

/* Forms */
.card { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; }
.auth-form { max-width: 460px; margin: 1rem auto; padding: 1.75rem; display: flex; flex-direction: column; gap: 0.9rem; }
.row { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 0.75rem; }
.wide-form { padding: 1.75rem; }
.form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }

/* Foods */
.toolbar { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.5rem; }
.toolbar select { width: auto; }
.search { display: flex; flex: 1; min-width: 260px; gap: 0.5rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 1.25rem; align-items: start; }
.food-card { overflow: hidden; }
.food-image { width: 100%; height: 170px; object-fit: cover; display: block; }
.placeholder { display: grid; place-items: center; background: var(--line); font-weight: 600; }
.food-body { padding: 1rem; display: flex; flex-direction: column; gap: 0.6rem; }
.calories strong { font-size: 1.6rem; }
.macros { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; list-style: none; font-size: 0.9rem; }
.macros li { border-left: 4px solid var(--line); padding-left: 0.4rem; }
.macros .protein { border-color: var(--protein); }
.macros .carbs { border-color: var(--carbs); }
.macros .fats { border-color: var(--fats); }
summary { cursor: pointer; }
dl div { display: flex; justify-content: space-between; border-bottom: 1px solid var(--line); padding: 0.2rem 0; font-size: 0.9rem; }
.track-form { display: flex; flex-direction: column; gap: 0.6rem; border-top: 1px solid var(--line); padding-top: 0.75rem; }

/* Diary */
.diary-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 1rem; margin-bottom: 1rem; }
.diary-head h1 { margin: 0; }
.summary { margin: 1rem 0 2rem; }
.summary-calories strong { font-size: 4rem; font-weight: 800; line-height: 1; }
.plate-bar { display: flex; height: 22px; background: var(--line); border-radius: 11px; overflow: hidden; margin: 0.75rem 0; }
.plate-bar .protein { background: var(--protein); }
.plate-bar .carbs { background: var(--carbs); }
.plate-bar .fats { background: var(--fats); }
.table-wrap { overflow-x: auto; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.7rem 1rem; border-bottom: 1px solid var(--line); white-space: nowrap; }
.first-record { margin-top: 1.5rem; }
```

#### 8. `src/api/api.jsx`

```jsx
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
```

#### 9. `src/context/AuthContext.jsx`

```jsx
import { createContext, useContext, useEffect, useState } from "react";
import { loginUser } from "../api/api.jsx";

const AuthContext = createContext(null);

// The backend token holds _id, role and email.
function readToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const user = token ? readToken(token) : null;

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    // Wrong email/password still returns status 200, so look for the token.
    if (!data?.token) throw new Error(data?.message || "Login failed");
    localStorage.setItem("token", data.token);
    setToken(data.token);
  };

  useEffect(() => {
    window.addEventListener("auth-expired", logout);
    return () => window.removeEventListener("auth-expired", logout);
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
```

#### 10. `src/utils/helpers.jsx`

```jsx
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
```

#### 11. `src/components/Navbar.jsx`

```jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <span className="brand">Nutrify</span>
      <nav>
        {user ? (
          <>
            <NavLink to="/foods">Foods</NavLink>
            <NavLink to="/diary">My diary</NavLink>
            {user.role === "admin" && (
              <>
                <NavLink to="/add-food">Add food</NavLink>
                <NavLink to="/users">Users</NavLink>
              </>
            )}
            <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
```

#### 12. `src/components/ProtectedRoute.jsx`

```jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/foods" replace />;
  return children;
}
```

#### 13. `src/components/Message.jsx`

```jsx
export default function Message({ type = "error", children }) {
  if (!children) return null;
  return (
    <p className={`message message-${type}`} role="status">
      {children}
    </p>
  );
}
```

#### 14. `src/components/Field.jsx`

```jsx
// A label with its input. Extra props go straight to the <input>.
export default function Field({ label, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input required {...inputProps} />
    </label>
  );
}
```

#### 15. `src/components/SearchBar.jsx`

```jsx
import { useState } from "react";

export default function SearchBar({ onSearch }) {
  const [term, setTerm] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(term.trim());
  };

  return (
    <form className="search" onSubmit={handleSubmit}>
      <input
        aria-label="Food name"
        placeholder="Search by name, e.g. banana"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <button className="btn">Search</button>
    </form>
  );
}
```

#### 16. `src/components/AddToTrackForm.jsx`

```jsx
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
```

#### 17. `src/components/FoodCard.jsx`

```jsx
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
```

#### 18. `src/components/NutritionSummary.jsx`

```jsx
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
```

#### 19. `src/pages/Login.jsx`

```jsx
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Field from "../components/Field.jsx";
import Message from "../components/Message.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/foods" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form className="card auth-form" onSubmit={handleSubmit}>
      <h1>Log in</h1>
      <Message type="success">{location.state?.message}</Message>
      <Field label="Email" type="email" name="email" value={form.email} onChange={handleChange} />
      <Field label="Password" type="password" name="password" value={form.password} onChange={handleChange} />
      <Message>{error}</Message>
      <button className="btn" disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
```

#### 20. `src/pages/Register.jsx`

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/api.jsx";
import Field from "../components/Field.jsx";
import Message from "../components/Message.jsx";

const EMPTY = { name: "", email: "", password: "", age: "", height: "", weight: "", role: "user" };

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const bind = (name) => ({ name, value: form[name], onChange: handleChange });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerUser({
        ...form,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
      });
      navigate("/login", { state: { email: form.email, message: "Account created. Log in below." } });
    } catch (err) {
      setError(
        err.status === 429 || err.status < 500
          ? err.message
          : `${err.message} This email may already be registered.`
      );
      setLoading(false);
    }
  };

  return (
    <form className="card auth-form" onSubmit={handleSubmit}>
      <h1>Create your account</h1>
      <Field label="Name" minLength={2} {...bind("name")} />
      <Field label="Email" type="email" {...bind("email")} />
      <Field label="Password (at least 8 characters)" type="password" minLength={8} {...bind("password")} />
      <div className="row">
        <Field label="Age" type="number" min="16" {...bind("age")} />
        <Field label="Height (cm)" type="number" min="1" step="any" {...bind("height")} />
        <Field label="Weight (kg)" type="number" min="1" step="any" {...bind("weight")} />
      </div>
      <label className="field">
        <span>Role</span>
        <select {...bind("role")}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <Message>{error}</Message>
      <button className="btn" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
```

#### 21. `src/pages/Foods.jsx`

```jsx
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
```

#### 22. `src/pages/Diary.jsx`

```jsx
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
```

#### 23. `src/pages/AddFood.jsx`

```jsx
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
```

#### 24. `src/pages/Users.jsx`

```jsx
import { useEffect, useState } from "react";
import { getUsers } from "../api/api.jsx";
import Message from "../components/Message.jsx";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getUsers()
      .then((data) => setUsers(data || []))
      .catch((err) =>
        setError(
          err.status === 404
            ? "Your backend has no users route yet. Follow the optional backend step in GUIDE.md."
            : err.message
        )
      );
  }, []);

  return (
    <>
      <h1>Users</h1>
      <Message>{error}</Message>
      {users.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Age</th><th>Height</th><th>Weight</th><th>Role</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.age}</td>
                  <td>{u.height}</td><td>{u.weight}</td><td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
```

#### 25. `src/pages/NotFound.jsx`

```jsx
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p><Link to="/foods">Go to foods</Link></p>
    </>
  );
}
```

Then follow **Run it** above.
