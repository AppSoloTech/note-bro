import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const isProduction = process.env.NODE_ENV === 'production';
const runEnv = (process.env.RUN_ENV || process.env.Run_ENV || 'dev').toLowerCase();
const useHerokuDatabase = runEnv === 'prod';

function getDatabaseConfig() {
  if (useHerokuDatabase) {
    const connectionString = process.env.DB_HEROKU;

    if (!connectionString) {
      throw new Error('RUN_ENV is set to prod, but DB_HEROKU is missing.');
    }

    return {
      connectionString,
      ssl: { rejectUnauthorized: false }
    };
  }

  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  };
}

export const config = {
  port: process.env.PORT || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || '',
  isProduction,
  runEnv,
  allowLocalDevOrigins: !isProduction && !process.env.CLIENT_ORIGIN,
  database: getDatabaseConfig()
};
