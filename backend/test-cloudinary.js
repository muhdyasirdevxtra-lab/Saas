const dotenv = require('dotenv');
const { v2: cloudinary } = require('cloudinary');
const fs = require('fs');

// Load environment variables
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function runTest() {
  console.log('1. Generating Cloudinary Signature (Simulating Backend)...');
  const timestamp = Math.round(new Date().getTime() / 1000);
  const folder = 'tasks';
  
  const signature = cloudinary.utils.api_sign_request(
    { timestamp: timestamp, folder: folder },
    process.env.CLOUDINARY_API_SECRET
  );

  console.log(`- Signature generated: ${signature}`);
  console.log(`- Timestamp: ${timestamp}`);

  console.log('\n2. Simulating Mobile App direct upload to Cloudinary with Signature...');
  
  // Create a 1x1 transparent PNG to upload
  const dummyImageBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==',
    'base64'
  );

  const formData = new FormData();
  formData.append('file', new Blob([dummyImageBuffer], { type: 'image/png' }));
  formData.append('signature', signature);
  formData.append('timestamp', timestamp.toString());
  formData.append('api_key', process.env.CLOUDINARY_API_KEY);
  formData.append('folder', folder);

  try {
    const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await uploadRes.json();
    
    if (!uploadRes.ok) {
      console.error('Upload Failed!', data);
      return;
    }

    console.log('\n✅ Upload Successful!');
    console.log(`- Secure URL: ${data.secure_url}`);
    console.log(`- Format: ${data.format}`);
    console.log(`- Public ID: ${data.public_id}`);
    
  } catch (error) {
    console.error('Error during fetch:', error);
  }
}

runTest();
