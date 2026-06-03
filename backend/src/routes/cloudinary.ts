import express from 'express';
import { cloudinary } from '../config/cloudinary';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.post('/signature', protect, (req, res) => {
  const { folder = 'tasks' } = req.body;

  // Validate allowed folders
  const allowedFolders = ['tasks', 'profiles', 'uploads'];
  const targetFolder = allowedFolders.includes(folder) ? folder : 'tasks';

  const timestamp = Math.round(new Date().getTime() / 1000);

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp: timestamp,
      folder: targetFolder,
    },
    process.env.CLOUDINARY_API_SECRET!
  );

  res.json({
    signature,
    timestamp,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    folder: targetFolder,
  });
});

export default router;
