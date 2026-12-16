import express from 'express';
import dbSearchAndPerformance  from '../utils/dbTimer.js';
import badName from '../utils/checkName.js';
import protectTables from '../utils/protectTables.js';
import { embed, ensureVectorColumn } from '../utils/embedding.js';

const dbRouter = express.Router();


// Function to get all subject tables (databases) from Postgres, excluding the 'users' table.
// This function is used locally by the /searchflashcards route to search all databases if no specific database is provided.
export async function getSubjectTables() {
  const dbQuery = `
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      AND table_name != 'users'
    ORDER BY table_name ASC;
  `;
  const result = await dbSearchAndPerformance(dbQuery);
  return result.rows.map((row) => row.table_name);
}

// Posting a new database (table) to Postgres.
// Error catching is Postgres-specific; will have to modify if swapping to a different system.
dbRouter.post('/newdb', async (req, res) => {
  let dbName = req.body.dbName;
  if (badName(dbName)) {
    return res.status(400).json({ error: 'Invalid subject name.' });
  }
  let createQuery = `CREATE TABLE IF NOT EXISTS ${dbName} (
    id SERIAL PRIMARY KEY, 
    keyword TEXT NOT NULL, 
    notes TEXT NOT NULL, 
    topic TEXT, 
    level TEXT,
    embedding vector(384)
  );`;
  try {
    //Run the query and time it.
    await dbSearchAndPerformance(createQuery, []);
    await ensureVectorColumn(dbName);
    res.status(201).json({ message: 'Table created successfully' });
  } catch (err) {
    //PostgreSQL error code 42P07 indicates that a table with the same name already exists.
    if (err.code === '42P07') {
      return res.status(409).json({ error: 'Table with that name already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Database creation failed' });
  }
});

// Deleting a database (table) from Postgres.
dbRouter.post('/deletedb', protectTables, async (req, res) => {
    let dbName = req.body.dbName;
  if (badName(dbName)) {
    return res.status(400).json({ error: 'Invalid subject name.' });
  }
  let dbQuery = (`DROP TABLE IF EXISTS ${dbName};`);
  try {
    await dbSearchAndPerformance(dbQuery);
    console.log(`Table ${dbName} deleted successfully`);
    res.status(200).json({ message: 'Table deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database deletion failed' });
  }
});

// Adding a new flashcard to a specific database (table) in Postgres.
// If the database (table) does not exist, it will be created first.
dbRouter.post('/newflashcard', protectTables,  async (req, res) => {
  let { dbName, keyword, notes } = req.body;
  if (badName(dbName)) {
    return res.status(400).json({ error: 'Subject names can only use letters, numbers and _' });
  }

  let createQuery = `CREATE TABLE IF NOT EXISTS ${dbName} (id SERIAL PRIMARY KEY, keyword TEXT NOT NULL, notes TEXT NOT NULL, topic TEXT, level TEXT, embedding vector(384));`;
  let insertQuery = `INSERT INTO ${dbName} (keyword, notes, topic, level, embedding) VALUES ($1, $2, $3, $4, $5) RETURNING id;`;
  
  try {
    await dbSearchAndPerformance(createQuery, []);
    await ensureVectorColumn(dbName);
    const vec = await embed(`${keyword} ${notes}`);
    const result = await dbSearchAndPerformance(insertQuery, [keyword, notes, null, null, vec]);
    console.log(`Flashcard added to ${dbName} successfully`);
    res.status(201).json({ message: 'Flashcard added successfully', id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database insertion failed' });
  }
});

// Deleting a flashcard from a specific database (table) in Postgres.
dbRouter.post('/deleteflashcard', protectTables,async (req, res) => {
  let { dbName, id } = req.body;
  if (badName(dbName)) {
    return res.status(400).json({ error: 'Invalid subject name.' });
  }
  let dbQuery = (`DELETE FROM ${dbName} WHERE id = $1;`);
  try {
    await dbSearchAndPerformance(dbQuery, [id]);
    console.log(`Flashcard deleted from ${dbName} successfully`);
    res.status(200).json({ message: 'Flashcard deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database Flashcard deletion failed' });
  }
});

// Retrieving all flashcards from a specific database (table) in Postgres.
dbRouter.post('/getflashcards', protectTables, async (req, res) => {
  let { dbName } = req.body;
  if (badName(dbName)) {
    return res.status(400).json({ error: 'Invalid subject name.' });
  }
  let dbQuery = (`SELECT id, keyword, notes, topic, level FROM ${dbName};`);
  try {
    const result = await dbSearchAndPerformance(dbQuery);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database query failed' });
  }
});

// Searching for specific flashcards in a specific database (table) in Postgres based on a search text.
// If no databases are specified, it will search all databases (tables) except for the 'users' table.
dbRouter.post('/searchflashcards', protectTables, async (req, res) => {
  let { dbName, searchText } = req.body;
  if (dbName && badName(dbName)) {
    return res.status(400).json({ error: 'Invalid subject name' });
  }

  // If no search text is provided, return a 400 error.
  if (!searchText || searchText.trim() === '') {
    return res.status(400).json({ error: 'Please type something to search for' });
  }

  // Prepare the search pattern for case-insensitive matching in Postgres.
  let searchPattern = `%${searchText.trim()}%`;

  // Function to get all subject tables (databases) from Postgres, excluding the 'users' table.
  try {
    let tables = dbName ? [dbName] : await getSubjectTables();
    let results = [];
    const startBigSearch = performance.now();

    // Assuming no specific database was requested, we will loop through  ALL available tablesand perform the search.
    for (let table of tables) {
      let dbQuery = `SELECT id, keyword, notes, topic, level FROM ${table} WHERE keyword ILIKE $1 OR notes ILIKE $1 OR topic ILIKE $1 ORDER BY id;`;
      let result = await dbSearchAndPerformance(dbQuery, [searchPattern]);
      results.push(...result.rows.map((row) => ({ ...row, subject: table }))); 
    }

    if (results.length === 0) {
      return res.status(404).json({ message: `No flashcards found for "${searchText}"` });
    }

    // Log the total time taken for the search across all tables.
    const endBigSearch = (performance.now() - startBigSearch).toFixed(2);
    console.log(`Full DB search took ${endBigSearch} ms (${results.length} matches)`);

    res.status(200).json({
      cards: results,
      dbTimeMs: endBigSearch,
      totalMatches: results.length,
    });
  } catch (err) {
    if (err.code === '42P01') {
      return res.status(404).json({ error: 'That table does not exist' });
    }
    console.error(err);
    res.status(500).json({ error: 'Database search failed' });
  }
});

// Retrieving all subject names (table names) from Postgres, excluding the 'users' table.
dbRouter.get('/getsubjects', async (req, res) => {
  try {
    const subjectNames = await getSubjectTables();
    res.status(200).json(subjectNames);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch subjects' });
  }
});



//**************************************************************
//                     NEW AND IMPROVED!!!!
//                       Semantic Search
//**************************************************************
// tThe 'match' runs from 0 to 1, with 1 being a perfect match. 
// The query uses the pgvector operator <=> to calculate the cosine distance between the embedding of the search text 
// and the embeddings of the flashcards in the database. 
// The result is then subtracted from 1 to get a match score, where higher values indicate better matches.
dbRouter.post('/semanticsearch', protectTables, async (req, res) => {
  let { dbName, searchText } = req.body;
  if (dbName && badName(dbName)) return res.status(400).json({ error: 'Invalid subject name' });
  if (!searchText || !searchText.trim()) return res.status(400).json({ error: 'Please type something to search for' });
  try {
    const q = await embed(searchText.trim());
    const tables = dbName ? [dbName] : await getSubjectTables();
    let results = [];
    for (const table of tables) {
      const r = await dbSearchAndPerformance(
        `SELECT id, keyword, notes, topic, level, 1 - (embedding <=> $1) AS match
         FROM ${table} WHERE embedding IS NOT NULL
         ORDER BY embedding <=> $1 LIMIT 10;`, [q]);
      results.push(...r.rows.map((row) => ({ ...row, subject: table })));
    }
    results.sort((a, b) => b.match - a.match);
    res.status(200).json({ cards: results.slice(0, 25), totalMatches: results.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Semantic search failed' });
  }
});


export default dbRouter;