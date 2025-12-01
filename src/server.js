process.on('uncaughtException', err => {
  console.log('UNCAUGHT EXCEPTION!  Shutting down...');
  console.log(err);
  process.exit(1);
});

import connectDB from './config/db.js';
import readEnvVars from './config/readEnv.js';
readEnvVars()
import app from './app.js';

connectDB(process.env.DB);

const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
  console.log(`server running on port ${port}`);
});


process.on('unhandledRejection', err => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err);
  server.close(() => {
    process.exit(1);
  });
});