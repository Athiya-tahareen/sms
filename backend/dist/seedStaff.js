"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("./db");
dotenv_1.default.config();
async function main() {
    const args = process.argv.slice(2);
    const get = (key, fallback) => { const i = args.indexOf(`--${key}`); return i >= 0 ? args[i + 1] : fallback; };
    const name = get('name', 'Admin Staff'), email = get('email', 'admin@college.edu'), password = get('password', 'Admin@123');
    const hash = await bcryptjs_1.default.hash(password, 10);
    await db_1.pool.execute(`INSERT INTO users(role,name,email,password_hash) VALUES('staff',?,?,?)`, [name, email, hash]);
    console.log(`Staff created: ${email}`);
    await db_1.pool.end();
}
main().catch(e => { console.error(e); process.exit(1); });
