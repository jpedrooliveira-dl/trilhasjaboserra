// Servidor simples para o projeto Trilhas da Serra do Cipó
// Feito com Node.js + Express + SQLite (better-sqlite3)

const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');

// Cria o aplicativo Express
const app = express();
const PORT = process.env.PORT || 3000;

// Permite receber JSON no corpo das requisições (útil nas próximas etapas)
app.use(express.json());

// Serve arquivos estáticos da própria pasta do projeto (ex.: index.html do frontend)
app.use(express.static(__dirname));

// ---------- BANCO DE DADOS (SQLite) ----------
// O arquivo do banco fica na mesma pasta do projeto
const dbPath = path.join(__dirname, 'trilhas.db');
const db = new Database(dbPath);

// Cria a tabela de trilhas se ela ainda não existir
db.prepare(`
  CREATE TABLE IF NOT EXISTS trails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    distance_km REAL NOT NULL,
    estimated_time TEXT NOT NULL,
    rating REAL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`).run();

// Insere algumas trilhas de exemplo apenas se a tabela estiver vazia
const total = db.prepare('SELECT COUNT(*) AS count FROM trails').get();
if (total.count === 0) {
  const inserir = db.prepare(`
    INSERT INTO trails (name, difficulty, distance_km, estimated_time, rating)
    VALUES (?, ?, ?, ?, ?)
  `);

  inserir.run('Cachoeira da Farofa', 'moderada', 8.0, '4h', 4.7);
  inserir.run('Travessia Lapinha-Tabuleiro', 'difícil', 24.0, '2 dias', 4.9);
  inserir.run('Cachoeira Grande', 'fácil', 2.5, '1h30', 4.5);

  console.log('Trilhas de exemplo inseridas no banco.');
}

// ---------- ROTAS DA API ----------

// GET /api/trails - retorna a lista de todas as trilhas
app.get('/api/trails', (req, res) => {
  const trilhas = db.prepare(`
    SELECT id, name, difficulty, distance_km, estimated_time, rating, created_at
    FROM trails
    ORDER BY id
  `).all();

  res.json(trilhas);
});

// ---------- INICIA O SERVIDOR ----------
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`API de trilhas: http://localhost:${PORT}/api/trails`);
});
