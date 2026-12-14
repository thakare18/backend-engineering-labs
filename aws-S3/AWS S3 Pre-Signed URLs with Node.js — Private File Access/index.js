// Project entry point: read the settings and print one temporary file link.
// The s3/ folder holds the AWS client and the GET URL function.

const requiredSettings = [
  'AWS_REGION',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'S3_BUCKET',
  'S3_OBJECT_KEY',
];

// Stop early if a setting is missing, instead of printing a confusing SDK error.
const missingSettings = requiredSettings.filter((name) => !process.env[name]);
if (missingSettings.length > 0) {
  console.error(`Add these settings to .env: ${missingSettings.join(', ')}`);
  process.exit(1);
}

const { getObjectUrl } = require('./s3/get-object-url');

async function main() {
  // A key is the exact file path in S3, such as images/example.png.
  const url = await getObjectUrl(process.env.S3_OBJECT_KEY);

  console.log('GET URL: open this complete link immediately. It lasts 20 seconds.');
  console.log(url);
}

// await inside main() gives us the URL itself, rather than a pending Promise.
main().catch((error) => {
  console.error(`Could not create the signed URL: ${error.message}`);
  process.exitCode = 1;
});
