# Address Resolution Protocol - ARP

ARP (Address Resolution Protocol) is a network protocol used to determine the MAC address (hardware address) corresponding to an IP address.

* When one device in a LAN (Local Area Network) wants to communicate with another, it must know the destination’s MAC address.
* Since users and applications work with IP addresses, ARP acts as the translator, converting IP addresses into MAC addresses.

> ****Note:**** ARP works at the Network Layer (Layer 3) but interacts closely with the Data Link Layer (Layer 2). It was defined in RFC 826 (1982) and is still widely used with IPv4, Ethernet, Frame Relay, and ATM technologies.

## Important ARP Terms

* ****ARP Cache****: A table where resolved MAC addresses are stored for quick future use.
* ****ARP Cache Timeout****: The duration for which an entry remains valid in the ARP cache.
* ****ARP Request****: A broadcast message asking, "Who has this IP address?”
* ****ARP Reply/Response****: A unicast message containing the MAC address of the requested IP.

## Types of ARP

There are four main types of ARP, each used in different scenarios:

### 1. Proxy ARP

* Allows a proxy device (like a router) to respond to ARP requests on behalf of another device.
* Useful for hiding network complexity or connecting different subnets.

### 2. Gratuitous ARP

* A host sends an ARP request for its own IP address.
* Used to detect duplicate IP addresses and update ARP tables on other devices.

### 3. Reverse ARP (RARP)

* Used by a device to discover its own IP address when it only knows its MAC address.
* Example: Diskless computers at boot time request their IP from a server.

### 4. Inverse ARP (InARP)

* Opposite of ARP - used to discover the IP address from a known MAC address.
* Common in technologies like Frame Relay and ATM networks.

## How ARP Works

The working of ARP can be explained in the following steps:

![system_](https://media.geeksforgeeks.org/wp-content/uploads/20251010151409017059/system_.webp)

ARP Protocol

* ****Sender checks ARP Cache:**** If the MAC address for the destination IP is already cached, communication starts immediately.
* ****ARP Request Broadcast****: If not cached, the sender broadcasts an ARP request on the LAN.
* ****All Devices Receive Request****: Each device checks whether the requested IP matches its own.
* ****Destination Replies****: The device with the matching IP sends an ARP reply (unicast) containing its MAC address.
* ****Cache Update****: The sender updates its ARP cache with the new MAC address for future use.

## ARP Message Format

An ARP message consists of several fields:

![hardware_type](https://media.geeksforgeeks.org/wp-content/uploads/20251010151455296543/hardware_type.webp)

Message format of ARP

* ****Hardware Type (2 bytes):**** Defines hardware (Ethernet = 1).
* ****Protocol Type (2 bytes):**** Defines protocol (IPv4 = 0x0800).
* ****Hardware Address Length (1 byte):**** Length of MAC address (6 for Ethernet).
* ****Protocol Address Length (1 byte):**** Length of IP address (4 for IPv4).
* ****Operation Code (2 bytes):**** 1 for request, 2 for reply.
* ****Sender Hardware Address:**** MAC of the sender.
* ****Sender Protocol Address:**** IP of the sender.
* ****Target Hardware Address:**** Empty in request; receiver’s MAC in reply.
* ****Target Protocol Address:**** Receiver’s IP.

## Advantages of ARP Protocol

* ****Automatic Mapping:**** No need for manual configuration to resolve MAC addresses.
* ****Efficiency:**** Ensures smooth communication within LANs.
* ****Transparency:**** Works in the background without user intervention.
* ****Flexibility:**** Supports different types (Proxy, Gratuitous, Reverse, Inverse) for varied networking needs.

  

Address Resolution Protocol in Computer Network

## Address Resolution Protocol in Computer Network

## Network Layer Protocol-ARP in Computer Network
