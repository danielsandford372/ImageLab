import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || '/api/v1',

  // File Upload
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB default
  tempUploadDir: process.env.TEMP_UPLOAD_DIR || path.join(process.cwd(), 'uploads', 'temp'),
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),

  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),

  // Image Processing
  maxImageDimension: parseInt(process.env.MAX_IMAGE_DIMENSION || '4096', 10),
  defaultQuality: parseInt(process.env.DEFAULT_QUALITY || '80', 10),

  // Supported formats
  supportedFormats: ['jpeg', 'jpg', 'png', 'webp', 'gif', 'avif', 'tiff'] as const,
  supportedOutputFormats: ['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff'] as const,
};

export type SupportedFormat = typeof config.supportedFormats[number];
export type SupportedOutputFormat = typeof config.supportedOutputFormats[number];
