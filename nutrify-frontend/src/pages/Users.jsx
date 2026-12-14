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
