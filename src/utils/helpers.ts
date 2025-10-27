import axios from 'axios';
import { ValidationError, UnsupportedFormatError } from './errors';
import { config } from '../config/config';

export async function downloadImage(url: string): Promise<Buffer> {
  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 10000,
      maxContentLength: config.maxFileSize,
    });

    return Buffer.from(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new ValidationError(`Failed to download image from URL: ${error.message}`);
    }
    throw error;
  }
}

export function validateImageFormat(format: string): void {
  const normalizedFormat = format.toLowerCase().replace('jpg', 'jpeg');
  if (!config.supportedFormats.includes(normalizedFormat as any)) {
    throw new UnsupportedFormatError(format);
  }
}

export function validateOutputFormat(format: string): void {
  const normalizedFormat = format.toLowerCase().replace('jpg', 'jpeg');
  if (!config.supportedOutputFormats.includes(normalizedFormat as any)) {
    throw new UnsupportedFormatError(format);
  }
}

export function parsePositionToCoordinates(
  position: string,
  imageWidth: number,
  imageHeight: number,
  overlayWidth: number,
  overlayHeight: number,
  offsetX: number = 0,
  offsetY: number = 0
): { x: number; y: number } {
  let x = 0;
  let y = 0;

  switch (position) {
    case 'center':
      x = Math.floor((imageWidth - overlayWidth) / 2);
      y = Math.floor((imageHeight - overlayHeight) / 2);
      break;
    case 'top-left':
      x = 0;
      y = 0;
      break;
    case 'top-right':
      x = imageWidth - overlayWidth;
      y = 0;
      break;
    case 'bottom-left':
      x = 0;
      y = imageHeight - overlayHeight;
      break;
    case 'bottom-right':
      x = imageWidth - overlayWidth;
      y = imageHeight - overlayHeight;
      break;
    case 'top':
      x = Math.floor((imageWidth - overlayWidth) / 2);
      y = 0;
      break;
    case 'bottom':
      x = Math.floor((imageWidth - overlayWidth) / 2);
      y = imageHeight - overlayHeight;
      break;
    case 'left':
      x = 0;
      y = Math.floor((imageHeight - overlayHeight) / 2);
      break;
    case 'right':
      x = imageWidth - overlayWidth;
      y = Math.floor((imageHeight - overlayHeight) / 2);
      break;
    default:
      throw new ValidationError(`Invalid position: ${position}`);
  }

  return { x: x + offsetX, y: y + offsetY };
}

export function normalizeFormat(format: string): string {
  return format.toLowerCase() === 'jpg' ? 'jpeg' : format.toLowerCase();
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
