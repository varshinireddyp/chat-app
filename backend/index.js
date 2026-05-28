const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

/*
  PostgreSQL connection
*/
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

/*
  GET all messages
*/
app.get('/messages', async (req, res) => {
  try {

    const result = await pool.query(`
      SELECT *
      FROM messages
      ORDER BY created_at ASC
    `);

    res.json(result.rows);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: 'Failed to fetch messages',
    });
  }
});

/*
  POST new message
*/
app.post('/messages', async (req, res) => {

  try {

    const { username, text } = req.body;

    if (!username || !text) {
      return res.status(400).json({
        error: 'Username and text are required',
      });
    }

    const result = await pool.query(
      `
      INSERT INTO messages (username, text)
      VALUES ($1, $2)
      RETURNING *
      `,
      [username, text]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Failed to send message',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});