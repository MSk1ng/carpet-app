const express = require('express');
const sqlite3 = require('sqlite3');
const cors = require('cors');
const app = express();
app.use(express.static('public'));
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./db.sqlite');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS carpets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER,
    width REAL,
    height REAL,
    FOREIGN KEY(client_id) REFERENCES clients(id)
  )`);
});

app.post('/api/clients', (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).json({ error: "Address required" });
  db.run(`INSERT INTO clients(address) VALUES(?)`, [address], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, address });
  });
});

app.get('/api/clients', (req, res) => {
  db.all(`SELECT * FROM clients`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/clients/:id/carpets', (req, res) => {
  const client_id = req.params.id;
  const { width, height } = req.body;
  if (!width || !height) return res.status(400).json({ error: "Width and height required" });
  db.run(`INSERT INTO carpets(client_id, width, height) VALUES (?, ?, ?)`, [client_id, width, height], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, client_id, width, height });
  });
});

app.get('/api/clients/:id/carpets', (req, res) => {
  const client_id = req.params.id;
  db.all(`SELECT * FROM carpets WHERE client_id = ?`, [client_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});