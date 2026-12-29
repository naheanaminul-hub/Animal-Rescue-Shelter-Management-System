require('dotenv').config();
const app = require('./app');
const { testDbConnection } = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await testDbConnection();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer();
