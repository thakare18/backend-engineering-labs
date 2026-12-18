# AWS Security Groups and Network ACLs

An EC2 instance sits inside a subnet, and the subnet sits inside a VPC. A **network ACL** controls traffic crossing the subnet boundary. A **security group** controls traffic at the instance's network interface. Both layers matter when a request crosses a subnet boundary to reach an instance.

## Start with the EC2 Console

1. Open **EC2 → Instances** and select the instance.
2. In the **Security** tab, open its security group and look at **Inbound rules** and **Outbound rules**.
3. In the **Networking** tab, find the VPC and subnet associated with the instance.
4. Open the subnet in the VPC console and find its associated **Network ACL**. Compare the ACL's inbound and outbound rules with the instance's security group rules.

The instance examined in the lesson has an inbound rule for **SSH over TCP port 22**. The source field tells you which IP addresses can use that rule. A source of `0.0.0.0/0` includes every IPv4 address. The launch wizard can create a security group, and instances with similar needs can share a group. [AWS security group guide](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html)

## VPC, subnets and routing

A **Virtual Private Cloud (VPC)** is an isolated network in AWS. You can divide it into several subnets and place EC2 instances inside them. A subnet's route table sends traffic toward the correct destination.

A **public subnet** has a route to an internet gateway. In the public IPv4 example, reaching an instance from the internet also requires an appropriate public address and rules that let the traffic through. The gateway in the sketch represents the internet gateway for that path. A NAT gateway serves a different path, where instances in private subnets initiate connections to services outside the VPC. [AWS internet gateway guide](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html) · [AWS NAT gateway guide](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html)

## The two layers of rules

**Inbound** means traffic coming in. **Outbound** means traffic going out. For a subnet, those directions are relative to its boundary. For an EC2 instance, they are relative to its network interface.

| | Security group (SG) | Network ACL (NACL) |
| --- | --- | --- |
| Applies to | A resource's network interface | A subnet |
| Rules | Allow rules for inbound and outbound traffic | Numbered allow and deny rules for inbound and outbound traffic |
| Rule matching | New traffic needs a matching allow rule | Starts with the lowest rule number and uses the first match |
| Connection tracking | **Stateful.** Replies to allowed traffic are automatically allowed. | **Stateless.** The request and reply need rules for their respective directions. |

The checks use network details such as the source or destination IP address, protocol and port. The default NACL shown in the lesson allows traffic in both directions. With that setup, the security group's inbound rules still determine which new connections can reach the instance. [AWS network ACL guide](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) · [Default NACL rules](https://docs.aws.amazon.com/vpc/latest/userguide/default-network-acl.html)

## Architecture

![VPC diagram showing a gateway, subnets, EC2 instances, security groups and network ACLs](architecture/security-groups-and-nacls.png)

The left side shows a VPC with a gateway and two subnets. Instances A and B sit in the public subnet. The blue NACL sits at that subnet's boundary, and the outline around Instance A highlights its security group. The right side uses two separate subnet boundaries to show a request and reply between two instances.

### Internet request to Instance A

1. The request comes in through the internet gateway and is routed toward the public subnet.
2. The subnet's **inbound NACL** checks whether to admit the packet. A deny at this point stops it from reaching the instance.
3. Instance A's **inbound security group rules** decide whether to allow the new connection. If the rules allow it, the request reaches EC2.
4. Instance A processes the request and sends a reply. Its security group recognises the allowed connection and permits the response.
5. The subnet's **outbound NACL** evaluates the reply independently. If the rules allow it, it can leave through the gateway.

### Request and reply between instances in different subnets

| Direction | Order of checks |
| --- | --- |
| Request from A to B | A's outbound security group → A's outbound NACL → B's inbound NACL → B's inbound security group |
| Reply from B to A | B's security group allows the tracked reply → B's outbound NACL checks it → A's inbound NACL checks it → A's security group allows the tracked reply |

For the initial request, A's security group must allow the new outbound connection and B's must allow it inbound. Once the connection is allowed, the security groups remember it. The NACLs independently check the return traffic. This is why a request can arrive at B while its reply still gets blocked at a subnet boundary. In the left sketch, A and B are in the same subnet, so traffic between them stays inside that subnet and is still subject to their security groups. [AWS security group guide](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) · [AWS network ACL guide](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html)

## Read the SSH example

If the NACL allows the traffic but the security group admits only new inbound SSH connections on port 22, a web server on that instance would need an inbound rule for its web port before a browser could connect. When checking access, follow the same order as the packet. Check the route, the subnet's NACL and the security group at the destination.


