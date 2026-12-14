// s3/ contains the code that prepares S3 requests.
// This file creates the client: the bucket region and the signing user's keys.

const { S3Client } = require('@aws-sdk/client-s3');

const s3Client = new S3Client({
  // The client must use the same region as the bucket.
  region: process.env.AWS_REGION,
  credentials: {
    // These values come from your local .env, not from this source file.
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Reuse this client when creating the GET URL.
module.exports = { s3Client };
