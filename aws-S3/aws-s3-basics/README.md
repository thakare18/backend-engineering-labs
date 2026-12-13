# AWS S3 — Revise and Practice


This lesson uses the AWS console to create buckets, upload objects, change access permissions and host a small HTML/CSS website. It does not implement Node.js uploads. Programmatic uploads, presigned URLs and CloudFront setup are left for later lessons.

## Practical files

```text
aws-s3-basics/
├── README.md                 # Concepts and steps from the lesson
├── website/
│   ├── index.html            # Small static page for the hosting exercise
│   └── style.css             # Font, border and spacing for that page
└── policies/
    └── public-read.json      # Public read policy with a bucket-name placeholder
```

The website follows the video's simple heading-and-border example, with the learner's name changed to Prathamesh Thakare. Comments explain the code in simple English.

## 1. What is S3?

S3 means **Simple Storage Service**. It is Amazon's object storage service. Applications can use it to store files such as images, videos and other assets.

The structure shown in the lesson is:

```text
AWS account
└── Amazon S3
    ├── Bucket for one application's files
    │   ├── image.jpg
    │   └── images/profile.jpg
    └── Another bucket
        └── video.mp4
```

| Term | Simple meaning |
| --- | --- |
| Bucket | A container for objects, with its own settings and permissions. |
| Object | A stored file, such as an image or video. |
| Key | The object's name inside its bucket, including any prefix. |
| Region | AWS location selected when creating the bucket. |
| Bucket policy | Rules describing who can do what to the bucket or its objects. |

The console presents prefixes like `images/` as folders. For an object displayed inside that folder, the key can be `images/profile.jpg`.

### Bucket count and storage

The video mentions an older limit of 100 buckets per account. **Current AWS documentation lists a default quota of 10,000 general purpose buckets per account.** Do not use the video's old number as the current quota. AWS also states that a bucket has no maximum total size or object-count limit. [AWS bucket quotas and limitations](https://docs.aws.amazon.com/AmazonS3/latest/userguide/BucketRestrictions.html)

## 2. Use an IAM user for the exercise

The instructor continues the previous IAM lesson by creating a user group and an IAM user with console access, then granting the group S3 permissions.

The important sequence is:

1. Sign in using the IAM user.
2. Open S3.
3. Notice that the user cannot list buckets without the required access.
4. Grant S3 permissions through the user's group.
5. Refresh and check that the buckets become visible.

This demonstrates the difference between having an AWS login and having permission to use a service. The instructor recommends using an IAM user for routine work instead of using the root user.

## 3. Create a bucket

In the S3 console:

1. Choose **Create bucket**.
2. Enter an available bucket name.
3. Select the Mumbai region, **ap-south-1**.
4. Leave ACLs disabled, as shown in the lesson.
5. Keep **Block all public access** enabled for the first upload exercise.
6. Leave versioning disabled for this example and keep the remaining demonstrated defaults.
7. Create the bucket.

### Why must the name be unique?

The instructor tries a common name and receives a message that it is already taken, even though it does not appear in his account.

Bucket names belong to a shared naming space. An existing name cannot be reused merely because you have a different AWS account. Choose an available name, such as one containing your name and a unique suffix.

The video uses domain-like names as examples. Naming a bucket after a domain does not register that domain or connect it to the bucket.

### Versioning

Versioning keeps earlier versions when an object changes. The instructor leaves it disabled for this demonstration and points out that retaining versions can increase storage costs.

## 4. Upload an object

1. Open your bucket.
2. Choose **Upload**, then **Add files**, or drag a file into the upload area.
3. Check the selected file and destination.
4. Choose **Upload**.
5. Close the upload result and open the new object.

The video uploads an image and shows object actions such as rename, copy, move, download and delete. It later uploads a GIF to show that S3 is not limited to one image type.

An object URL can have this shape:

```text
https://your-unique-bucket-name.s3.ap-south-1.amazonaws.com/image.jpg
```

| URL part | Meaning |
| --- | --- |
| `your-unique-bucket-name` | Bucket name. |
| `ap-south-1` | Mumbai region in this example. |
| `image.jpg` | Object key. |

## 5. Understand Access Denied

Copy the uploaded object's URL and try opening it without authenticated access. The first attempt in the video returns **Access Denied**.

Uploading a file does not automatically make it public. The bucket starts with public access blocked.

The lesson makes an important distinction:

| Change | Result |
| --- | --- |
| Upload an object | Stores the file; does not itself grant public access. |
| Turn off Block Public Access for the demonstration bucket | Allows public permissions to be configured; does not itself grant public read access. |
| Add an effective public `s3:GetObject` policy | Allows anyone to read the matching objects. |

AWS documents the same two-part public-read setup. Account-level blocking can still override bucket-level settings. [AWS website access permissions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteAccessPermissionsReqd.html)

## 6. Add the public read policy shown in the lesson

**This exercise intentionally makes the bucket's objects readable by anyone. Use a demonstration bucket containing only files intended to be public.**

For that demonstration bucket, the instructor:

1. Opens **Permissions**.
2. Edits the bucket's **Block public access** settings and turns off the block for the exercise.
3. Opens the **Bucket policy** editor.
4. Adds a statement allowing `s3:GetObject`.
5. Sets the resource to the bucket's object ARN pattern.
6. Sets `Principal` to `"*"`.
7. Saves and opens the image URL again, including in an incognito window.

The example policy is stored separately in [policies/public-read.json](./policies/public-read.json):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    }
  ]
}
```

Replace `YOUR_BUCKET_NAME` with the exact name of your demonstration bucket before using it.

| Policy field | Meaning |
| --- | --- |
| `Version` | Policy language version. |
| `Statement` | List of permission rules. |
| `Sid` | Label for this rule. |
| `Effect: Allow` | Grants the action described by this rule. |
| `Principal: "*"` | Applies to everyone, including visitors who are not signed in. |
| `Action: s3:GetObject` | Allows reading an object. It does not grant uploads or deletion. |
| `Resource` | Objects covered by the rule. The trailing `/*` matches object keys in the bucket. |

### Errors demonstrated

- The IAM user initially lacks permission to edit the policy. This is a permission problem, not a JSON formatting problem.
- A policy without a principal produces an error. Adding the intended principal completes the statement.
- Turning off public access blocking alone still leaves the image inaccessible until a read permission is granted.

After the policy is effective, another uploaded file also becomes readable because the resource pattern covers all objects in this bucket.

## 7. Folders and object keys

The instructor creates an `images` folder in the console and uploads an image into it.

```text
Bucket: your-unique-bucket-name
Key:    images/example.jpg
```

The URL now includes the full key:

```text
https://your-unique-bucket-name.s3.ap-south-1.amazonaws.com/images/example.jpg
```

The key identifies the object within the bucket. Keep the full prefix when referring to an object inside a console folder.

## 8. Build the small static website

The instructor creates a local folder and opens it in Visual Studio Code:

```bash
mkdir piyush-static-site
cd piyush-static-site
code .
```

He creates `index.html` and `style.css`, links the stylesheet, and adds two headings. The CSS changes the font, adds a tomato-colored dashed border to the smaller heading, and adds padding.

For this study project, those files are already inside `website/`. Open `website/index.html` in a browser to preview it. You can also use the Visual Studio Code Live Server extension, as demonstrated in the video. No npm install or Node.js server is needed for these two files.

### HTML

```html
<link rel="stylesheet" href="style.css" />

<h1>My name is Prathamesh Thakare</h1>
<h3>This is hosted on S3</h3>
```

### CSS

```css
* {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

h3 {
  border: 2px dashed tomato;
  padding: 20px;
}
```

| Code | What it does |
| --- | --- |
| `href="style.css"` | Loads the stylesheet next to the HTML file. |
| `h1` | Displays the main heading. |
| `h3` | Displays the smaller heading used in the example. |
| `*` | Applies the font rule to every element. |
| `font-family` | Uses an available font from the list. |
| `border` | Draws a two-pixel dashed tomato-colored outline. |
| `padding` | Adds space between the text and its border. |

## 9. Host the website on S3

The instructor creates another bucket for the static site, selects Mumbai, and configures public read access for its website files. Copying settings from another bucket is shown, but the bucket policy is still checked and written for the new bucket name.

Follow the demonstrated hosting steps:

1. Open the website bucket's **Properties** tab.
2. Find **Static website hosting** and choose **Edit**.
3. Enable static website hosting.
4. Set the index document to **index.html**.
5. Save the change.
6. Upload `website/index.html` and `website/style.css` to the **root of the bucket**, not inside a `website` folder.
7. Ensure the public-read policy refers to this website bucket's name.
8. Open the **Bucket website endpoint** displayed under Static website hosting.
9. Check the page and its styling, including in an incognito window.

The bucket root should contain:

```text
index.html
style.css
```

Use the website endpoint for index-document behavior. An individual object's URL opens that object directly. AWS provides the website endpoint in the hosting settings; its native website endpoint uses HTTP. [AWS static website setup](https://docs.aws.amazon.com/AmazonS3/latest/userguide/HostingWebsiteOnS3Setup.html)

The instructor mentions connecting a custom domain with CloudFront later. That configuration is not implemented in this lesson.

## 10. Delete objects and the demonstration bucket

The video finishes with cleanup:

1. Select unwanted demonstration objects and delete them.
2. To remove the whole demonstration bucket, empty it first.
3. Confirm the permanent deletion of the demonstration objects.
4. Select the now-empty bucket and choose **Delete**.
5. Enter its name to confirm bucket deletion.

Emptying removes the objects but leaves the bucket. Deleting the empty bucket removes the bucket itself. These are separate steps.

## 11. What comes next in the series?

The instructor briefly explains why paid course videos should remain private: making their object URLs public would let anyone share them. Presigned URLs are introduced as a way to give authorized users temporary access, but their implementation is reserved for the next lesson.

This project therefore does not add SDK upload code, presigned URL generation or CloudFront configuration.

