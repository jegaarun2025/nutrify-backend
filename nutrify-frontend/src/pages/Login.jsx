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
