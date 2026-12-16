import express from 'express';
import cors from 'cors';
import userRouter from './routes/users.js';
import dbRouter from './routes/databases.js';
import {getSubjectTables} from './routes/databases.js';
import saveloadRouter from './routes/saveload.js';
import session from 'express-session';
import requireLogin from './utils/requireLogin.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureVectorColumn, backfillEmbeddings } from './utils/embedding.js';

// Setting up the Express server and middleware for handling sessions, CORS, and JSON requests.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') }); // adjust if .env is one level up: '../.env'

const PORT = process.env.PORT || 5000;// Use the PORT environment variable if available, otherwise default to 5000

const hoursAllowed = 8; // Number of hours a session is valid for

const app = express();

// Currently set to expire after 8 hours. Adjust as needed.
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * hoursAllowed }, 
}));

app.use(cors()); // Allows the React app (e.g., port 3000/5173) to call this API
app.use(express.json({ limit: '10mb' }));

app.use('/api/users', userRouter); // Use the userRouter for all routes starting with /api/users

// The following two lines are protected by the requireLogin middleware.
// This will prevent unauthorized access from without the server.
app.use('/api/databases', requireLogin, dbRouter); // Use the dbRouter for all routes starting with /api/databases
app.use('/api/saveload', requireLogin, saveloadRouter); // Use the saveloadRouter for all routes starting with /api/saveload

// Ensure that all existing tables have the embedding column and an index for efficient vector searches.
async function checkDatabaseVectors(){
  for (const table of await getSubjectTables()) {
    await ensureVectorColumn(table);
    await backfillEmbeddings(table);
  }
}

app.listen(PORT, () => {
  checkDatabaseVectors().then(() => {
    console.log('Database vector columns ensured and embeddings backfilled.');
    console.log(`Backend running on http://localhost:${PORT}`);
  });
});
