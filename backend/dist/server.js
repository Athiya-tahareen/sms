"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("./db");
const auth_1 = require("./auth");
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: true }));
app.use(express_1.default.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/auth/login', async (req, res) => {
    try {
        const { login, password } = req.body;
        if (!login || !password)
            return res.status(400).json({ message: 'Login and password are required' });
        const [rows] = await db_1.pool.query(`SELECT id, role, name, email, register_no, password_hash FROM users WHERE email=? OR register_no=? LIMIT 1`, [login, login]);
        const user = rows[0];
        if (!user || !(await bcryptjs_1.default.compare(password, user.password_hash)))
            return res.status(401).json({ message: 'Invalid login details' });
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET || '', { expiresIn: (process.env.JWT_EXPIRES_IN || '1d') });
        res.json({ token, user: { id: user.id, role: user.role, name: user.name, email: user.email, registerNo: user.register_no } });
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Login failed' });
    }
});
app.get('/api/auth/me', auth_1.auth, async (req, res) => res.json({ user: req.user }));
app.get('/api/students', auth_1.auth, async (req, res) => {
    try {
        const q = String(req.query.q || '');
        if (req.user.role === 'student') {
            const [rows] = await db_1.pool.query(`SELECT s.id,u.name,u.register_no AS registerNo,u.email,s.department,s.year,s.phone FROM students s JOIN users u ON u.id=s.user_id WHERE u.id=?`, [req.user.id]);
            return res.json(rows);
        }
        const [rows] = await db_1.pool.query(`SELECT s.id,u.name,u.register_no AS registerNo,u.email,s.department,s.year,s.phone FROM students s JOIN users u ON u.id=s.user_id WHERE u.name LIKE ? OR u.register_no LIKE ? ORDER BY u.name`, [`%${q}%`, `%${q}%`]);
        res.json(rows);
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Could not load students' });
    }
});
app.post('/api/students', auth_1.auth, (0, auth_1.allow)('staff'), async (req, res) => {
    const { name, registerNo, email, department, year, phone } = req.body;
    if (!name || !registerNo || !department || !year)
        return res.status(400).json({ message: 'Name, register number, department and year are required' });
    const conn = await db_1.pool.getConnection();
    try {
        await conn.beginTransaction();
        const hash = await bcryptjs_1.default.hash('Student@123', 10);
        const [u] = await conn.execute(`INSERT INTO users(role,name,email,register_no,password_hash) VALUES('student',?,?,?,?)`, [name, email || null, registerNo, hash]);
        await conn.execute(`INSERT INTO students(user_id,department,year,phone) VALUES(?,?,?,?)`, [u.insertId, department, Number(year), phone || null]);
        await conn.commit();
        res.status(201).json({ message: 'Student created. Temporary password: Student@123' });
    }
    catch (e) {
        await conn.rollback();
        res.status(400).json({ message: e.code === 'ER_DUP_ENTRY' ? 'Register number or email already exists' : 'Could not create student' });
    }
    finally {
        conn.release();
    }
});
app.put('/api/students/:id', auth_1.auth, (0, auth_1.allow)('staff'), async (req, res) => {
    const { name, registerNo, email, department, year, phone } = req.body;
    try {
        await db_1.pool.execute(`UPDATE users u JOIN students s ON s.user_id=u.id SET u.name=?,u.register_no=?,u.email=? ,s.department=?,s.year=?,s.phone=? WHERE s.id=?`, [name, registerNo, email || null, department, Number(year), phone || null, req.params.id]);
        res.json({ message: 'Student updated' });
    }
    catch (e) {
        res.status(400).json({ message: e.code === 'ER_DUP_ENTRY' ? 'Register number or email already exists' : 'Update failed' });
    }
});
app.delete('/api/students/:id', auth_1.auth, (0, auth_1.allow)('staff'), async (req, res) => {
    try {
        await db_1.pool.execute(`DELETE s,u FROM students s JOIN users u ON u.id=s.user_id WHERE s.id=?`, [req.params.id]);
        res.json({ message: 'Student deleted' });
    }
    catch {
        res.status(500).json({ message: 'Delete failed' });
    }
});
app.get('/api/records/my', auth_1.auth, (0, auth_1.allow)('student'), async (req, res) => {
    try {
        const [[student]] = await db_1.pool.query(`SELECT id FROM students WHERE user_id=?`, [req.user.id]);
        if (!student)
            return res.status(404).json({ message: 'Student profile not found' });
        const [marks] = await db_1.pool.query(`SELECT subject,exam_name AS examName,mark,max_mark AS maxMark FROM marks WHERE student_id=? ORDER BY subject`, [student.id]);
        const [attendance] = await db_1.pool.query(`SELECT COUNT(*) AS total,SUM(status='present') AS present FROM attendance WHERE student_id=?`, [student.id]);
        const a = attendance[0] || { total: 0, present: 0 };
        res.json({ marks, attendance: { total: Number(a.total), present: Number(a.present), percentage: a.total ? Math.round(Number(a.present) / Number(a.total) * 100) : 0 } });
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Could not load records' });
    }
});
app.post('/api/records/marks', auth_1.auth, (0, auth_1.allow)('staff'), async (req, res) => {
    const { studentId, subject, examName = 'Internal', mark, maxMark = 100 } = req.body;
    if (!studentId || !subject || mark === undefined || Number(mark) < 0 || Number(maxMark) <= 0 || Number(mark) > Number(maxMark))
        return res.status(400).json({ message: 'Enter valid student, subject and marks' });
    try {
        await db_1.pool.execute(`INSERT INTO marks(student_id,subject,exam_name,mark,max_mark,entered_by) VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE mark=VALUES(mark),max_mark=VALUES(max_mark),entered_by=VALUES(entered_by)`, [studentId, subject, examName, Number(mark), Number(maxMark), req.user.id]);
        res.json({ message: 'Marks saved' });
    }
    catch (e) {
        res.status(400).json({ message: 'Could not save marks. Check student ID.' });
    }
});
app.post('/api/records/attendance', auth_1.auth, (0, auth_1.allow)('staff'), async (req, res) => {
    const { studentId, classDate, subject, status } = req.body;
    if (!studentId || !classDate || !subject || !['present', 'absent'].includes(status))
        return res.status(400).json({ message: 'Enter valid attendance details' });
    try {
        await db_1.pool.execute(`INSERT INTO attendance(student_id,class_date,subject,status,marked_by) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE status=VALUES(status),marked_by=VALUES(marked_by)`, [studentId, classDate, subject, status, req.user.id]);
        res.json({ message: 'Attendance saved' });
    }
    catch (e) {
        res.status(400).json({ message: 'Could not save attendance. Check student ID.' });
    }
});
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`API running at http://localhost:${port}`));
