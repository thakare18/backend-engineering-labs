// index.js is the starting point. It runs one example chosen in the terminal.
// The s3/ folder keeps each S3 operation in its own small file.
const { getUploadUrl } = require('./s3/put-object-url');
const { getObjectUrl } = require('./s3/get-object-url');
const { listObjects } = require('./s3/list-objects');
const { deleteObject } = require('./s3/delete-object');

async function main() {
  // For "node index.js put photo.jpg image/jpeg":
  // action is "put", first is "photo.jpg", and second is "image/jpeg".
  const [action, first, second] = process.argv.slice(2);

  switch (action) {
    case 'put': {
      // This creates a URL only. It does not read or upload the local file.
      const result = await getUploadUrl(first, second);
      console.log('Object key:', result.key);
      console.log('Content-Type:', result.contentType);
      console.log('URL expires in', result.expiresIn, 'seconds.');
      console.log('Send a PUT request to this URL with the file as a binary body:');
      console.log(result.url);
      break;
    }
    case 'get': {
      // Use the exact object key printed by "put" or shown in the S3 console.
      const result = await getObjectUrl(first);
      console.log('Open this temporary GET URL in your browser:');
      console.log(result.url);
      break;
    }
    case 'list': {
      // Listing sends a request to AWS. The response contains object details.
      const result = await listObjects();
      console.dir(result, { depth: null });
      break;
    }
    case 'delete': {
      // This action deletes the specified object. It never deletes a bucket.
      if (!first) throw new Error('Give the exact object key to delete.');
      await deleteObject(first);
      console.log('Delete request completed for:', first);
      break;
    }
    default:
      // Running npm start by itself only shows these commands.
      console.log('Choose one example:');
      console.log('  npm run put -- photo.jpg image/jpeg');
      console.log('  npm run put -- video.mp4 video/mp4');
      console.log('  npm run get -- "uploads/user-uploads/your-object-key.jpg"');
      console.log('  npm run list');
      console.log('  npm run delete -- "uploads/user-uploads/your-object-key.jpg"');
      if (action) process.exitCode = 1;
  }
}

// Show a readable error instead of leaving a rejected Promise unhandled.
main().catch((error) => {
  console.error('Could not complete the example:', error.message);
  process.exitCode = 1;
});
