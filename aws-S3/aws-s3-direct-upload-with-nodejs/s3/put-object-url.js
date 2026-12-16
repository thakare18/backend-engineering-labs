// This file creates temporary permission to upload one object to a private bucket.
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { getS3Context, getExpiry } = require('./client');

async function getUploadUrl(fileName, contentType) {
  if (!fileName || /[\\/]/.test(fileName)) {
    throw new Error('Give a file name such as photo.jpg, without a local folder path.');
  }
  if (!contentType || !contentType.includes('/')) {
    throw new Error('Give the Content-Type, such as image/jpeg or video/mp4.');
  }

  const { client, bucket } = getS3Context();
  const expiresIn = getExpiry('PUT_URL_EXPIRES_IN', 60);

  // S3 uses one full key, not real folders. Do not start it with "/".
  // The time number helps separate uploads with the same original file name.
  const key = `uploads/user-uploads/${Date.now()}-${fileName}`;
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });

  // Sign the PUT request locally. No file bytes are sent by this function.
  const url = await getSignedUrl(client, command, {
    expiresIn,
    // The upload must send the same Content-Type header used here.
    signableHeaders: new Set(['content-type']),
  });

  return { key, contentType, expiresIn, url };
}

module.exports = { getUploadUrl };
