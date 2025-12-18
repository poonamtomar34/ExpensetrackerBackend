const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Expense Tracker API' });
});

const routes = require('./routes');
app.use('/api', routes);

module.exports = app;
