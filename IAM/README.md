# AWS IAM — Users, Groups and Policies

IAM stands for **Identity and Access Management**. It answers two questions. Authentication checks who is making a request. Authorization checks whether that identity can perform the action on the requested resource.

## Create an account and open the Console

The walkthrough starts on the AWS website. Choose **Create an AWS Account**, enter an email address and account name, verify the email, and follow the prompts for contact and payment details. Check the offer and usage limits shown for your account when you sign up. [AWS Free Tier](https://aws.amazon.com/free/)

Once signed in, the Console home shows recently opened services and widgets. Use the search bar to jump straight to a service such as IAM, S3 or EC2. The top bar also contains CloudShell, notifications, support, the region selector and account settings. CloudShell gives you a terminal inside the browser.

## Root sign-in, IAM sign-in and regions

| Item | What to remember |
| --- | --- |
| Root user | The account owner signs in with the email used to create the account. Protect this identity with MFA and reserve it for tasks that require root access. |
| IAM user | A separate identity inside an AWS account. Console sign-in uses the account ID or alias, username and password. Permissions depend on the policies that apply to the user. |
| Account alias | A readable alternative to the account ID in the IAM sign-in URL. The IAM dashboard shows the account's sign-in link. |
| Region | A geographic area where AWS runs infrastructure. Mumbai and Northern Virginia are examples. For regional services, the region controls where resources are created and shown. Choosing a region near users can help reduce latency. IAM itself is global. |

The account menu is where you can find the account ID and links to billing and security settings. Keep the root identity separate from day-to-day development. [AWS IAM overview](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html) · [Root user guidance](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html)

## First IAM user and the permissions demo

1. Open **IAM → Users → Create user** and enter a username.
2. For the Console demo, enable Console access and set an initial password. The walkthrough requires a password change at first sign-in.
3. Review the permissions options. IAM lets you add the user to a group, copy permissions from an existing user, or attach policies directly.
4. The walkthrough attaches an AWS-managed S3 policy directly so the difference is easy to observe. Sign in as the IAM user in a separate session using the account's IAM link.
5. The user can access S3 within the policy's scope. Opening Lambda initially gives **Access denied**. After the administrator adds the relevant Lambda policy, refresh the user session and check again. IAM changes can take a short time to appear.

The full-access policies in that demo make the difference visible. A real user should get the actions and resources their job requires. A policy for one service can also grant specific actions in another service. The Lambda example includes EC2 describe actions used to find network settings, which is a much smaller permission than full EC2 access. [AWS IAM overview](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)

## Why groups are easier to maintain

Attaching or copying the same policies for each user becomes repetitive. If many developers need one new permission, every direct assignment has to be updated separately. IAM also has quotas on policy attachments.

Create a **Developer** group, attach its policies once, then add the relevant users. The lesson removes the test user's direct policies, checks the loss of access, and grants access again through group membership. New team members inherit the group's policies when added. A shared policy change can then be made in one place.

| Group example | How it is used in the lesson |
| --- | --- |
| Developer | Shares permissions for services such as EC2, S3, Lambda and CloudFront. |
| DevOps | Shows a second group with a different set of permissions. One user can belong to both groups. |
| Finance | Separates billing access from development access. IAM access to the Billing Console can also require an account-level setting. |
| Intern | Uses a custom S3 policy scoped to the operations and bucket needed for practice. |

Applicable allow permissions can come from multiple groups. An explicit deny takes precedence. Removing a user from a group removes permissions inherited through that group. Other policies that apply to the user still need to be considered when reviewing their access. [AWS policy evaluation](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html) · [Billing access](https://docs.aws.amazon.com/cost-management/latest/userguide/control-access-billing.html)

## Read a policy

An AWS-managed policy is maintained by AWS. A customer-managed policy is one you create and maintain in your own account. The visual policy editor lets you choose the service, actions and resources, and review the resulting JSON before saving.

| Field | What it controls |
| --- | --- |
| `Effect` | Whether the statement allows or denies the request. |
| `Action` | The AWS operation covered by the statement. |
| `Resource` | The resource to which the action applies. An ARN identifies a specific AWS resource. |

In the lesson, a broad S3 policy is narrowed in steps. First the user can see bucket names, but creating or opening buckets still depends on separate actions. The next test scopes access to a single bucket. The final version lets the intern work inside that bucket while the rest stay outside the granted scope.

## S3 example — bucket names, contents and objects

| Action | What it allows | Resource |
| --- | --- | --- |
| `s3:ListAllMyBuckets` | Display bucket names in the account | `*` |
| `s3:ListBucket` | List object keys in one bucket | Bucket ARN |
| `s3:GetBucketLocation` | Look up that bucket's region | Bucket ARN |
| `s3:GetObject` and `s3:PutObject` | Read and upload objects | Object ARN ending in `/*` |

Listing a bucket's contents and listing the account's bucket names are separate permissions. The demo runs into this when the user has limited bucket access but the Console cannot populate its bucket list. It also separates bucket-level actions from object-level actions. [AWS S3 policy examples](https://docs.aws.amazon.com/AmazonS3/latest/userguide/example-policies-s3.html)

This is a placeholder policy that captures the final example. Replace `example-training-bucket` with the practice bucket's name. Create the policy through **IAM → Policies → Create policy**, then attach it to the Intern group.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListAllMyBuckets",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket", "s3:GetBucketLocation"],
      "Resource": "arn:aws:s3:::example-training-bucket"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::example-training-bucket/*"
    }
  ]
}
```

Test with the restricted user. The expected result is that bucket names are visible, contents can be listed only in the practice bucket, and objects there can be read or uploaded. The example grants no delete permission. Test with this policy as the user's only S3 grant so a separate broad policy does not change the result.

## IAM users, access keys, roles and Identity Center

- An **IAM user** is an identity within one AWS account. The lesson uses one for the Console sign-in and permissions exercises.
- **Access keys** are used for programmatic access through the CLI, APIs or SDKs. They are separate from a Console password. AWS recommends temporary credentials whenever possible. [AWS access key guidance]

