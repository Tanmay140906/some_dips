require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║   Event & Media Management Platform API      ║
║   Server running on port ${PORT}             ║
║   Environment: ${process.env.NODE_ENV        || 'development'}                                 ║
╚══════════════════════════════════════════════╝
    `);
  });
};

startServer();
