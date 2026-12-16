// s3/ contains the code that prepares S3 requests.
// This file shares the bucket settings and the AWS client used by the examples.
const { S3Client } = require('@aws-sdk/client-s3');

let client;

function getS3Context() {
  // Node loads these values from .env before it starts index.js.
  const required = ['AWS_REGION', 'S3_BUCKET', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'];
  for (const name of required) {
    if (!process.env[name]) throw new Error(`Add ${name} to your local .env file.`);
  }

  if (!client) {
    client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        // The keys stay in Node.js. They are not sent to the upload client.
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
      // Modern SDKs can add an empty-body checksum when signing a PUT.
      // The file is supplied later in Postman, so calculate it only when required.
      requestChecksumCalculation: 'WHEN_REQUIRED',
    });
  }

  return { client, bucket: process.env.S3_BUCKET };
}

function getExpiry(variableName, defaultSeconds) {
  const seconds = Number(process.env[variableName] || defaultSeconds);
  // AWS Signature Version 4 supports up to seven days (604800 seconds).
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 604800) {
    throw new Error(`${variableName} must be a whole number from 1 to 604800.`);
  }
  return seconds;
}

module.exports = { getS3Context, getExpiry };
