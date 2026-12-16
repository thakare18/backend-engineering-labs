# AWS S3 Part 4 — Features and Pricing



This lesson reviews S3 Console settings, storage features and costs. It does not demonstrate new Node.js methods. These notes follow the complete video transcript, with short accuracy notes for the same features. No video timestamps are included.

## Files

```text
aws-s3-part4-notes/
├── README.md                   # Notes and console practice
└── cors-localhost-8080.json     # Example answer to the video's CORS homework
```

The CORS JSON is a worked homework answer, not code shown in the recording. It allows the local browser origin used in the task to make GET and PUT requests.

## 1. Objects: the files inside your bucket

An S3 object is stored data, such as an image, video or document, together with its information. Its key identifies it inside the bucket.

The **Objects** tab lets you see uploaded objects and use actions such as moving or deleting them. Prefixes in keys appear like folders in the Console.

## 2. Bucket properties

The **Properties** tab shows settings and information such as:

| Item | Simple meaning |
| --- | --- |
| Region | Where the bucket is located. |
| ARN | The AWS resource name that identifies the bucket. |
| Creation date | When the bucket was created. |
| Versioning | Whether multiple versions of an object are retained. |
| Tags | Labels that help organise resources. |
| Encryption | Settings for protecting stored data. |
| Event notifications | Actions triggered by selected object events. |
| Static website hosting | The website-hosting feature covered in the earlier lesson. |

Encryption and Intelligent-Tiering configurations are mentioned during this review. The video does not build a new encryption setup.

## 3. Bucket versioning

Without versioning, uploading to an existing key replaces its current contents. With versioning enabled, S3 can retain the older version as well.

Example:

```text
Upload report.pdf       → first version
Upload to the same key  → new version; the older version is retained
```

The benefit is keeping previous versions. The cost is storing more data: several retained versions take more space than one object.

Practice: inspect the bucket's **Versioning** setting and understand what retaining older uploads would mean for its storage cost.

## 4. Tags

Tags are key-value labels for organising resources. The video uses examples such as identifying a company and a maintainer.

| Key | Example value |
| --- | --- |
| Company | ABC Limited |
| Maintainer | Your name or team |

A tag is a label. It is not the file's contents or a copy of the object.

## 5. CloudTrail: a record of activity

CloudTrail helps answer questions such as: who made a request, what action was performed and when?

The video opens CloudTrail and reviews activity such as signing in, creating policies and changing user settings. This is useful when investigating an unexpected change.

For object reads and writes, configure the relevant **S3 data events**. These are not logged by default, and ordinary CloudTrail Event history does not include them. Data-event logging can have additional charges. [AWS CloudTrail documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/cloudtrail-logging-s3-info.html)

## 6. Event notifications

An event notification reacts to a selected event, such as a new object being created or an object being deleted.

The video describes using these events to trigger a Lambda function. One example is doing follow-up work after an upload, such as sending an upload-confirmation email.

```mermaid
flowchart LR
    A[Object created or deleted] --> B[S3 event notification]
    B --> C[Lambda function]
    B --> D[SNS topic]
    B --> E[SQS queue]
```

The diagram shows possible destinations; one event does not automatically go to all of them. Configure the destination you need.

SNS, SQS and EventBridge are mentioned as topics for later lessons. This lesson explains the idea; it does not implement a notification service or email-sending function.

**CloudTrail and notifications do different jobs:** CloudTrail records activity for review; an event notification starts follow-up processing.

## 7. Permissions

The **Permissions** tab includes settings such as Block Public Access, the bucket policy, ACLs and CORS.

| Setting | What to remember |
| --- | --- |
| Block Public Access | Helps prevent public access. |
| Bucket policy | Describes which requests are allowed or denied. |
| ACL | An access-control mechanism that is normally disabled for new buckets. |
| CORS | Controls which browser origins may make cross-origin requests. |

**Disabled ACLs do not mean everyone has access.** With Bucket owner enforced, access is managed through policies. Turning off Block Public Access also does not, by itself, create an allow permission. [AWS Object Ownership documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/about-object-ownership.html)

## 8. CORS homework: localhost:8080

CORS means **Cross-Origin Resource Sharing**. The video asks you to configure browser access from `localhost:8080`.

An example for reading objects and uploading through signed PUT URLs is saved separately in [cors-localhost-8080.json](cors-localhost-8080.json):

```json
[
  {
    "AllowedOrigins": ["http://localhost:8080"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedHeaders": ["*"]
  }
]
```

| Field | Meaning |
| --- | --- |
| `AllowedOrigins` | Allows this exact browser origin, including its scheme and port. |
| `AllowedMethods` | Allows browser GET and PUT requests for this rule. |
| `AllowedHeaders` | Allows the headers requested by the browser's preflight check. |

To use it:

1. Open your bucket in the S3 Console.
2. Select **Permissions**.
3. Find **Cross-origin resource sharing (CORS)** and choose **Edit**.
4. Paste the JSON and save the configuration.

Do not add `OPTIONS` to `AllowedMethods`; S3 handles browser preflight requests. CORS does not grant permission to private objects: the request still needs valid authorisation, such as a signed URL. [AWS CORS documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ManageCorsUsing.html)

## 9. Metrics

The **Metrics** tab helps you understand bucket usage, including storage size and object counts. The lesson introduces it as a place to inspect what is happening in the bucket.

This is different from opening an individual object: metrics give an overview of usage.

## 10. Lifecycle rules

A lifecycle rule can move eligible objects to another storage class or expire them after a configured age.

The lesson sketches this idea:

```text
Object uploaded
       ↓
Move to another storage class later
       ↓
Archive when appropriate
       ↓
Expire when no longer needed
```

It discusses illustrative transition dates and deletion after a period. These are explanations of the idea, not a ready-to-apply policy.

**Lifecycle age is not the same as time since last access.** Intelligent-Tiering is the separate feature that automatically adjusts storage tiers based on access patterns. Check the allowed transitions, object-size rules and minimum-storage charges before applying a lifecycle plan. [AWS lifecycle documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html)

No lifecycle deletion policy is included in this folder.

## 11. Replication

Replication copies eligible objects between configured buckets. The video's example uses a bucket in Mumbai and another in the United States.

```text
Source bucket in Mumbai → Replication → Destination bucket in another region
```

The lesson introduces the concept of keeping another copy in a different location. It does not implement a replication configuration.

## 12. Inventory

S3 Inventory produces a scheduled list of objects and their information. You can configure daily or weekly reports and use them to review stored data.

For accuracy, the inventory data files use **CSV, ORC or Parquet**, rather than a JSON list of objects. A separate JSON manifest describes the report files. [AWS Inventory documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-inventory.html)

Think of the differences this way:

| Feature | Main question it answers |
| --- | --- |
| CloudTrail | Who performed an action? |
| Event notifications | What should happen after an event? |
| Metrics | How much storage or activity is there? |
| Inventory | Which objects and object details are in the report? |

## 13. Storage classes discussed

| Class or feature | Idea to remember |
| --- | --- |
| S3 Standard | Storage for frequently accessed data. |
| S3 Standard-IA | Storage for data accessed less often. |
| S3 Intelligent-Tiering | Adjusts tiers when access patterns change. |
| S3 Glacier Instant Retrieval | Archival storage with immediate retrieval. |
| S3 Glacier Flexible Retrieval | Archival storage where a restore step is needed. |
| S3 Glacier Deep Archive | Long-term archive for data that can wait for restoration. |

The backup example shows why slower retrieval may be acceptable for rarely needed data. Not every Glacier class has the same retrieval behaviour.

## 14. Pricing and data transfer

The video checks Mumbai pricing and explains that region, storage class and usage tier affect the rate. It also compares storage providers before choosing one.

For a fixed amount stored for a whole month at one applicable rate, the storage component is approximately:

```text
Stored GB × applicable price per GB-month
```

The amount stored is only part of the bill:

| Item | Meaning |
| --- | --- |
| Storage | Keeping objects, including retained versions. |
| Requests and retrieval | Operations or retrieval work that may be charged separately. |
| Data transfer in | Ordinary internet uploads generally have no transfer-in charge; storage and request charges can still apply. |
| Data transfer out | Serving data, such as a video, can incur outbound-transfer charges. |

The video uses a played video to explain outbound transfer. Its displayed prices are historical examples, not a current quote. Use the [official S3 pricing page](https://aws.amazon.com/s3/pricing/) for today's applicable rates and conditions.


