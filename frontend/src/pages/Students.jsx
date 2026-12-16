import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import StudentCard from "../components/students/StudentCard";
import StudentForm from "../components/students/StudentForm";
import { useDebounce } from "../hooks/useDebounce";
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from "../api/students";
import { useAuth } from "../hooks/useAuth";

export default function Students() {
  const {isAdmin} = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search);
  useEffect(() => {
    let ignore = false;
    getStudents(debouncedSearch.trim())
      .then((data) => {
        if (ignore) return;
        setStudents(data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);
  function openForm(student = {}) {
    setNotice("");
    setEditing(student);
  }
  async function handleCreate(data) {
    const created = await createStudent(data);
    setStudents([...students, created]);
    setEditing(null);
    setNotice("Student added");
  }
  async function handleUpdate(data) {
    const updated = await updateStudent(editing.id, data);
    setStudents(students.map((s) => (s.id === updated.id ? updated : s)));
    setEditing(null);
    setNotice("Student updated");
  }
  async function handleDelete(student) {
    setNotice("");
    try {
      await deleteStudent(student.id);
      setStudents(students.filter((s) => s.id !== student.id));
      setNotice("Student deleted");
    } catch (err) {
      setError(err.message);
    }
  }
  const isEditingExisting = editing && editing.id;
  return (
    <Container className="py-8 sm:py-12">
      <div
        className="flex flex-col gap-4 sm:flex-row sm:items-end
sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Students
          </h1>
          <p className="mt-1 text-slate-600">{students.length} shown</p>
        </div>

        {isAdmin && (
        <Button className="w-full sm:w-auto" onClick={() => openForm()}>
          Add student
        </Button>
        )}

      </div>
      <div className="mt-6 flex flex-col gap-4">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
        {isAdmin && editing && (
          <StudentForm
            key={editing.id ?? "new"}
            initial={isEditingExisting ? editing : null}
            title={isEditingExisting ? "Edit student" : "Add a student"}
            submitLabel={isEditingExisting ? "Save changes" : "Add student"}
            onSubmit={isEditingExisting ? handleUpdate : handleCreate}
            onCancel={() => setEditing(null)}
          />
        )}
        <Input
          id="search"
          type="search"
          label="Search by name"
          placeholder="Type a name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="mt-6">
        {loading && <p className="text-slate-600">Loading students...</p>}
        {!loading && students.length === 0 && (
          <p className="text-slate-600">No students found.</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              canManage={isAdmin}
              onEdit={openForm}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </Container>
  );
}
