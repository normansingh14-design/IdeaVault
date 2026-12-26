import { useEffect, useState } from "react";
import { createUser, deleteUser, getUsers, updateUser } from "../api/users";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

const field = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3";
const empty = { name: "", email: "", password: "" };

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  useEffect(() => {
    getUsers().then(setUsers).catch((loadError) => setError(loadError.message));
  }, []);

  async function run(action) {
    setError("");
    try {
      await action();
      setUsers(await getUsers());
      return true;
    } catch (actionError) {
      setError(actionError.message);
      return false;
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (await run(() => createUser(form))) setForm(empty);
  }

  function rename(user) {
    const name = window.prompt("New name", user.name);
    if (name) run(() => updateUser(user.id, { name }));
  }

  function remove(user) {
    if (window.confirm(`Delete ${user.name}?`)) run(() => deleteUser(user.id));
  }

  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-bold">Manage users</h1>
      <Alert>{error}</Alert>

      <form className="mb-8 grid gap-3 md:grid-cols-4" onSubmit={submit}>
        {["name", "email", "password"].map((key) => (
          <input
            aria-label={key}
            className={field}
            key={key}
            onChange={(event) => setForm({ ...form, [key]: event.target.value })}
            placeholder={key[0].toUpperCase() + key.slice(1)}
            required
            type={key === "name" ? "text" : key}
            value={form[key]}
          />
        ))}
        <Button type="submit">Add user</Button>
      </form>

      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {users.map((user) => (
          <li className="flex flex-wrap items-center gap-3 p-4" key={user.id}>
            <Avatar user={user} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{user.name}</p>
              <p className="break-all text-sm text-slate-600">{user.email}</p>
            </div>
            {user.id === me.id ? (
              <span className="text-sm text-slate-500">You</span>
            ) : (
              <>
                <select
                  aria-label={`Role of ${user.name}`}
                  className="min-h-11 rounded-lg border border-slate-300 px-3"
                  onChange={(event) => run(() => updateUser(user.id, { role: event.target.value }))}
                  value={user.role}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
                <Button onClick={() => rename(user)} variant="outline">Rename</Button>
                <Button onClick={() => remove(user)} variant="danger">Delete</Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Container>
  );
}