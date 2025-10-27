import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from './config/config';
import imageRoutes from './routes/imageRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { uploadErrorHandler } from './middleware/upload';

export function createApp(): Application {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: config.allowedOrigins,
      credentials: true,
    })
  );

  // Compression
  app.use(compression());

  // Body parsing
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMaxRequests,
    message: {
      success: false,
      error: 'Too many requests, please try again later',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use(limiter);

  // Welcome route
  app.get('/', (req, res) => {
    res.json({
      service: 'ImageLab',
      description: 'High-performance image processing service',
      part_of: 'LabKit Tech Stack',
      version: '1.0.0',
      documentation: `${config.apiPrefix}/health`,
      endpoints: {
        health: `${config.apiPrefix}/health`,
        resize: `${config.apiPrefix}/resize`,
        crop: `${config.apiPrefix}/crop`,
        convert: `${config.apiPrefix}/convert`,
        colors: `${config.apiPrefix}/colors`,
        watermark: `${config.apiPrefix}/watermark`,
        compress: `${config.apiPrefix}/compress`,
        thumbnails: `${config.apiPrefix}/thumbnails`,
        metadata: `${config.apiPrefix}/metadata`,
        blur: `${config.apiPrefix}/blur`,
      },
    });
  });

  // API routes
  app.use(config.apiPrefix, imageRoutes);

  // Error handlers
  app.use(uploadErrorHandler);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
