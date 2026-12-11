import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { pool } from './db';
dotenv.config();
async function main(){
  const args=process.argv.slice(2);
  const get=(key:string, fallback:string)=>{const i=args.indexOf(`--${key}`);return i>=0?args[i+1]:fallback;};
  const name=get('name','Admin Staff'),email=get('email','admin@college.edu'),password=get('password','Admin@123');
  const hash=await bcrypt.hash(password,10);
  await pool.execute(`INSERT INTO users(role,name,email,password_hash) VALUES('staff',?,?,?)`,[name,email,hash]);
  console.log(`Staff created: ${email}`);
  await pool.end();
}
main().catch(e=>{console.error(e);process.exit(1);});
