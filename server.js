// Entry point: loads .env, prepares the database, then starts the server.

require('dotenv').config({ quiet: true }); // must be first so process.env is filled

const app = require('./src/app');
const initDb = require('./src/config/initDb');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await initDb(); // create the students table if needed
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1); // stop, so Render shows the deploy as failed
  }
}

start();
