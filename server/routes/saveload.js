import express from 'express';
import dbSearchAndPerformance  from '../utils/dbTimer.js';
import badName from '../utils/checkName.js';
import { backfillEmbeddings, ensureVectorColumn  } from '../utils/embedding.js';

const saveloadRouter = express.Router();

saveloadRouter.post('/uploadsubject', async (req, res) => {
  let { dbName, cards } = req.body;

  // Validating the database name for proper naming conventions.
  if (badName(dbName)) {
    return res.status(400).json({ error: 'Subject names can only use letters, numbers and _' });
  }
   // Ensuring that the cards array is actually an array, and is not empty.
  if (!Array.isArray(cards) || cards.length === 0) {
    return res.status(400).json({ error: 'The file had no flashcards in it' });
  }

  let createQuery = `CREATE TABLE IF NOT EXISTS ${dbName} (id SERIAL PRIMARY KEY, keyword TEXT NOT NULL, notes TEXT NOT NULL, topic TEXT, level TEXT);`;
  let alterQuery = `ALTER TABLE ${dbName} ADD COLUMN IF NOT EXISTS topic TEXT, ADD COLUMN IF NOT EXISTS level TEXT;`;
  let insertQuery = `INSERT INTO ${dbName} (keyword, notes, topic, level) VALUES ($1, $2, $3, $4);`;

  try {
  await dbSearchAndPerformance(createQuery, []);
  await dbSearchAndPerformance(alterQuery, []);
  await ensureVectorColumn(dbName);

  let added = 0;
  for (const card of cards) {
    let keyword = card.keyword || card.question;
    let notes = card.notes || card.answer;
    if (keyword && notes) {
      await dbSearchAndPerformance(insertQuery, [keyword, notes, card.topic || null, card.level || null]);
      added = added + 1;
    }
  }

    await backfillEmbeddings(dbName);

    res.status(201).json({ message: `Added ${added} flashcards to ${dbName}` });
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload failed' });
  }
});



export default saveloadRouter;

