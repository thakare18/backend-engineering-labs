# AWS S3 with Node.js — Revise and Practice

Simple notes and commented Node.js code for reading a private S3 object through a temporary GET pre-s

These notes follow the video's YouTube transcript. The code follows its GET example, split into small files with simple English comments. Credentials are read from a local `.env` instead of being written into source code. There are no video timestamps in these notes.

## What this video covers

- AWS Console actions use AWS API requests behind the interface.
- Public and private S3 objects behave differently.
- A bucket stores objects; an object key identifies a file inside it.
- An IAM user's permissions control what that user can access.
- A pre-signed URL gives temporary access to a specific operation and object.
- AWS SDK for JavaScript v3 provides the S3 client and commands.
- `getSignedUrl()` creates the temporary URL.
- Incorrect permissions, bucket names and keys can stop the URL from working.
- `expiresIn: 20` makes the example URL valid for 20 seconds.

The video explains GET and PUT as two uses of pre-signed URLs. Its runnable demonstration is GET only. The PUT/upload implementation is left for the next video, so it is not added here. CloudFront is mentioned in a real website example; this project does not configure it.

## Folder structure

```text
aws-s3-presigned-url-with-nodejs/
├── README.md                 # Notes, setup and run commands
├── package.json              # Dependencies and npm start
├── package-lock.json         # Exact installed dependency versions
├── .env.example              # Settings to copy and fill in locally
├── .gitignore                # Keeps local keys and node_modules out of Git
├── index.js                  # Starts the example and prints the URL
└── s3/
    ├── client.js             # Creates the S3 client
    └── get-object-url.js     # Builds and signs the GET request
```

Read `client.js`, then `get-object-url.js`, then `index.js`.

## Public objects and private objects

For an object that is allowed to be read publicly, a normal object URL can work:

```text
https://your-bucket-name.s3.ap-south-1.amazonaws.com/images/example.png
```

Here, `your-bucket-name` is the bucket and `images/example.png` is the key. A key includes the full path and is case-sensitive. A bucket does not automatically become writable just because an object can be read publicly.

For a private object, opening that normal URL without authorization returns an access error. Opening it from the AWS Console can work because the console acts with the signed-in account's permissions and can generate a signed link. The bucket can remain private.

## How a pre-signed GET URL works

```text
IAM user's credentials + bucket + object key + GET + expiry
                             ↓
                       getSignedUrl()
                             ↓
                    Temporary signed URL
                             ↓
             Open the complete URL in a browser
                             ↓
             S3 checks the signature and permissions
                             ↓
                   File opens, or access fails
```

The link contains signing information, including a signature and expiry. It does not contain your secret access key. Anyone who has a working link can use its temporary access, so share it only with the intended viewer.

A GET URL allows reading that object. It does not grant permission to upload a file. A PUT URL signs a different operation.

## Prepare the AWS example

Use your AWS learning account and an existing or new private S3 bucket:

1. Create a general-purpose bucket. The video uses the Mumbai region, `ap-south-1`.
2. Keep **Block all public access** enabled. The video leaves versioning disabled.
3. Upload a small image through the AWS Console.
4. Copy the bucket name and the image's full object key.
5. Try the normal object URL. A private object should not open anonymously.
6. Open the object through the console to compare the signed link with its normal URL.

For the signing user:

1. In IAM, create a dedicated learning user without console access.
2. Create an access key for the local Node.js example.
3. Put its access key ID and secret access key in your local `.env`.
4. The video first tests a user with no S3 permissions, then adds the user to a group with S3 access. For this GET example, the user needs permission to perform `s3:GetObject` on the selected object.

Generating the signed URL happens locally. It can succeed even when the user cannot read the object. The permission error appears when the URL is opened in the browser.

## Install and run

Requirements: Node.js 22 or newer, npm, and your own AWS bucket and IAM credentials.

Open a terminal inside this folder:

```powershell
npm ci
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env` instead of `Copy-Item`.

Edit `.env` with your own values:

```dotenv
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_iam_user_access_key_id
AWS_SECRET_ACCESS_KEY=your_iam_user_secret_access_key
S3_BUCKET=your-private-bucket-name
S3_OBJECT_KEY=images/example.png
```

`S3_BUCKET` is only the name, not a URL or an `s3://` path. `S3_OBJECT_KEY` must match the uploaded file exactly.

Then run:

```powershell
npm start
```

Or run the same entry point directly:

```powershell
node --env-file=.env index.js
```

The terminal prints a complete URL. Copy it immediately and open it in a browser. The script then exits; it does not start a web server.

The video installs these two packages in a new project:

```powershell
npm init -y
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

For this downloaded project, `package.json` and `package-lock.json` are already included, so use `npm ci`.

## Understand the code

| Code | Simple meaning |
|---|---|
| `require(...)` | Load a package or another source file |
| `new S3Client(...)` | Prepare the region and credentials for S3 requests |
| `new GetObjectCommand(...)` | Describe the object we want to read |
| `Bucket` | The bucket's name |
| `Key` | The full path of the object inside that bucket |
| `getSignedUrl(client, command, options)` | Sign that request and return a temporary link |
| `expiresIn: 20` | Set the requested link lifetime to 20 seconds |
| `async` / `await` | Wait for the generated URL before printing it |
| `main().catch(...)` | Show an error if creating the URL fails |

The important operation is in `s3/get-object-url.js`:

```js
const command = new GetObjectCommand({
  Bucket: process.env.S3_BUCKET,
  Key: key,
});

const url = await getSignedUrl(s3Client, command, { expiresIn: 20 });
```

The client identifies the signing user. The command identifies the requested operation and object. The options set its lifetime.

## Repeat the video's checks

### Check permissions

Generate a link using the learning user without S3 read permission. Open it and observe the access error. Grant the required permission and try again. IAM changes may take time to apply. Removing permission can also prevent an unexpired link from working once the change takes effect.

### Check the bucket and key

When changing the example to another image or bucket, update both values as needed. The video demonstrates a failure caused by changing the object while leaving the wrong bucket name in the code.

### Check expiry

1. Run `npm start`.
2. Open the new link immediately.
3. Wait more than 20 seconds after generation.
4. Make a fresh request to the exact same URL. Use a new private browser window if the browser keeps displaying a cached image.
5. The expired link should no longer authorize a new download. Run the script again for a new link.

Expiry does not erase a file already downloaded by the browser. A previously opened image may remain visible. Signing credentials becoming invalid can also end access before the requested expiry.

| Problem | What to check |
|---|---|
| `.env` not found | Copy `.env.example` to `.env` inside the project folder |
| Missing settings message | Fill in the named settings in `.env` |
| Access denied when opening the URL | Check the signing user's object-read permissions |
| Wrong object or missing object error | Check both bucket name and the complete key |
| Region or signature error | Check the region and the complete, unchanged URL |
| Expired link | Run `npm start` and open the newly generated link immediately |
| `Promise { ... }` instead of the URL | Wait for the async function with `await`, as `main()` does |

## Upload to GitHub

Upload this folder's source files, README, `.env.example`, `.gitignore`, `package.json` and `package-lock.json`. Leave out `.env` and `node_modules`. Do not publish a generated signed URL.

You can place the folder inside your `backend-engineering-labs` repository beside the Kafka, Redis and CORS exercises.

## Verification

The example was checked locally for JavaScript syntax, missing-setting errors and GET URL signing using dummy credentials. The signed request includes the selected bucket/key and a 20-second expiry. No real AWS account was used for verification, so actual S3 access, IAM changes and browser expiry must be tried with your own learning account.
