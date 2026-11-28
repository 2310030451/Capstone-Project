
import { useEffect, useState } from "react";

const API = "http://localhost:8001/api/students";

const emptyForm = {
  name: "",
  email: "",
  course: "",
  age: ""
};

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadStudents() {
    try {
      setError("");
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load students.");
      }

      setStudents(await response.json());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...form,
        age: Number(form.age)
      };

      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : "Unable to save student. Check the entered details."
        );
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadStudents();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function editStudent(student) {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      age: String(student.age)
    });

    setEditingId(student.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteStudent(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete student.");
      }

      await loadStudents();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredStudents = students.filter((student) =>
    [student.name, student.email, student.course]
      .some((value) =>
        value.toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <main className="container">
      <header className="header">
        <h1>Student Management System</h1>
        <p>Manage all your student records in one place.</p>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="panel">
        <h2>{editingId ? "Update Student" : "Add New Student"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Student name"
            value={form.name}
            onChange={handleChange}
            minLength="2"
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="course"
            placeholder="Course"
            value={form.course}
            onChange={handleChange}
            required
          />

          <input
            name="age"
            type="number"
            placeholder="Age"
            min="1"
            max="119"
            value={form.age}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : editingId
                ? "Update Student"
                : "Add Student"}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setForm(emptyForm);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="panel">
        <div className="list-heading">
          <h2>Student Records</h2>
          <span>{students.length} Students</span>
        </div>

        <input
          type="search"
          placeholder="Search by name, email or course..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {filteredStudents.length === 0 ? (
          <p className="empty">
            {students.length === 0
              ? "No student records available. Add your first student!"
              : "No matching students found."}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>Age</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.course}</td>
                    <td>{student.age}</td>
                    <td className="actions">
                      <button onClick={() => editStudent(student)}>
                        Edit
                      </button>

                      <button
                        className="danger"
                        onClick={() => deleteStudent(student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
