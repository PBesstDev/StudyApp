import dotenv from 'dotenv';
import { Pool } from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';


const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') }); // Load environment variables from .env

// const { Pool } = require('pg');
// require('dotenv').config({ path: './stuff.env' }); // Load environment variables from .env

// Connecting to local Postgres server; using enviroment variables for security.
const pool = new Pool({
  user: process.env.DB_USER,        
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,              
});

export default pool;