// const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
// const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

// const s3 = new S3Client({
//   region: process.env.AWS_REGION ,
//   credentials: {
//     
//   },
// });



// async function uploadFile(fileBuffer, filename, mime, code) {
//   const key = `uploads/${code}-${filename}`;

//   const cmd = new PutObjectCommand({
//     Bucket,
//     Key: key,
//     Body: fileBuffer,
//     ContentType: mime,
//   });

//   await s3.send(cmd);
//   return key;
// }

// async function getDownloadUrl(key) {
//   const cmd = new GetObjectCommand({ Bucket, Key: key });
//   return await getSignedUrl(s3, cmd, { expiresIn: 60 * 5 }); // 5 minutes
// }

// module.exports = { uploadFile, getDownloadUrl };
require('dotenv').config();
const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

// S3 Client configuration
const s3 = new S3Client({
  region: process.env.AWS_REGION ,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
 
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  
  },
});

const Bucket = process.env.S3_BUCKET_NAME || "naveen-app1" ;

async function uploadFile(fileBuffer, filename, mime, code) {
  // Create a unique key for the file
  const timestamp = Date.now();
  const key = `uploads/${code}-${timestamp}-${filename}`;

  console.log(`Uploading to S3: Bucket=${Bucket}, Key=${key}`);

  const cmd = new PutObjectCommand({
    Bucket,
    Key: key,
    Body: fileBuffer,
    ContentType: mime,
    // Add metadata for better tracking
    Metadata: {
      originalName: filename,
      uploadCode: code,
      uploadTime: timestamp.toString()
    }
  });

  try {
    const result = await s3.send(cmd);
    console.log(`S3 upload successful: ${key}`);
    return key;
  } catch (error) {
    console.error(`S3 upload failed: ${error.message}`);
    throw error;
  }
}

async function getDownloadUrl(key) {
  console.log(`Generating download URL for key: ${key}`);
  
  const cmd = new GetObjectCommand({ 
    Bucket, 
    Key: key 
  });

  try {
    const url = await getSignedUrl(s3, cmd, { expiresIn: 60 * 15 }); 
    console.log(`Download URL generated successfully`);
    return url;
  } catch (error) {
    console.error(`Failed to generate download URL: ${error.message}`);
    throw error;
  }
}

module.exports = { uploadFile, getDownloadUrl };