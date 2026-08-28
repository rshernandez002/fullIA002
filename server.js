/**
 * SENA Elecciones - Servidor HTTP en JavaScript Moderno (Node.js / Express ES Module)
 * Ejecutar con: node pro2html/server.js
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json({ limit: '15mb' }));

// Servir archivos estáticos de pro2html
const staticDir = __dirname;
app.use(express.static(staticDir));

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    project: 'SENA Elecciones HTML5/JS',
    timestamp: new Date().toISOString(),
  });
});

// Fallback a index.html para comportamiento SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`  SENA ELECCIONES (Versión HTML5 / CSS3 / JavaScript)`);
  console.log(`  Servidor activo en: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
