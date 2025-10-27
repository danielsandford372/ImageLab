# ImageLab

<div align="center">

**High-performance image processing service**
*Part of the LabKit Tech Stack*

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Sharp](https://img.shields.io/badge/Sharp-0.33-99CC00?logo=sharp&logoColor=white)](https://sharp.pixelplumbing.com/)

</div>

## Overview

ImageLab is a production-ready image processing microservice built with Node.js, TypeScript, and Sharp. It provides a comprehensive REST API for common image manipulation tasks including resizing, cropping, format conversion, color extraction, watermarking, and more.

### Features

- **Image Resizing** - Scale images up or down, maintain aspect ratio or force dimensions
- **Cropping** - Define crop areas by coordinates, center crops, or smart content-aware cropping
- **Format Conversion** - Convert between JPG, PNG, WebP, GIF, AVIF, and TIFF
- **Color Extraction** - Extract dominant colors and color palettes from images
- **Watermarking** - Add text watermarks with customizable position and opacity
- **Compression** - Optimize images for web with quality and compression controls
- **Thumbnail Generation** - Generate multiple thumbnail sizes in a single request
- **Metadata Extraction** - Get detailed image information and EXIF data
- **Blur/Redaction** - Blur entire images or specific regions for privacy

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Build the project
npm run build

# Start the server
npm start
```

### Development

```bash
# Run in development mode with hot reload
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## API Documentation

All endpoints support two methods of image input:

1. **File Upload**: Send image as multipart/form-data with field name `image`
2. **URL**: Send JSON body with `url` field pointing to an image

### Base URL

```
http://localhost:3000/api/v1
```

### Endpoints

#### Health Check

```http
GET /api/v1/health
```

Check service status.

**Response:**
```json
{
  "success": true,
  "message": "ImageLab API is running",
  "service": "ImageLab - Part of LabKit Tech Stack",
  "version": "1.0.0"
}
```

---

#### Resize Image

```http
POST /api/v1/resize
```

Scale images to specific dimensions with various fit options.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file (multipart upload) |
| `url` | string | * | Image URL (alternative to file upload) |
| `width` | integer | ✓ | Target width in pixels |
| `height` | integer | ✓ | Target height in pixels |
| `fit` | string | | Fit mode: `cover`, `contain`, `fill`, `inside`, `outside` (default: `cover`) |
| `maintainAspectRatio` | boolean | | Maintain aspect ratio (default: `true`) |
| `format` | string | | Output format: `jpeg`, `png`, `webp`, `avif`, `tiff`, `gif` |
| `quality` | integer | | Quality 1-100 (default: 80) |

*Either `image` or `url` is required

**Example:**

```bash
# Using file upload
curl -X POST http://localhost:3000/api/v1/resize \
  -F "image=@photo.jpg" \
  -F "width=800" \
  -F "height=600" \
  -F "fit=cover" \
  -F "format=webp" \
  --output resized.webp

# Using URL
curl -X POST http://localhost:3000/api/v1/resize \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/image.jpg","width":800,"height":600}' \
  --output resized.jpg
```

---

#### Crop Image

```http
POST /api/v1/crop
```

Extract a rectangular region from an image.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file (multipart upload) |
| `url` | string | * | Image URL |
| `width` | integer | ✓ | Crop width in pixels |
| `height` | integer | ✓ | Crop height in pixels |
| `x` | integer | ** | Left offset (manual crop) |
| `y` | integer | ** | Top offset (manual crop) |
| `centerCrop` | boolean | | Crop from center |
| `smartCrop` | boolean | | Content-aware cropping |
| `format` | string | | Output format |
| `quality` | integer | | Quality 1-100 |

**Either `image` or `url` is required
***Required for manual cropping (unless using `centerCrop` or `smartCrop`)

**Example:**

```bash
# Center crop
curl -X POST http://localhost:3000/api/v1/crop \
  -F "image=@photo.jpg" \
  -F "width=500" \
  -F "height=500" \
  -F "centerCrop=true" \
  --output cropped.jpg

# Manual crop with coordinates
curl -X POST http://localhost:3000/api/v1/crop \
  -F "image=@photo.jpg" \
  -F "x=100" \
  -F "y=100" \
  -F "width=500" \
  -F "height=500" \
  --output cropped.jpg

# Smart crop (content-aware)
curl -X POST http://localhost:3000/api/v1/crop \
  -F "image=@photo.jpg" \
  -F "width=800" \
  -F "height=600" \
  -F "smartCrop=true" \
  --output cropped.jpg
```

---

#### Convert Format

```http
POST /api/v1/convert
```

Convert images between different formats.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |
| `format` | string | ✓ | Target format: `jpeg`, `png`, `webp`, `avif`, `tiff`, `gif` |
| `quality` | integer | | Quality 1-100 |
| `progressive` | boolean | | Progressive encoding |
| `compressionLevel` | integer | | PNG compression 0-9 |

**Example:**

```bash
# Convert to WebP
curl -X POST http://localhost:3000/api/v1/convert \
  -F "image=@photo.jpg" \
  -F "format=webp" \
  -F "quality=85" \
  --output converted.webp

# Convert to AVIF with high quality
curl -X POST http://localhost:3000/api/v1/convert \
  -F "image=@photo.png" \
  -F "format=avif" \
  -F "quality=90" \
  --output converted.avif
```

---

#### Extract Colors

```http
POST /api/v1/colors
```

Extract dominant colors and color palette from an image.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |

**Response:**

```json
{
  "success": true,
  "data": {
    "dominant": "#3a5f8c",
    "palette": [
      {
        "hex": "#3a5f8c",
        "rgb": [58, 95, 140],
        "population": 1523
      },
      {
        "hex": "#f4e8d0",
        "rgb": [244, 232, 208],
        "population": 892
      }
    ]
  }
}
```

**Example:**

```bash
curl -X POST http://localhost:3000/api/v1/colors \
  -F "image=@photo.jpg"
```

---

#### Add Watermark

```http
POST /api/v1/watermark
```

Add text watermark to an image.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |
| `text` | string | ✓ | Watermark text |
| `position` | string | | Position: `center`, `top-left`, `top-right`, `bottom-left`, `bottom-right`, `top`, `bottom`, `left`, `right` (default: `bottom-right`) |
| `opacity` | float | | Opacity 0.0-1.0 (default: 0.5) |
| `fontSize` | integer | | Font size in pixels (default: 24) |
| `fontColor` | string | | Font color (default: `white`) |
| `offsetX` | integer | | Horizontal offset in pixels (default: 10) |
| `offsetY` | integer | | Vertical offset in pixels (default: 10) |

**Example:**

```bash
curl -X POST http://localhost:3000/api/v1/watermark \
  -F "image=@photo.jpg" \
  -F "text=© 2024 LabKit" \
  -F "position=bottom-right" \
  -F "opacity=0.7" \
  -F "fontSize=32" \
  --output watermarked.jpg
```

---

#### Compress Image

```http
POST /api/v1/compress
```

Optimize and compress images for web delivery.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |
| `quality` | integer | | Quality 1-100 (default: 80) |
| `progressive` | boolean | | Progressive encoding |
| `compressionLevel` | integer | | PNG compression 0-9 |
| `format` | string | | Output format |

**Example:**

```bash
# Compress JPEG
curl -X POST http://localhost:3000/api/v1/compress \
  -F "image=@photo.jpg" \
  -F "quality=75" \
  -F "progressive=true" \
  --output compressed.jpg

# Compress and convert to WebP
curl -X POST http://localhost:3000/api/v1/compress \
  -F "image=@photo.png" \
  -F "format=webp" \
  -F "quality=80" \
  --output compressed.webp
```

---

#### Generate Thumbnails

```http
POST /api/v1/thumbnails
```

Generate multiple thumbnail sizes in one request.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |
| `sizes` | JSON | ✓ | Array of size objects `[{width, height, name?}]` |
| `fit` | string | | Fit mode (default: `cover`) |
| `format` | string | | Output format |
| `quality` | integer | | Quality 1-100 |

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "name": "small",
      "width": 150,
      "height": 150,
      "data": "base64-encoded-image...",
      "format": "jpeg"
    },
    {
      "name": "medium",
      "width": 300,
      "height": 300,
      "data": "base64-encoded-image...",
      "format": "jpeg"
    }
  ]
}
```

**Example:**

```bash
curl -X POST http://localhost:3000/api/v1/thumbnails \
  -F "image=@photo.jpg" \
  -F 'sizes=[{"width":150,"height":150,"name":"small"},{"width":300,"height":300,"name":"medium"}]' \
  -F "format=webp"
```

---

#### Get Metadata

```http
POST /api/v1/metadata
```

Extract detailed metadata and EXIF information from an image.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |

**Response:**

```json
{
  "success": true,
  "data": {
    "format": "jpeg",
    "width": 1920,
    "height": 1080,
    "space": "srgb",
    "channels": 3,
    "depth": "uchar",
    "density": 72,
    "hasAlpha": false,
    "orientation": 1,
    "size": 245678,
    "aspectRatio": 1.7778
  }
}
```

**Example:**

```bash
curl -X POST http://localhost:3000/api/v1/metadata \
  -F "image=@photo.jpg"
```

---

#### Blur Image

```http
POST /api/v1/blur
```

Blur entire image or specific regions for privacy/redaction.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `image` | file | * | Image file |
| `url` | string | * | Image URL |
| `sigma` | float | | Blur strength 0.3-1000 (default: 10) |
| `x` | integer | | Region left offset (for partial blur) |
| `y` | integer | | Region top offset (for partial blur) |
| `width` | integer | | Region width (for partial blur) |
| `height` | integer | | Region height (for partial blur) |

**Example:**

```bash
# Blur entire image
curl -X POST http://localhost:3000/api/v1/blur \
  -F "image=@photo.jpg" \
  -F "sigma=20" \
  --output blurred.jpg

# Blur specific region (e.g., face redaction)
curl -X POST http://localhost:3000/api/v1/blur \
  -F "image=@photo.jpg" \
  -F "x=300" \
  -F "y=200" \
  -F "width=150" \
  -F "height=200" \
  -F "sigma=30" \
  --output redacted.jpg
```

---

## Configuration

Configuration is managed through environment variables. Copy `.env.example` to `.env` and adjust as needed:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# API Configuration
API_PREFIX=/api/v1
MAX_FILE_SIZE=10485760  # 10MB in bytes
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# Image Processing
MAX_IMAGE_DIMENSION=4096
DEFAULT_QUALITY=80
TEMP_UPLOAD_DIR=./uploads/temp
```

## Docker Support

Build and run ImageLab using Docker:

```bash
# Build image
docker build -t imagelab .

# Run container
docker run -p 3000:3000 -e PORT=3000 imagelab
```

## Architecture

ImageLab follows a clean architecture pattern:

```
src/
├── config/          # Configuration and environment
├── controllers/     # HTTP request handlers
├── middleware/      # Express middleware (auth, validation, errors)
├── routes/          # API route definitions
├── services/        # Business logic and image processing
├── types/           # TypeScript type definitions
├── utils/           # Helper functions and utilities
├── app.ts           # Express app setup
└── index.ts         # Server entry point
```

### Technology Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.3
- **Framework**: Express.js
- **Image Processing**: Sharp (libvips)
- **Color Extraction**: node-vibrant
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer

## Performance

ImageLab is built on Sharp, which uses libvips for blazing-fast image processing:

- Processes typical images in 20-100ms
- Supports images up to 4096x4096 by default (configurable)
- Memory-efficient streaming processing
- Automatic color space conversion
- Multi-threaded native processing

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Detailed error message"
}
```

Common HTTP status codes:
- `400` - Validation error or bad request
- `404` - Endpoint not found
- `413` - File too large
- `429` - Rate limit exceeded
- `500` - Internal server error

## Security

ImageLab includes multiple security features:

- **Helmet.js** - Security headers
- **CORS** - Configurable origin restrictions
- **Rate Limiting** - Prevent abuse
- **File Size Limits** - Prevent DoS attacks
- **Format Validation** - Only allow supported image formats
- **Input Sanitization** - Validate all user inputs

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## Linting

```bash
# Run ESLint
npm run lint
```

## Contributing

ImageLab is part of the LabKit tech stack. For contributions, please follow the LabKit contribution guidelines.

## License

MIT

---

<div align="center">

**ImageLab** - Part of the **LabKit Tech Stack**

Built with ❤️ using Node.js, TypeScript, and Sharp

</div>
