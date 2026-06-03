import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { cloudinary } from '../config/cloudinary';

// Use memory storage - files will be in req.files
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}`));
    }
  },
});

/**
 * Middleware to handle multiple file uploads
 * Accepts 'document' (required) and 'profile_image' (optional)
 */
export const uploadDocumentToCloudinary = upload.fields([
  { name: 'document', maxCount: 1 },
  { name: 'profile_image', maxCount: 1 },
]);

/**
 * Helper function to upload a single file buffer to Cloudinary
 * Returns the public Cloudinary URL
 */
export const uploadToCloudinary = async (file: Express.Multer.File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'uploads',
        public_id: `${Date.now()}-${sanitizedFilename}`,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error('Cloudinary upload returned undefined result'));
        resolve(result.secure_url);
      }
    );
    uploadStream.end(file.buffer);
  });
};

export const handleMulterError = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB.',
      });
    }

    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`,
    });
  }

  if (err instanceof Error) {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed',
    });
  }

  next();
};
