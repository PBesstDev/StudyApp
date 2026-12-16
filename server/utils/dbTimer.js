import pool from '../db.js'; // Import the database connection pool

export  default async function dbSearchAndPerformance(dbQuery, params = []) {
  const start = performance.now();

  const result = await pool.query(dbQuery, params);

  const duration = (performance.now() - start).toFixed(2);
  console.log(`DB query took ${duration} ms`);

  return result;
}