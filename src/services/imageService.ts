import sharp, { Sharp } from 'sharp';
import Vibrant from 'node-vibrant';
import {
  ResizeOptions,
  CropOptions,
  ConvertOptions,
  WatermarkOptions,
  CompressOptions,
  ThumbnailOptions,
  BlurOptions,
  ColorPalette,
  ImageMetadata,
} from '../types';
import { config } from '../config/config';
import {
  ValidationError,
  ImageProcessingError,
  UnsupportedFormatError,
} from '../utils/errors';
import { normalizeFormat, clamp, parsePositionToCoordinates } from '../utils/helpers';

export class ImageService {
  /**
   * Resize an image
   */
  async resize(imageBuffer: Buffer, options: ResizeOptions): Promise<Buffer> {
    try {
      const { width, height, fit = 'cover', maintainAspectRatio = true, format, quality } = options;

      if (!width && !height) {
        throw new ValidationError('At least one of width or height must be specified');
      }

      let pipeline = sharp(imageBuffer);

      const resizeOptions: any = {};

      if (maintainAspectRatio) {
        resizeOptions.fit = fit;
      } else {
        resizeOptions.fit = 'fill';
      }

      if (width) resizeOptions.width = clamp(width, 1, config.maxImageDimension);
      if (height) resizeOptions.height = clamp(height, 1, config.maxImageDimension);

      pipeline = pipeline.resize(resizeOptions);

      if (format) {
        const normalizedFormat = normalizeFormat(format);
        pipeline = this.applyFormat(pipeline, normalizedFormat, quality);
      }

      return await pipeline.toBuffer();
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Crop an image
   */
  async crop(imageBuffer: Buffer, options: CropOptions): Promise<Buffer> {
    try {
      const { x, y, width, height, centerCrop, smartCrop, format, quality } = options;

      if (!width || !height) {
        throw new ValidationError('Width and height are required for cropping');
      }

      let pipeline = sharp(imageBuffer);
      const metadata = await pipeline.metadata();

      if (centerCrop) {
        // Center crop
        const imageWidth = metadata.width || 0;
        const imageHeight = metadata.height || 0;
        const cropX = Math.floor((imageWidth - width) / 2);
        const cropY = Math.floor((imageHeight - height) / 2);

        pipeline = pipeline.extract({
          left: Math.max(0, cropX),
          top: Math.max(0, cropY),
          width: Math.min(width, imageWidth),
          height: Math.min(height, imageHeight),
        });
      } else if (smartCrop) {
        // Smart crop using entropy-based attention
        pipeline = pipeline.resize(width, height, {
          fit: 'cover',
          position: 'entropy',
        });
      } else {
        // Manual crop with coordinates
        if (x === undefined || y === undefined) {
          throw new ValidationError('x and y coordinates are required for manual cropping');
        }

        pipeline = pipeline.extract({
          left: Math.max(0, x),
          top: Math.max(0, y),
          width,
          height,
        });
      }

      if (format) {
        const normalizedFormat = normalizeFormat(format);
        pipeline = this.applyFormat(pipeline, normalizedFormat, quality);
      }

      return await pipeline.toBuffer();
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Convert image format
   */
  async convert(imageBuffer: Buffer, options: ConvertOptions): Promise<Buffer> {
    try {
      const { format, quality, progressive, compressionLevel } = options;
      const normalizedFormat = normalizeFormat(format);

      let pipeline = sharp(imageBuffer);
      pipeline = this.applyFormat(pipeline, normalizedFormat, quality, progressive, compressionLevel);

      return await pipeline.toBuffer();
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Extract dominant colors from an image
   */
  async extractColors(imageBuffer: Buffer): Promise<ColorPalette> {
    try {
      const vibrant = new Vibrant(imageBuffer);
      const palette = await vibrant.getPalette();

      const colors = Object.entries(palette)
        .filter(([, swatch]) => swatch !== null)
        .map(([, swatch]) => ({
          hex: swatch!.hex,
          rgb: swatch!.rgb as [number, number, number],
          population: swatch!.population,
        }))
        .sort((a, b) => b.population - a.population);

      return {
        dominant: colors[0]?.hex || '#000000',
        palette: colors,
      };
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Add watermark to an image
   */
  async watermark(imageBuffer: Buffer, options: WatermarkOptions): Promise<Buffer> {
    try {
      const {
        text,
        position = 'bottom-right',
        opacity = 0.5,
        fontSize = 24,
        fontColor = 'white',
        offsetX = 10,
        offsetY = 10,
      } = options;

      if (!text) {
        throw new ValidationError('Watermark text is required');
      }

      const pipeline = sharp(imageBuffer);
      const metadata = await pipeline.metadata();
      const imageWidth = metadata.width || 0;
      const imageHeight = metadata.height || 0;

      // Create SVG text watermark
      const textOpacity = clamp(opacity, 0, 1);
      const svgText = `
        <svg width="${imageWidth}" height="${imageHeight}">
          <text
            x="50%"
            y="50%"
            font-size="${fontSize}"
            fill="${fontColor}"
            fill-opacity="${textOpacity}"
            text-anchor="middle"
            dominant-baseline="middle"
          >${text}</text>
        </svg>
      `;

      const textBuffer = Buffer.from(svgText);
      const textImage = await sharp(textBuffer).png().toBuffer();
      const textMetadata = await sharp(textImage).metadata();

      const coords = parsePositionToCoordinates(
        position,
        imageWidth,
        imageHeight,
        textMetadata.width || 0,
        textMetadata.height || 0,
        offsetX,
        offsetY
      );

      return await pipeline
        .composite([
          {
            input: textImage,
            top: coords.y,
            left: coords.x,
          },
        ])
        .toBuffer();
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Compress/optimize an image
   */
  async compress(imageBuffer: Buffer, options: CompressOptions): Promise<Buffer> {
    try {
      const { quality, progressive, compressionLevel, format } = options;

      let pipeline = sharp(imageBuffer);
      const metadata = await pipeline.metadata();
      const imageFormat = format ? normalizeFormat(format) : metadata.format || 'jpeg';

      pipeline = this.applyFormat(pipeline, imageFormat, quality, progressive, compressionLevel);

      return await pipeline.toBuffer();
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Generate multiple thumbnails at different sizes
   */
  async generateThumbnails(
    imageBuffer: Buffer,
    options: ThumbnailOptions
  ): Promise<Array<{ name: string; buffer: Buffer; width: number; height: number }>> {
    try {
      const { sizes, fit = 'cover', format, quality } = options;

      if (!sizes || sizes.length === 0) {
        throw new ValidationError('At least one thumbnail size must be specified');
      }

      const thumbnails = await Promise.all(
        sizes.map(async (size, index) => {
          let pipeline = sharp(imageBuffer);

          pipeline = pipeline.resize(size.width, size.height, { fit });

          if (format) {
            const normalizedFormat = normalizeFormat(format);
            pipeline = this.applyFormat(pipeline, normalizedFormat, quality);
          }

          const buffer = await pipeline.toBuffer();
          const name = size.name || `thumbnail_${size.width}x${size.height}`;

          return {
            name,
            buffer,
            width: size.width,
            height: size.height,
          };
        })
      );

      return thumbnails;
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Get image metadata
   */
  async getMetadata(imageBuffer: Buffer): Promise<ImageMetadata> {
    try {
      const pipeline = sharp(imageBuffer);
      const metadata = await pipeline.metadata();
      const stats = await pipeline.stats();

      return {
        format: metadata.format || 'unknown',
        width: metadata.width || 0,
        height: metadata.height || 0,
        space: metadata.space || 'unknown',
        channels: metadata.channels || 0,
        depth: metadata.depth || 'unknown',
        density: metadata.density,
        hasAlpha: metadata.hasAlpha || false,
        orientation: metadata.orientation,
        size: imageBuffer.length,
        aspectRatio: metadata.width && metadata.height ? metadata.width / metadata.height : 0,
      };
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Blur an image or specific region
   */
  async blur(imageBuffer: Buffer, options: BlurOptions): Promise<Buffer> {
    try {
      const { sigma = 10, x, y, width, height } = options;

      let pipeline = sharp(imageBuffer);

      if (x !== undefined && y !== undefined && width && height) {
        // Blur specific region
        const metadata = await pipeline.metadata();

        // Extract the region to blur
        const regionBuffer = await sharp(imageBuffer)
          .extract({ left: x, top: y, width, height })
          .blur(clamp(sigma, 0.3, 1000))
          .toBuffer();

        // Composite the blurred region back
        pipeline = pipeline.composite([
          {
            input: regionBuffer,
            top: y,
            left: x,
          },
        ]);
      } else {
        // Blur entire image
        pipeline = pipeline.blur(clamp(sigma, 0.3, 1000));
      }

      return await pipeline.toBuffer();
    } catch (error) {
      throw new ImageProcessingError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Apply format-specific options to a Sharp pipeline
   */
  private applyFormat(
    pipeline: Sharp,
    format: string,
    quality?: number,
    progressive?: boolean,
    compressionLevel?: number
  ): Sharp {
    const effectiveQuality = quality || config.defaultQuality;

    switch (format) {
      case 'jpeg':
        return pipeline.jpeg({
          quality: clamp(effectiveQuality, 1, 100),
          progressive: progressive !== false,
        });
      case 'png':
        return pipeline.png({
          compressionLevel: compressionLevel !== undefined
            ? clamp(compressionLevel, 0, 9)
            : 6,
          progressive: progressive !== false,
        });
      case 'webp':
        return pipeline.webp({
          quality: clamp(effectiveQuality, 1, 100),
        });
      case 'avif':
        return pipeline.avif({
          quality: clamp(effectiveQuality, 1, 100),
        });
      case 'tiff':
        return pipeline.tiff({
          quality: clamp(effectiveQuality, 1, 100),
        });
      case 'gif':
        return pipeline.gif();
      default:
        throw new UnsupportedFormatError(format);
    }
  }
}

export const imageService = new ImageService();
