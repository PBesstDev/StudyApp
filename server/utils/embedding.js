import { pipeline } from '@huggingface/transformers';
import pool from '../db.js';

// Load the embedding model from Hugging Face. 
// This will be the vector-creating gremlin that converts text into a numerical representation for storage in the database.
const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

// Function to embed text into a vector representation using the Hugging Face model.
export async function embed(text) {
  const out = await extractor(text, { pooling: 'mean', normalize: true });
  return JSON.stringify(Array.from(out.data)); // pgvector accepts '[0.1,0.2,...]'
}

// Ensure that all existing tables have the embedding column and an index for efficient vector searches.
export async function ensureVectorColumn(table) {
  await pool.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS embedding vector(384)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS ${table}_embedding_idx ON ${table} USING hnsw (embedding vector_cosine_ops)`);
}


// Backfill embeddings for rows in a specified database table that does not yet have them.
export async function backfillEmbeddings(dbName) {
  const { rows } = await pool.query(`SELECT id, keyword, notes FROM ${dbName} WHERE embedding IS NULL`);
  for (const r of rows) {
    await pool.query(`UPDATE ${dbName} SET embedding = $1 WHERE id = $2`,
    [await embed(`${r.keyword} ${r.notes}`), r.id]);
  }
}