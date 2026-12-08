import dotenv from 'dotenv';
import app from './src/app.js';
import pool from './src/config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();

    app.listen(PORT, () => {
      console.log(`Serveur lancé sur http://localhost:${PORT}`);
      console.log(`Testez : http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Échec de la connexion MySQL :', error.message);
    process.exit(1);
  }
}

startServer();