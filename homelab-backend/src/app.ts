import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import status from 'http-status';
import routes from './app/Router/index';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import fs from 'fs';
import path from 'path';
import mime from 'mime-types'; // Install: npm install mime-types
const app: Application = express();

// ✅ Fix for express-rate-limit behind a proxy
app.set('trust proxy', 1); // or app.set('trust proxy', true);

app.use(
  cors({
    origin: [
      'https://www.homelabbd.com',
      'https://homelabbd.com',
      'http://localhost:3000', // ✅ allow local frontend
      'http://localhost:3001', // ✅ allow local frontend pm2
      'http://127.0.0.1:3000', // ✅ optional, in case you use 127.0.0.1
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'X-Requested-With'],
    credentials: true,
  }),
);

//parser
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Increase payload limit (should be larger than 5MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files from public/uploads
// const uploadsPath = path.join(__dirname, '..', 'public', 'uploads');

// app.use('/uploads', express.static(uploadsPath));

const uploadsPath = path.join(__dirname, '..', 'public', 'uploads');
const notFoundImagePath = path.join(__dirname, '..', 'public', 'not-found.jpg');
const notFoundHTMLPath = path.join(__dirname, '..', 'public', 'not-found.html');

// Ensure uploads folder exists
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

// Custom static file handler
app.use('/uploads', (req: Request, res: Response): any => {
  const relativePath = decodeURIComponent(req.path.replace(/^\/+/, '')); // remove leading slashes & decode URI
  const filePath = path.resolve(uploadsPath, relativePath);

  // Protect against directory traversal attacks
  if (!filePath.startsWith(uploadsPath)) {
    return res.status(403).send('Access Denied');
  }

  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mime.lookup(ext);

    if (typeof contentType === 'string' && contentType.startsWith('image/')) {
      res.sendFile(notFoundImagePath);
    } else {
      res.status(404).sendFile(notFoundHTMLPath);
    }
  }
});

// Application routes
app.use('/api/v1', routes);

//Testing
app.get('/', async (req: Request, res: Response) => {
  res.send('Working Successfully');
});

//global error handler
app.use(globalErrorHandler);

//handle not found
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(status.NOT_FOUND).json({
    success: false,
    message: 'Not Found',
    errorMessages: [
      {
        path: req.originalUrl,
        message: 'API Not Found',
      },
    ],
  });
  next();
});

export default app;
