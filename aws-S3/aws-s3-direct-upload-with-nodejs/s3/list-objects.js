// This file asks S3 for the objects stored in the bucket.
const { ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { getS3Context } = require('./client');

async function listObjects() {
  const { client, bucket } = getS3Context();
  // Listing uses Bucket. There is no Key field for this command.
  const command = new ListObjectsV2Command({ Bucket: bucket });

  // Unlike signing a URL, send() makes an actual request to AWS.
  return client.send(command);
}

module.exports = { listObjects };
