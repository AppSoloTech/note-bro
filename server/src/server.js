import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { apiRouter } from './routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      if (config.clientOrigin) {
        const allowedOrigins = config.clientOrigin.split(',').map((value) => value.trim());
        return callback(null, allowedOrigins.includes(origin));
      }

      if (config.allowLocalDevOrigins && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    }
  })
);

app.use(express.json());
app.use('/api', apiRouter);

if (config.isProduction) {
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');

  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: 'Something went wrong on the server.'
  });
});

app.listen(config.port, () => {
  console.log(`Note Bro API is running on port ${config.port}`);
});
