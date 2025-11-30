const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
// Allow CORS for localhost:3000
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: false,
}));
app.use(routes);
app.use(errorHandler);


app.listen(3001, () => {
  console.log(`Server is running on http://localhost:3001`);
});


module.exports = app;
