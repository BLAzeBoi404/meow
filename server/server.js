const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }

  const content = fs.readFileSync(DATA_FILE, 'utf8').trim();
  if (!content) {
    return [];
  }

  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error parsing data.json:', e);
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.post('/api/form', (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({
      success: false,
      error: 'Name and email are required'
    });
  }

  const allData = readData();

  const newEntry = {
    id: Date.now(),
    name,
    email,
    message: message || '',
    createdAt: new Date().toISOString()
  };

  allData.push(newEntry);
  writeData(allData);

  return res.status(201).json({
    success: true,
    data: newEntry
  });
});

app.get('/api/form', (req, res) => {
  const allData = readData();
  res.json(allData);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
