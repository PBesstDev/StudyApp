import bcrypt from 'bcrypt';
import pool from './db.js';

const result = await pool.query('SELECT id, pass_word FROM users');

for (let user of result.rows) {
  if (user.pass_word.startsWith('$2')) continue; // already hashed
  const hash = await bcrypt.hash(user.pass_word, 12);
  await pool.query('UPDATE users SET pass_word = $1 WHERE id = $2', [hash, user.id]);
  console.log(`Hashed user ${user.id}`);
}

await pool.end();