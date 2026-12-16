// This file deletes only the object identified by the supplied key.
const { DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getS3Context } = require('./client');

async function deleteObject(key) {
  if (!key) throw new Error('Give the exact object key to delete.');

  const { client, bucket } = getS3Context();
  const command = new DeleteObjectCommand({ Bucket: bucket, Key: key });

  // Run this only for a practice file you intend to remove.
  return client.send(command);
}

module.exports = { deleteObject };
