import { Router } from 'express';
import { imageController } from '../controllers/imageController';
import { upload } from '../middleware/upload';

const router = Router();

/**
 * ImageLab API Routes - Part of LabKit Tech Stack
 *
 * All endpoints support both file upload and URL-based image input
 * - File upload: multipart/form-data with 'image' field
 * - URL: JSON body with 'url' field
 */

// Health check
router.get('/health', imageController.healthCheck.bind(imageController));

// Image resizing
router.post('/resize', upload.single('image'), imageController.resize.bind(imageController));

// Image cropping
router.post('/crop', upload.single('image'), imageController.crop.bind(imageController));

// Format conversion
router.post('/convert', upload.single('image'), imageController.convert.bind(imageController));

// Color extraction
router.post('/colors', upload.single('image'), imageController.extractColors.bind(imageController));

// Watermarking
router.post('/watermark', upload.single('image'), imageController.watermark.bind(imageController));

// Compression/optimization
router.post('/compress', upload.single('image'), imageController.compress.bind(imageController));

// Thumbnail generation
router.post('/thumbnails', upload.single('image'), imageController.generateThumbnails.bind(imageController));

// Metadata extraction
router.post('/metadata', upload.single('image'), imageController.getMetadata.bind(imageController));

// Blur/redaction
router.post('/blur', upload.single('image'), imageController.blur.bind(imageController));

export default router;
