import express from 'express';
import pool from '../db.js'; // Import the database connection pool
import dbSearchAndPerformance  from '../utils/dbTimer.js';
import bcrypt from 'bcrypt';


const userRouter = express.Router();


userRouter.post('/login', async (req, res) => {
  const username = req.body.user_name;
  const password = req.body.pass_word;
  // console.log('Received login request:', username, password);

  // Asking database for an entry that has identica  username to the one provided; 
  // if found, will compare the passwords. If passwords match, will return a success message to the client. 
  // Otherwise, will return an error message to the client.
  try {
    let dbQuery = 'SELECT id, user_name, pass_word FROM users WHERE user_name = $1';
    //Run the query and time it.
    const result = await dbSearchAndPerformance(dbQuery, [username]);

    const foundUser = result.rows[0];
    /*
    ***********************************UPDATED***********************************
    The password comparison is now done using bcrypt.compare.
    This securely compares the hashed password stored in the database with the plaintext password provided by the user. 
    It also ensures that even if the database is compromised, the actual passwords are not exposed.
    *****************************************************************************
    */
    // Check if user exists and password matches
    if (!foundUser || !(await bcrypt.compare(password, foundUser.pass_word))) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }
    req.session.userId = foundUser.id;
    req.session.isAdmin = foundUser.is_admin
    // Never send pass_word back to the client
    res.json({ message: 'Login successful', user: { id: foundUser.id, user_name: foundUser.user_name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// Logout route to destroy the session and log the user out.
userRouter.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

// Asking database for an entry that has identica  username to the one provided; 
// if found, will return an error message to the client saying that username is in use.
// Otherwise, add new user to the database.
userRouter.post('/register', async (req, res) => {
  const { username, password } = req.body;
  
  

  /*
    ***********************************UPDATED***********************************
    The password is now hashed using bcrypt before being stored in the database. 
    This ensures that even if the database is compromised, the actual passwords are not exposed.
    *****************************************************************************
    */
  try {
    let dbQuery = 'SELECT id, user_name, pass_word FROM users WHERE user_name = $1';
    const result = await dbSearchAndPerformance(dbQuery, [username]);
    const hash = await bcrypt.hash(password, 12);

    const foundUser = result.rows[0];

    // if no identical user name was found, add new user to the database.
    // else, return an error message to the client.
    if (!foundUser){
      try {
       const result = await pool.query(
          'INSERT INTO users (user_name, pass_word) VALUES ($1, $2) RETURNING id, user_name',
          [username, hash]
        );
        res.status(201).json(result.rows[0]);
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Insert failed' });
      }
    } else {
      return res.status(401).json({ error: 'User already exists' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default userRouter;