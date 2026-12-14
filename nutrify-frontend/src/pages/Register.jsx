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
