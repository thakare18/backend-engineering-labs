# AWS S3 Direct Upload with Node.js — Revise and Practice

Simple English notes and commented Node.js examples for uploading files to a private S3 bucket with a pre-signed PUT URL, viewing them with a GET URL, listing objects, and deleting an object.



## What this lesson covers

- Why sending a large file through your application server adds load.
- Sending file details to the server instead of the entire file.
- Keeping AWS keys on the server.
- Generating a temporary PUT URL with `PutObjectCommand` and `getSignedUrl()`.
- Choosing the object key, Content-Type and URL expiry.
- Uploading a JPG image or an MP4 video with Postman.
- Viewing a private uploaded object with `GetObjectCommand`.
- Reusing a valid PUT URL and replacing the object at the same key.
- Listing objects with `ListObjectsV2Command`.
- Deleting one object with `DeleteObjectCommand`.
- Understanding that AWS Console actions also use APIs and permissions.

## Flow diagram

![Direct S3 upload flow](docs/upload-flow.png)

[Open the PNG image](docs/upload-flow.png) · [Open the editable SVG image](docs/upload-flow.svg)

The diagram shows the application design explained in the video. The runnable examples use the terminal and Postman. The user checks shown in the design would belong in the application's backend.

## Why upload directly to S3?

The video compares three routes:

| Route | What happens | Main issue or benefit |
| --- | --- | --- |
| Client → Node.js → local storage | The server receives and stores the file. | Large concurrent uploads use the application's resources. |
| Client → Node.js → S3 | S3 stores the file, but the bytes still pass through Node.js. | The application still handles the upload traffic. |
| Client → S3 using a signed URL | Node.js prepares permission; the client sends the file directly to S3. | The large file does not pass through the application server. |

For the direct route, a real application first sends small details such as the file name, type, size and user information. The backend checks whether the user can upload, chooses a key, and returns a signed URL. It keeps AWS credentials private.

Creating a signed URL is local signing work in the SDK. It does not upload a file or make an S3 request by itself. The actual upload starts when Postman or the application sends the PUT request.

## Folder structure

```text
aws-s3-direct-upload-with-nodejs/
├── README.md                 # Notes, setup and run commands
├── package.json              # Dependencies and shortcut commands
├── package-lock.json         # Exact dependency versions
├── .env.example              # Local settings to copy and fill in
├── .gitignore                # Excludes keys and installed packages
├── index.js                  # Runs one selected example
├── s3/                       # Code for the S3 operations
│   ├── client.js             # Bucket settings, credentials and S3 client
│   ├── put-object-url.js     # Creates a PUT upload URL
│   ├── get-object-url.js     # Creates a GET viewing URL
│   ├── list-objects.js       # Lists stored objects
│   └── delete-object.js      # Deletes one selected object
└── docs/                     # English flow diagram images
    ├── upload-flow.png
    └── upload-flow.svg
```

Suggested reading order: `client.js` → `put-object-url.js` → `index.js` → the GET, list and delete files.

## Set up the example

You need Node.js 22 or newer, npm, Postman, an AWS account, a private S3 bucket, and an IAM user with the permissions used in this lesson.

Use the same region as your bucket. The video uses the Mumbai region, `ap-south-1`. Keep the bucket private.

| Operation | IAM permission needed |
| --- | --- |
| Upload an object | `s3:PutObject` on the object |
| View an object | `s3:GetObject` on the object |
| List bucket contents | `s3:ListBucket` on the bucket |
| Delete an object | `s3:DeleteObject` on the object |

These are the basic permissions for the examples. A bucket policy or other AWS settings can still deny a request.

Open a terminal in the project folder:

```sh
npm ci
```

Copy the settings file on Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```sh
cp .env.example .env
```

Open `.env` and replace the placeholders with your own bucket name and IAM user's keys:

```dotenv
AWS_REGION=ap-south-1
S3_BUCKET=your-private-bucket-name
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
PUT_URL_EXPIRES_IN=60
GET_URL_EXPIRES_IN=20
```

The expiry values are seconds. The PUT example uses the one-minute expiry discussed in the video. The recording temporarily leaves PUT expiry out while demonstrating the upload; this project sets it explicitly. The GET example uses 20 seconds, as in the recap code.

Keep `.env` on your computer. Upload `.env.example` to GitHub, with the placeholders unchanged.

To display the available commands:

```sh
npm start
```

## 1. Generate an image upload URL

```sh
npm run put -- photo.jpg image/jpeg
```

Here, `photo.jpg` is the destination file name, not a local path. This command does not open the image on your computer.

The terminal prints:

```text
Object key: uploads/user-uploads/<time-number>-photo.jpg
Content-Type: image/jpeg
URL expires in 60 seconds.
Send a PUT request to this URL with the file as a binary body:
<the complete signed URL>
```

Save the printed object key. You will use it to view or delete this upload.

Inside `put-object-url.js`:

1. `Date.now()` adds a time number to the file name, following the video's naming idea.
2. `PutObjectCommand` describes the destination bucket, full key and Content-Type.
3. `getSignedUrl()` signs that PUT request for a limited time.
4. The function returns the URL and key. It does not receive the file bytes.

### Upload through Postman

1. Create a request and select **PUT**.
2. Paste the complete signed URL from the terminal.
3. Open **Headers** and set `Content-Type` to `image/jpeg`.
4. Open **Body**, select **binary**, and choose your JPG file.
5. Send before the URL expires. Use the authorization already present in the URL; do not add another authorization method.
6. A successful S3 PUT normally returns `200 OK` with an empty body.
7. Refresh the private bucket in the S3 Console and find the printed key.

Use **binary**, rather than form-data: S3 expects the file's bytes as the request body.

## 2. Upload a video

```sh
npm run put -- video.mp4 video/mp4
```

Repeat the Postman steps with your MP4 file and the header `Content-Type: video/mp4`. The upload goes to S3, not to this local Node.js program.

The selected file's original local name can differ from the destination name. The key in the signed URL determines where S3 stores the bytes.

### The same upload using a command

As an alternative to Postman's PUT request, replace both placeholders and run this on Windows:

```powershell
curl.exe --request PUT --header "Content-Type: image/jpeg" --upload-file "C:\path\photo.jpg" "PASTE_THE_COMPLETE_PUT_URL_HERE"
```

On macOS or Linux:

```sh
curl --request PUT --header "Content-Type: image/jpeg" --upload-file "/path/photo.jpg" "PASTE_THE_COMPLETE_PUT_URL_HERE"
```

The request is the same binary PUT demonstrated in Postman. For an MP4, change the local file and Content-Type together. Keep the full signed URL in quotes.

## 3. View the private file

Replace the sample key with the exact key printed during upload:

```sh
npm run get -- "uploads/user-uploads/YOUR-TIME-NUMBER-photo.jpg"
```

Open the printed GET URL in your browser before it expires. You can also try an incognito window, as in the video. Use the same process for a video key.

A normal private object URL can return Access Denied. Uploading the object does not make it public, and the PUT URL is not its viewing link. `GetObjectCommand` prepares the separate GET request.

## 4. List the objects

```sh
npm run list
```

`ListObjectsV2Command` is sent to S3 with the bucket name. Look at `Contents` in the response for each object's `Key`, `Size`, `LastModified` and other details. An empty bucket may have no `Contents` field.

This is the video's single-request listing example. One response can contain up to 1,000 objects; `IsTruncated` indicates whether more results exist. `ListObjectsV2Command` takes `Bucket`, not a `Key` argument.

## 5. Delete one practice object

Use the exact key of an object you intend to remove:

```sh
npm run delete -- "uploads/user-uploads/YOUR-TIME-NUMBER-photo.jpg"
```

This sends `DeleteObjectCommand` with `Bucket` and `Key`. Refresh the S3 Console or list again to check the result. It deletes an object, not the bucket. For a versioned bucket, the usual delete creates a delete marker rather than removing every stored version.

## Keys, expiry and replacement

- `uploads/user-uploads/photo.jpg` is one object key. The Console displays its prefixes like folders.
- Start the key with `uploads/`, not `/uploads/`. The video demonstrates the unwanted leading-slash result and removes it.
- `image/jpeg` and `video/mp4` are Content-Type values.
- Send the same Content-Type header used when signing. The code explicitly signs this header with the current SDK. A header value does not prove what the file actually contains.
- A signed URL can be used again while it remains valid. It is not automatically a one-time link. The later demonstration reuses the upload URL and replaces the object at that key.
- With the same key, another upload replaces the current object; with another generated key, it creates another object. The time number helps separate uploads.
- Short expiry reduces the time available to reuse the link. Anyone holding a working URL can use the operation it permits.
- Generating the URL does not bypass IAM permissions. The signing identity needs permission when the actual request is made.

## Common problems

| What you see | What to check |
| --- | --- |
| Expired link | Run the URL command again and upload or view promptly. |
| Access Denied | Check the signing user's permission, bucket policy and selected operation. |
| Signature error | Copy the whole URL, use PUT for upload, and send the same Content-Type header. |
| File not found | Use the exact bucket, region and full case-sensitive key. |
| Extra slash prefix in the Console | Remove the initial slash from the key. |
| Existing upload changed | The same key was used again while the PUT URL was valid. |

## Small implementation notes

The files keep the video's operations while loading credentials from `.env`. `client.js` includes a current-SDK setting so signing an upload without the file body does not add a checksum for an empty file. `put-object-url.js` explicitly signs the Content-Type header used by Postman. These settings keep the binary upload example working with the pinned SDK version.