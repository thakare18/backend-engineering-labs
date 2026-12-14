// s3/ contains the S3 request examples.
// This file describes a GET request and signs it for temporary read access.

const { GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { s3Client } = require('./client');

async function getObjectUrl(key) {
  // Bucket selects the container. Key selects the exact object inside it.
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
  });

  // Sign this specific GET request using the client's credentials.
  // 20 means seconds. The video finishes by testing this short lifetime.
  const url = await getSignedUrl(s3Client, command, { expiresIn: 20 });

  // Creating a URL does not download the file or prove that access is allowed.
  // S3 checks permissions when someone actually opens the URL.
  return url;
}

module.exports = { getObjectUrl };
