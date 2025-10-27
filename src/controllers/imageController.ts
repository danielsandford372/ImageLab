import { Request, Response, NextFunction } from 'express';
import { imageService } from '../services/imageService';
import { downloadImage } from '../utils/helpers';
import { ValidationError } from '../utils/errors';
import {
  ResizeOptions,
  CropOptions,
  ConvertOptions,
  WatermarkOptions,
  CompressOptions,
  ThumbnailOptions,
  BlurOptions,
} from '../types';

export class ImageController {
  /**
   * Resize image endpoint
   */
  async resize(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const options: ResizeOptions = {
        width: req.body.width ? parseInt(req.body.width) : undefined,
        height: req.body.height ? parseInt(req.body.height) : undefined,
        fit: req.body.fit || 'cover',
        maintainAspectRatio: req.body.maintainAspectRatio !== 'false',
        format: req.body.format,
        quality: req.body.quality ? parseInt(req.body.quality) : undefined,
      };

      const result = await imageService.resize(imageBuffer, options);
      this.sendImageResponse(res, result, options.format);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Crop image endpoint
   */
  async crop(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const options: CropOptions = {
        x: req.body.x ? parseInt(req.body.x) : undefined,
        y: req.body.y ? parseInt(req.body.y) : undefined,
        width: parseInt(req.body.width),
        height: parseInt(req.body.height),
        centerCrop: req.body.centerCrop === 'true',
        smartCrop: req.body.smartCrop === 'true',
        format: req.body.format,
        quality: req.body.quality ? parseInt(req.body.quality) : undefined,
      };

      const result = await imageService.crop(imageBuffer, options);
      this.sendImageResponse(res, result, options.format);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Convert image format endpoint
   */
  async convert(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const options: ConvertOptions = {
        format: req.body.format,
        quality: req.body.quality ? parseInt(req.body.quality) : undefined,
        progressive: req.body.progressive === 'true',
        compressionLevel: req.body.compressionLevel ? parseInt(req.body.compressionLevel) : undefined,
      };

      if (!options.format) {
        throw new ValidationError('Target format is required');
      }

      const result = await imageService.convert(imageBuffer, options);
      this.sendImageResponse(res, result, options.format);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Extract colors endpoint
   */
  async extractColors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const result = await imageService.extractColors(imageBuffer);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add watermark endpoint
   */
  async watermark(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const options: WatermarkOptions = {
        text: req.body.text,
        position: req.body.position || 'bottom-right',
        opacity: req.body.opacity ? parseFloat(req.body.opacity) : 0.5,
        fontSize: req.body.fontSize ? parseInt(req.body.fontSize) : 24,
        fontColor: req.body.fontColor || 'white',
        offsetX: req.body.offsetX ? parseInt(req.body.offsetX) : 10,
        offsetY: req.body.offsetY ? parseInt(req.body.offsetY) : 10,
      };

      const result = await imageService.watermark(imageBuffer, options);
      this.sendImageResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Compress/optimize image endpoint
   */
  async compress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const options: CompressOptions = {
        quality: req.body.quality ? parseInt(req.body.quality) : undefined,
        progressive: req.body.progressive === 'true',
        compressionLevel: req.body.compressionLevel ? parseInt(req.body.compressionLevel) : undefined,
        format: req.body.format,
      };

      const result = await imageService.compress(imageBuffer, options);
      this.sendImageResponse(res, result, options.format);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate thumbnails endpoint
   */
  async generateThumbnails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);

      let sizes;
      try {
        sizes = typeof req.body.sizes === 'string'
          ? JSON.parse(req.body.sizes)
          : req.body.sizes;
      } catch {
        throw new ValidationError('Invalid sizes format. Expected JSON array.');
      }

      const options: ThumbnailOptions = {
        sizes,
        fit: req.body.fit || 'cover',
        format: req.body.format,
        quality: req.body.quality ? parseInt(req.body.quality) : undefined,
      };

      const thumbnails = await imageService.generateThumbnails(imageBuffer, options);

      // Convert buffers to base64 for JSON response
      const response = thumbnails.map((thumb) => ({
        name: thumb.name,
        width: thumb.width,
        height: thumb.height,
        data: thumb.buffer.toString('base64'),
        format: options.format || 'original',
      }));

      res.json({
        success: true,
        data: response,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get metadata endpoint
   */
  async getMetadata(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const metadata = await imageService.getMetadata(imageBuffer);

      res.json({
        success: true,
        data: metadata,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Blur image endpoint
   */
  async blur(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const imageBuffer = await this.getImageBuffer(req);
      const options: BlurOptions = {
        sigma: req.body.sigma ? parseFloat(req.body.sigma) : 10,
        x: req.body.x ? parseInt(req.body.x) : undefined,
        y: req.body.y ? parseInt(req.body.y) : undefined,
        width: req.body.width ? parseInt(req.body.width) : undefined,
        height: req.body.height ? parseInt(req.body.height) : undefined,
      };

      const result = await imageService.blur(imageBuffer, options);
      this.sendImageResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Health check endpoint
   */
  async healthCheck(req: Request, res: Response): Promise<void> {
    res.json({
      success: true,
      message: 'ImageLab API is running',
      service: 'ImageLab - Part of LabKit Tech Stack',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Helper: Get image buffer from request (file upload or URL)
   */
  private async getImageBuffer(req: Request): Promise<Buffer> {
    // Check for uploaded file
    if (req.file) {
      return req.file.buffer;
    }

    // Check for image URL in body
    if (req.body.url) {
      return await downloadImage(req.body.url);
    }

    throw new ValidationError('No image provided. Use file upload or provide URL in request body');
  }

  /**
   * Helper: Send image response with proper content type
   */
  private sendImageResponse(res: Response, buffer: Buffer, format?: string): void {
    const mimeTypes: Record<string, string> = {
      jpeg: 'image/jpeg',
      jpg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      avif: 'image/avif',
      tiff: 'image/tiff',
    };

    const contentType = format ? mimeTypes[format.toLowerCase()] || 'image/jpeg' : 'image/jpeg';

    res.set('Content-Type', contentType);
    res.send(buffer);
  }
}

export const imageController = new ImageController();
