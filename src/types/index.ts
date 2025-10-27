import { Request } from 'express';

export interface ImageFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface RequestWithFile extends Request {
  file?: ImageFile;
}

export interface ResizeOptions {
  width?: number;
  height?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  maintainAspectRatio?: boolean;
  format?: string;
  quality?: number;
}

export interface CropOptions {
  x?: number;
  y?: number;
  width: number;
  height: number;
  centerCrop?: boolean;
  smartCrop?: boolean;
  format?: string;
  quality?: number;
}

export interface ConvertOptions {
  format: string;
  quality?: number;
  progressive?: boolean;
  compressionLevel?: number;
}

export interface WatermarkOptions {
  text?: string;
  imageUrl?: string;
  position?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top' | 'bottom' | 'left' | 'right';
  opacity?: number;
  fontSize?: number;
  fontColor?: string;
  offsetX?: number;
  offsetY?: number;
}

export interface CompressOptions {
  quality?: number;
  progressive?: boolean;
  compressionLevel?: number;
  format?: string;
}

export interface ThumbnailOptions {
  sizes: Array<{ width: number; height: number; name?: string }>;
  fit?: 'cover' | 'contain' | 'fill';
  format?: string;
  quality?: number;
}

export interface BlurOptions {
  sigma?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface ColorPalette {
  dominant: string;
  palette: Array<{
    hex: string;
    rgb: [number, number, number];
    population: number;
  }>;
}

export interface ImageMetadata {
  format: string;
  width: number;
  height: number;
  space: string;
  channels: number;
  depth: string;
  density?: number;
  hasAlpha: boolean;
  orientation?: number;
  size: number;
  aspectRatio: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
