# Amazon EC2 — Launching and Managing a Virtual Server

EC2 stands for **Elastic Compute Cloud**. It gives you a virtual computer on AWS where you can run an operating system, install software and host an application.

An **instance** is one of these virtual computers. You choose its operating system, CPU and memory configuration, storage and network settings.

## 1. Start with the correct region

Open the AWS Console and search for **EC2**. Check the selected region before creating or looking for an instance.

The walkthrough uses **Mumbai, `ap-south-1`**. An instance created there appears in that region's instance list. Switching to another region does not move or stop it.

```text
Instance created in Mumbai
             ↓
Visible in the Mumbai EC2 Console
             ↓
Switching regions only changes what the Console displays
```

An empty list in one region does not mean you have no resources running elsewhere.

## 2. Read the EC2 dashboard

The dashboard gives an overview of resources such as instances, key pairs, volumes, security groups and load balancers.

| Item | What it means |
| --- | --- |
| Instances | Virtual servers in the selected region, including stopped ones. |
| Running instances | Instances that are currently running. |
| Key pairs | Login credentials used for connections such as SSH. |
| Volumes | Storage attached to instances. |
| Security groups | Rules that control network traffic. |

**Total instances and running instances are different counts.** A stopped instance can still appear in the total.

## 3. Launch an instance

Choose **Launch instance** and work through the configuration:

```text
Name
  ↓
Machine image and architecture
  ↓
Instance type
  ↓
Key pair
  ↓
Network and security group
  ↓
Storage
  ↓
Review and launch
```

### Name

Choose a name that helps you recognise the server, such as `my-backend`. This is a label for your own organisation.

### Amazon Machine Image (AMI)

An AMI is the starting template for the instance. It includes the operating system and can include software and configuration.

The Console offers images such as Amazon Linux, Ubuntu and Windows. The example selects Ubuntu. Check the selected image's version and architecture rather than choosing only by its name.

### Architecture

The walkthrough shows choices such as **x86** and **Arm**. The image and instance type need to support the same architecture.

## 4. Choose an instance type

Different workloads need different resources. A small web server, a machine-learning workload and an application that needs a lot of memory do not necessarily need the same machine.

Instance types offer different combinations of:

- CPU capacity.
- Memory.
- Network performance.
- Storage capabilities.

The family and size are both part of the instance type name:

```text
t2.micro
│  └── Size
└───── Family
```

The T2 examples discussed include:

| Type | vCPUs | Memory |
| --- | ---: | ---: |
| `t2.nano` | 1 | 0.5 GiB |
| `t2.micro` | 1 | 1 GiB |
| `t2.small` | 1 | 2 GiB |
| `t2.medium` | 2 | 4 GiB |
| `t2.xlarge` | 4 | 16 GiB |

These illustrate how size changes the available resources. The example uses `t2.micro` for a small general-purpose machine. Other families shown in the Console serve different requirements; compare their specifications and price before choosing one.

## 5. Understand Free Tier eligibility

**Free Tier does not mean every instance or every attached resource is free.** Eligibility and limits depend on your AWS account and offer.

The 12-month and 750-hour examples in the recording describe an older Free Tier offer. Do not treat them as a current allowance for every account. Check the eligibility labels and usage information shown for your own account, along with the [current EC2 Free Tier terms](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html).

Running a larger instance is not covered just because a smaller one is marked eligible.

## 6. Create a key pair

A key pair is used to prove your identity when connecting to an instance. It has two parts:

| Part | Where it belongs |
| --- | --- |
| Public key | Used by the instance to verify a connection. |
| Private key | Kept securely on your computer. |

To create one during launch:

1. Select **Create new key pair**.
2. Give it a recognisable name.
3. Choose the key type and file format appropriate for the connection method. The walkthrough uses an RSA key pair.
4. Create it and save the downloaded private-key file.

Do not upload the private key to GitHub or share it with other people. AWS does not keep a downloadable copy of that private key, so the original cannot simply be downloaded again if lost. Other recovery options depend on the instance setup.

## 7. Review network and security-group settings

A security group acts like a network firewall for the instance. Its rules decide which connections are allowed.

The walkthrough compares the source options for SSH access:

| Source option | Meaning |
| --- | --- |
| My IP | Allows the selected public IP address as the source. |
| Anywhere | Allows the configured traffic from a broad address range. |

If you use **My IP** and your internet provider changes your public IP, that rule may need updating before you can connect again.

The private key and the network rule are separate checks. Having a key does not bypass a security group. A browser-based connection also needs the relevant network access and AWS permissions.

The launch form can create a new security group or use an existing one. Review the chosen rules before launching.

## 8. Configure storage

Storage gives the operating system and application somewhere to keep files. The example uses an **8 GiB root volume**.

EBS means **Elastic Block Store**. An EBS volume is storage associated with the instance; it is separate from the instance's RAM.

| Resource | Purpose |
| --- | --- |
| CPU | Performs processing. |
| RAM | Holds working data while programs run. |
| EBS volume | Stores the operating system and files. |

Check the storage amount and applicable charges for your account. A Free Tier label is not permission to add unlimited storage.

## 9. Launch and inspect the instance

Review the image, type, key pair, security group and storage, then select **Launch instance**.

The instance first enters **Pending** while AWS prepares it. It then moves to **Running**.

Open its details to find:

| Detail | What it identifies |
| --- | --- |
| Instance ID | The specific EC2 instance. |
| Public IPv4 address | Its public IPv4 address, when assigned. |
| Private IPv4 address | Its address within the private network. |
| Public DNS name | A public hostname associated with the instance, when available. |
| State | Whether it is pending, running, stopped or terminated. |

A public IP does not automatically allow every type of connection. Network rules still apply.

## 10. Automatic public IP and Elastic IP

An automatically assigned public IPv4 address can change after an instance is stopped and started. Do not assume it is a permanent address.

An **Elastic IP** is an allocated public IPv4 address that you can associate with an instance. It remains allocated to your account until you release it.

### Allocate and associate an Elastic IP

1. In the EC2 sidebar, open **Network & Security → Elastic IPs**.
2. Select **Allocate Elastic IP address**.
3. Review the region and allocation settings.
4. Allocate the address.
5. Select it and choose **Actions → Associate Elastic IP address**.
6. Choose the intended instance and complete the association.
7. Reopen the instance details and check its public IPv4 address.

```text
Allocate an Elastic IP
          ↓
Associate it with the instance
          ↓
Use that address while it remains allocated and associated
```

### IP charges

The recording's statement that an attached Elastic IP has no charge reflects older pricing. Public IPv4 addresses can now be charged whether they are attached to a resource or idle. Account benefits may affect the final bill. Check [AWS public IPv4 pricing](https://aws.amazon.com/vpc/pricing/) before allocating an address.

Disassociating an Elastic IP does not release it. If you no longer need the allocation, release it separately.

## 11. Open the browser terminal

Select the running instance, choose **Connect**, and use the **EC2 Instance Connect** browser option shown in the walkthrough. When the connection succeeds, you get a terminal on the Ubuntu instance.

These are the basic commands demonstrated:

```bash
# Show files and directories in the current location.
ls

# Print the current working directory.
pwd

# Refresh the available package information on Ubuntu.
sudo apt-get update
```

`apt-get update` refreshes package lists; it does not upgrade every installed package.

Commands entered here run on the EC2 machine, not on your own laptop. You can work with the operating system through this terminal without a desktop interface.

## 12. Stop, reboot or terminate

Use the instance's **Instance state** menu for these actions:

| Action | Result |
| --- | --- |
| Stop | Shuts the instance down without deleting it. An EBS-backed instance can be started again. |
| Reboot | Restarts the operating system. |
| Terminate | Permanently ends the instance. It cannot be started again. |

Stopping ends normal instance compute charges, but it does not remove attached storage or release an Elastic IP. Those resources can still have charges. Termination can also leave resources behind depending on their settings.

## 13. Clean up after practice

1. Confirm the region and select the practice instance.
2. Stop it if you intend to use it again, or terminate it if you no longer need it.
3. Open **Elastic IPs** and identify the address allocated for the exercise.
4. Disassociate it when appropriate, then **release** it if it is no longer needed.
5. Review remaining storage and resource usage rather than assuming that stopping the instance makes the entire setup free.

Only release addresses and remove resources you no longer need. An allocated address is not something to assume you can reclaim after releasing it.

## Quick revision

| Term | Remember it as |
| --- | --- |
| EC2 | A service for running virtual computers. |
| Instance | One virtual computer. |
| Region | Where you create and manage the instance. |
| AMI | The starting machine image. |
| Instance type | The machine's resource configuration. |
| Key pair | Credentials used for secure login. |
| Security group | Network access rules. |
| EBS | Persistent block storage. |
| Public IP | An address used for public IPv4 connectivity. |
| Elastic IP | A public IPv4 address allocated to your account. |
| Stop | Shut down and keep the instance. |
| Terminate | Permanently end the instance. |
| Release an Elastic IP | Return that address allocation to AWS. |


