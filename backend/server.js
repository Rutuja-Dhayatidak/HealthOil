require("dotenv").config();

const http = require('http');


const app = require("./app");
const connectDB = require("./config/db");
const seedAdmin = require("./utils/seedAdmin");

const PORT = process.env.PORT || 5006;

// Create HTTP server
const server = http.createServer(app);

// Shared authenticated Socket.io setup.
const io = require('./services/socketServer').createSocketServer(server);
app.set('io', io);

// Database Connection
connectDB().then(async () => {
  await Promise.all([require('./models/Otp').init(), require('./models/AuthRateLimit').init()]);
  await seedAdmin();
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch(() => {
  console.error('Security persistence initialization failed');
  process.exit(1);
});
