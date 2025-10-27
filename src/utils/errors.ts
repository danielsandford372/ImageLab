export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class UnsupportedFormatError extends AppError {
  constructor(format: string) {
    super(`Unsupported image format: ${format}`, 400);
  }
}

export class FileTooLargeError extends AppError {
  constructor(maxSize: number) {
    super(`File size exceeds maximum allowed size of ${maxSize} bytes`, 413);
  }
}

export class ImageProcessingError extends AppError {
  constructor(message: string) {
    super(`Image processing failed: ${message}`, 500);
  }
}
