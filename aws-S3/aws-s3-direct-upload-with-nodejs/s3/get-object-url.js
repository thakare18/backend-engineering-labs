// This file creates a temporary link for viewing an existing private object.
const { GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { getS3Context, getExpiry } = require('./client');

async function getObjectUrl(key) {
  if (!key) throw new Error('Give the exact object key to view.');

  const { client, bucket } = getS3Context();
  const expiresIn = getExpiry('GET_URL_EXPIRES_IN', 20);
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });

  // A PUT link uploads a file. A separate GET link is needed to view it.
  const url = await getSignedUrl(client, command, { expiresIn });
  return { key, expiresIn, url };
}

module.exports = { getObjectUrl };
