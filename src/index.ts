import { createApp } from './app';
import { config } from './config/config';
import fs from 'fs';
import path from 'path';

// Ensure upload directory exists
const uploadDir = config.tempUploadDir;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const app = createApp();

const server = app.listen(config.port, () => {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║                                                        ║');
  console.log('║                      ImageLab                          ║');
  console.log('║         Part of the LabKit Tech Stack                  ║');
  console.log('║                                                        ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on port ${config.port}`);
  console.log(`📍 Environment: ${config.nodeEnv}`);
  console.log(`🔗 API endpoint: http://localhost:${config.port}${config.apiPrefix}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  - POST ${config.apiPrefix}/resize        - Resize images`);
  console.log(`  - POST ${config.apiPrefix}/crop          - Crop images`);
  console.log(`  - POST ${config.apiPrefix}/convert       - Convert formats`);
  console.log(`  - POST ${config.apiPrefix}/colors        - Extract colors`);
  console.log(`  - POST ${config.apiPrefix}/watermark     - Add watermarks`);
  console.log(`  - POST ${config.apiPrefix}/compress      - Compress images`);
  console.log(`  - POST ${config.apiPrefix}/thumbnails    - Generate thumbnails`);
  console.log(`  - POST ${config.apiPrefix}/metadata      - Get metadata`);
  console.log(`  - POST ${config.apiPrefix}/blur          - Blur images`);
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

export default app;
