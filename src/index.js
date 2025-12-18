const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');

dotenv.config({
  path: path.resolve(__dirname, '../.env')
});


const app = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})();
