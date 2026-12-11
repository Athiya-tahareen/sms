import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from './api';

type User = {
  id: number;
  role: 'staff' | 'student';
  name: string;
  email?: string;
  registerNo?: string;
};

type Student = {
  id: number;
  name: string;
  registerNo: string;
  email: string | null;
  department: string;
  year: number;
  phone: string | null;
};

type Records = {
  attendance: {
    percentage: number;
    present: number;
    total: number;
  };
  marks: Array<{
    subject: string;
    examName: string;
    mark: number;
    maxMark: number;
  }>;
};

const blank = {
  name: '',
  registerNo: '',
  email: '',
  department: 'CSE',
  year: 1,
  phone: '',
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<number | null>(null);
  const [records, setRecords] = useState<Records | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [mark, setMark] = useState({
    studentId: '',
    subject: '',
    examName: 'Internal',
    mark: '',
    maxMark: '100',
  });
  const [att, setAtt] = useState({
    studentId: '',
    classDate: new Date().toISOString().slice(0, 10),
    subject: '',
    status: 'present',
  });

  const flash = (text: string) => {
    setMessage(text);
    setError('');
  };

  const fail = (reason: unknown) => {
    const text = reason instanceof Error ? reason.message : 'Something went wrong';
    setError(text);
    setMessage('');
  };

  async function load() {
    if (!user) return;

    if (user.role === 'staff') {
      setStudents(await api(`/students?q=${encodeURIComponent(query)}`));
    } else {
      const rows = await api('/students');
      setStudents(rows);
      setRecords(await api('/records/my'));
    }
  }

  useEffect(() => {
    load().catch(fail);
  }, [user]);

  async function doLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ login, password }),
      });
      localStorage.setItem('sms_token', data.token);
      setUser(data.user);
      flash(`Welcome, ${data.user.name}`);
    } catch (reason) {
      fail(reason);
    }
  }

  function logout() {
    localStorage.removeItem('sms_token');
    setUser(null);
    setStudents([]);
    setRecords(null);
    setPassword('');
  }

  async function saveStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      if (editing) {
        await api(`/students/${editing}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await api('/students', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }

      flash(editing ? 'Student updated' : 'Student added. Temporary password: Student@123');
      setForm(blank);
      setEditing(null);
      await load();
    } catch (reason) {
      fail(reason);
    }
  }

  function editStudent(student: Student) {
    setEditing(student.id);
    setForm({
      name: student.name,
      registerNo: student.registerNo,
      email: student.email || '',
      department: student.department,
      year: student.year,
      phone: student.phone || '',
    });
  }

  async function removeStudent(id: number) {
    if (!confirm('Delete this student and their records?')) return;

    try {
      await api(`/students/${id}`, { method: 'DELETE' });
      flash('Student deleted');
      await load();
    } catch (reason) {
      fail(reason);
    }
  }

  async function saveMark(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await api('/records/marks', {
        method: 'POST',
        body: JSON.stringify({
          ...mark,
          studentId: Number(mark.studentId),
          mark: Number(mark.mark),
          maxMark: Number(mark.maxMark),
        }),
      });
      flash('Marks saved');
      setMark({ ...mark, mark: '' });
    } catch (reason) {
      fail(reason);
    }
  }

  async function saveAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await api('/records/attendance', {
        method: 'POST',
        body: JSON.stringify({
          ...att,
          studentId: Number(att.studentId),
        }),
      });
      flash('Attendance saved');
    } catch (reason) {
      fail(reason);
    }
  }

  if (!user) {
    return (
      <main className="login-wrap">
        <section className="login-card">
          <div className="brand">SMS<span>.</span></div>
          <p className="eyebrow">CAMPUS PORTAL</p>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to your student or staff account.</p>

          <form onSubmit={doLogin}>
            <label>Email or register number</label>
            <input
              value={login}
              onChange={(event) => setLogin(event.target.value)}
              required
              placeholder="Enter email / register number"
            />
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              placeholder="Enter password"
            />
            <button className="primary full">Sign in</button>
          </form>

          {error && <p className="error">{error}</p>}
          <p className="hint">
            Staff: use your staff email. Students: use your register number.
          </p>
        </section>
      </main>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">SMS<span>.</span></div>
        <p className="eyebrow">MANAGEMENT PORTAL</p>
        <div className="side-user">
          <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
          <div>
            <b>{user.name}</b>
            <small>{user.role.toUpperCase()}</small>
          </div>
        </div>
        <button className="logout" onClick={logout}>↪ Sign out</button>
      </aside>

      <main className="content">
        <header>
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>{user.role === 'staff' ? 'Staff dashboard' : 'Student dashboard'}</h1>
          </div>
          <span className="pill">{user.role}</span>
        </header>

        {message && <div className="notice">{message}</div>}
        {error && <div className="error notice">{error}</div>}

        {user.role === 'staff' ? (
          <>
            <section className="stats">
              <div className="stat"><small>Total students</small><strong>{students.length}</strong></div>
              <div className="stat"><small>Portal access</small><strong>Active</strong></div>
              <div className="stat"><small>Role</small><strong>Staff</strong></div>
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">STUDENT DIRECTORY</p>
                  <h2>{editing ? 'Edit student' : 'Manage students'}</h2>
                </div>
                <input
                  className="search"
                  placeholder="Search name / register no."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && load().catch(fail)}
                />
              </div>

              <form className="student-form" onSubmit={saveStudent}>
                <input
                  placeholder="Full name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  required
                />
                <input
                  placeholder="Register number"
                  value={form.registerNo}
                  onChange={(event) => setForm({ ...form, registerNo: event.target.value })}
                  required
                />
                <input
                  placeholder="Email (optional)"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
                <input
                  placeholder="Department"
                  value={form.department}
                  onChange={(event) => setForm({ ...form, department: event.target.value })}
                  required
                />
                <select
                  value={form.year}
                  onChange={(event) => setForm({ ...form, year: Number(event.target.value) })}
                >
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                  <option value={4}>Year 4</option>
                </select>
                <input
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
                <button className="primary">{editing ? 'Update student' : 'Add student'}</button>
                {editing && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      setEditing(null);
                      setForm(blank);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Register no.</th>
                      <th>Department</th>
                      <th>Year</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td><b>{student.name}</b><small>{student.email || 'No email'}</small></td>
                        <td>{student.registerNo}</td>
                        <td>{student.department}</td>
                        <td>{student.year}</td>
                        <td>
                          <button className="text-btn" onClick={() => editStudent(student)}>Edit</button>
                          <button className="text-btn danger" onClick={() => removeStudent(student.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {!students.length && (
                      <tr><td colSpan={5}>No students found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="two-col">
              <section className="panel">
                <p className="eyebrow">ACADEMICS</p>
                <h2>Enter marks</h2>
                <form className="stack" onSubmit={saveMark}>
                  <label>Student</label>
                  <select
                    required
                    value={mark.studentId}
                    onChange={(event) => setMark({ ...mark, studentId: event.target.value })}
                  >
                    <option value="">Choose student ID</option>
                    {students.map((student) => (
                      <option value={student.id} key={student.id}>
                        {student.name} — {student.registerNo} (ID {student.id})
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Subject"
                    required
                    value={mark.subject}
                    onChange={(event) => setMark({ ...mark, subject: event.target.value })}
                  />
                  <input
                    placeholder="Exam name"
                    value={mark.examName}
                    onChange={(event) => setMark({ ...mark, examName: event.target.value })}
                  />
                  <div className="inline">
                    <input
                      type="number"
                      min="0"
                      placeholder="Mark"
                      required
                      value={mark.mark}
                      onChange={(event) => setMark({ ...mark, mark: event.target.value })}
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder="Max mark"
                      required
                      value={mark.maxMark}
                      onChange={(event) => setMark({ ...mark, maxMark: event.target.value })}
                    />
                  </div>
                  <button className="primary">Save marks</button>
                </form>
              </section>

              <section className="panel">
                <p className="eyebrow">CLASS REGISTER</p>
                <h2>Record attendance</h2>
                <form className="stack" onSubmit={saveAttendance}>
                  <label>Student</label>
                  <select
                    required
                    value={att.studentId}
                    onChange={(event) => setAtt({ ...att, studentId: event.target.value })}
                  >
                    <option value="">Choose student ID</option>
                    {students.map((student) => (
                      <option value={student.id} key={student.id}>
                        {student.name} — {student.registerNo} (ID {student.id})
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={att.classDate}
                    onChange={(event) => setAtt({ ...att, classDate: event.target.value })}
                  />
                  <input
                    placeholder="Subject"
                    required
                    value={att.subject}
                    onChange={(event) => setAtt({ ...att, subject: event.target.value })}
                  />
                  <select
                    value={att.status}
                    onChange={(event) => setAtt({ ...att, status: event.target.value })}
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                  </select>
                  <button className="primary">Save attendance</button>
                </form>
              </section>
            </div>
          </>
        ) : (
          <>
            <section className="stats">
              <div className="stat">
                <small>Attendance</small>
                <strong>{records?.attendance?.percentage ?? 0}%</strong>
              </div>
              <div className="stat">
                <small>Classes attended</small>
                <strong>{records?.attendance?.present ?? 0}/{records?.attendance?.total ?? 0}</strong>
              </div>
              <div className="stat">
                <small>Department</small>
                <strong>{students[0]?.department || '—'}</strong>
              </div>
            </section>

            <section className="panel">
              <p className="eyebrow">ACADEMIC PERFORMANCE</p>
              <h2>My marks</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Subject</th><th>Exam</th><th>Marks</th></tr>
                  </thead>
                  <tbody>
                    {(records?.marks || []).map((item, index) => (
                      <tr key={index}>
                        <td>{item.subject}</td>
                        <td>{item.examName}</td>
                        <td><b>{item.mark} / {item.maxMark}</b></td>
                      </tr>
                    ))}
                    {!records?.marks?.length && (
                      <tr><td colSpan={3}>No marks have been published yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer>Student Management System · Academic portal</footer>
      </main>
    </div>
  );
}
