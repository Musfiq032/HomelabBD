/* eslint-disable no-inner-declarations */
import { networkInterfaces } from 'os';
import { Server } from 'http';
import { Server as SocketIOServer } from 'socket.io'; // Import Socket.IO
import mongoose from 'mongoose';
import app from './app';
import config from './config/index';
import { errorlogger, logger } from './shared/logger';
import { startReportCleanupSchedule } from './shared/utils/reportScheduler';
import { startPrescriptiontCleanupSchedule } from './shared/utils/prescriptionScheduler';

let io: SocketIOServer | undefined; // Declare the io instance globally

// Code inside this block will be executed by worker processes
let server: Server;

let reconnectInterval: NodeJS.Timeout | null = null;

async function reconnectDatabase() {
  if (mongoose.connection.readyState === 1) {
    logger.info('✅ MongoDB is already connected.');
    return;
  }

  try {
    logger.info('🔄 Attempting to reconnect to MongoDB...');
    await mongoose.connect(config.database_url as string);
    logger.info('✅ Reconnected to MongoDB successfully');

    // Stop reconnection attempts since the connection is restored
    if (reconnectInterval) {
      clearInterval(reconnectInterval);
      reconnectInterval = null;
    }
  } catch (error) {
    errorlogger.error('❌ MongoDB reconnection failed:', error);
  }
}

async function startServer() {
  try {
    // Monitor MongoDB connection and attempt to reconnect if disconnected
    mongoose.connection.on('disconnected', () => {
      logger.warn(
        '⚠️ MongoDB disconnected! Monitoring network to reconnect...',
      );
      if (!reconnectInterval) {
        reconnectInterval = setInterval(reconnectDatabase, 10000); // Retry every 10s
      }
    });

    await mongoose.connect(config.database_url as string, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      autoIndex: true, // Ensure indexes are built (optional)
      connectTimeoutMS: 10000, // Give up initial connection after 10s
    });
    logger.info(`🛢   Database is connected successfully`);

    mongoose.connection.on('connected', () => {
      logger.info('✅ MongoDB connected.');
      if (reconnectInterval) {
        clearInterval(reconnectInterval);
        reconnectInterval = null;
      }
    });

    // Start the HTTP server
    server = app.listen(config.port, () => {
      logger.info(`Worker ${process.pid} is listening on port ${config.port}`);

      // Start the cleanup scheduler after server starts
      startReportCleanupSchedule();
      logger.info('🔄 Report cleanup scheduler started');
      startPrescriptiontCleanupSchedule();
      logger.info('🔄 Prescription cleanup scheduler started');
    });

    // Initialize Socket.IO and export it
    io = new SocketIOServer(server, {
      cors: {
        origin: '*', // Replace with frontend URL in production
        methods: ['GET', 'POST'],
      },
      path: '/socket.io', // same path as frontend
    });

    io.on('connection', socket => {
      logger.info(`New WebSocket connection: ${socket.id}`);
      socket.emit('message', 'Welcome to real-time updates!');
      socket.on('disconnect', () => {
        logger.info(`Socket disconnected: ${socket.id}`);
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      errorlogger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });
  } catch (error) {
    errorlogger.error('Failed to start server:', error);
    logger.info('Retrying database connection...');
    reconnectDatabase();
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', error => {
  errorlogger.error('Uncaught exception occurred:', error);
});

// Start the server
startServer();

// Handle SIGTERM signal
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received, shutting down gracefully');
  if (server) {
    server.close(() => {
      logger.info('HTTP server closed gracefully');
      if (io) {
        io.close(() => {
          logger.info('Socket.IO server closed gracefully');
          process.exit(0); // Exit with success
        });
      } else {
        process.exit(0);
      }
    });
  }
});

function monitorNetwork() {
  setInterval(() => {
    const nets = networkInterfaces();
    const isNetworkAvailable = Object.values(nets).some(iface =>
      iface?.some(net => net.family === 'IPv4' && !net.internal),
    );

    if (isNetworkAvailable && mongoose.connection.readyState !== 1) {
      logger.info('🌍 Network restored! Attempting to reconnect MongoDB...');
      reconnectDatabase();
    }
  }, 10000); // Check every 10 seconds
}

monitorNetwork();

// Export io instance
export { io };
