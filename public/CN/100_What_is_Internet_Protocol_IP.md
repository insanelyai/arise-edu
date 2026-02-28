# What is Internet Protocol (IP)?

The Internet Protocol (IP) is a set of rules that allows computers and other devices to communicate over the Internet. It ensures that information sent from one device reaches the correct destination by using a unique set of numbers known as IP addresses.

![what_is_internet_protocol_ip_](https://media.geeksforgeeks.org/wp-content/uploads/20250731105347220417/what_is_internet_protocol_ip_.webp)

Whether you're browsing websites, sending emails, or watching videos, the Internet Protocol helps manage how information travels, making sure everything works smoothly and efficiently.

## ****Why is Internet Protocol Important?****

The Internet Protocol is a fundamental component of the Internet and computer networks, responsible for delivering packets of data from the source host to the destination host based on their IP addresses. It ensures that packets of data get to the right destination from the source device.

Each device connected to a network is assigned an IP address, which serves as a "****home address****" for the device, enabling other devices to locate and send messages to it and providing the addressing and routing mechanisms the devices require for their communications.

IP works in conjunction with the [Internet Control Message Protocol (ICMP)](https://www.geeksforgeeks.org/computer-networks/internet-control-message-protocol-icmp/) to send error messages and operational information (e.g., destination unreachable, echo requests), which inform senders about issues in packet delivery. Unlike some protocols, IP does not establish a connection before transmitting data, making it a connectionless protocol that allows for more flexible and efficient data transmission

These terms form the foundation for understanding how devices communicate and exchange data efficiently across a network.

![primary_terminologies](https://media.geeksforgeeks.org/wp-content/uploads/20250805110525355448/primary_terminologies.webp)

* ****IP Address:**** [IP address](https://www.geeksforgeeks.org/computer-science-fundamentals/what-is-an-ip-address/) is referred as a number sticker given to each device that belongs to the network which utilizes Internet Protocol to communicate. It serves two main purposes: host or network interface recognition, identifier or location addressing.

* ****Packet:**** A packet is a parcel of data that is switched between an origin and a destination via the Internet or some other network that is based on the [packet switching mechanism](https://www.geeksforgeeks.org/computer-networks/packet-switching-and-delays-in-computer-network/). This component mainly has a header and a payload.

* ****Router:**** A router is a network device that (serves as) a forwarding point for data packets between computer networks. [Routers](https://www.geeksforgeeks.org/computer-networks/introduction-of-a-router/) carry out the traffic routing functions through the Internet.

* ****IPv4:**** Internet Protocol version 4 (IPv4) is a protocol that tends to provide connectivity between the desktop computers online and that application layer is the wider application one that covers most of the Internet communications nowadays

* ****IPv6:**** Internet Protocol version 6 (IPv6), the final iteration in the series of the upgrades to the Internet Protocol, is used for the purpose of identifying, locating and routing of various computers so that traffic through Internet can be transferred properly.

## TOP 20 Essential Protocols

These protocols and ports are fundamental for network communication, troubleshooting, and securing services.

| Port | Protocol | Common Service | Use Case |
| --- | --- | --- | --- |
| 20 | TCP | FTP (Data) | File transfers (active mode) |
| 21 | TCP | FTP (Control) | File transfer control |
| 22 | TCP | SSH | Secure remote login, SFTP |
| 23 | TCP | Telnet | Remote login (insecure) |
| 25 | TCP | SMTP | Sending email |
| 53 | TCP/UDP | DNS | Domain name resolution |
| 67 | UDP | DHCP (Server) | Assigning IP addresses |
| 68 | UDP | DHCP (Client) | Receiving IP addresses |
| 80 | TCP | HTTP | Web traffic |
| 110 | TCP | POP3 | Receiving email |
| 123 | UDP | NTP | Time synchronization |
| 135 | TCP | Microsoft RPC | DCOM services on Windows |
| 137 | UDP | NetBIOS Name Service | Windows file sharing |
| 138 | UDP | NetBIOS Datagram | Windows file sharing |
| 139 | TCP | NetBIOS Session | Windows SMB traffic |
| 143 | TCP | IMAP | Email retrieval |
| 161 | UDP | SNMP | Network management |
| 443 | TCP | HTTPS | Secure web traffic |
| 445 | TCP | Microsoft-DS (SMB) | File and printer sharing |
| 3389 | TCP | RDP | Remote Desktop Protocol |

## How Does IP Addressing Work?

Every device connected to a network (such as the internet or a local network) needs a unique identifier so it can be located and communicated with other devices. So, the [IP address](https://www.geeksforgeeks.org/computer-science-fundamentals/what-is-an-ip-address/) serves this purpose. IP addresses are used by routers to determine how to forward data packets across the internet or a local network. This is essential for the delivery of data between devices located in different geographical regions or network segments.

![How-does-IP-addressing-work](https://media.geeksforgeeks.org/wp-content/uploads/20241209114045111342/How-does-IP-addressing-work.webp)

IP addressing uniquely identifies each device on a network using IPv4 or IPv6 addresses, assigned either statically or dynamically through [DHCP](https://www.geeksforgeeks.org/computer-networks/dynamic-host-configuration-protocol-dhcp/). DNS translates human-readable domain names into these IP addresses, while protocols like ARP (for IPv4) or NDP (for IPv6) map IPs to physical [MAC addresses](https://www.geeksforgeeks.org/computer-networks/mac-address-in-computer-network/) locally. Data is encapsulated into IP packets containing source and destination addresses, which are routed through network devices using routing tables and protocols such as OSPF or [BGP](https://www.geeksforgeeks.org/computer-networks/border-gateway-protocol-bgp/) to reach their target. In private networks, [NAT](https://www.geeksforgeeks.org/computer-networks/network-address-translation-nat/) allows multiple devices to share a single public IP, conserving address space and enhancing security by hiding internal addresses. Upon reaching the destination, packets are decapsulated and processed by the appropriate applications. This comprehensive system ensures accurate, secure, and reliable data delivery across interconnected networks.

## What is an IP Packet?

An [IP packets](https://www.geeksforgeeks.org/computer-networks/tcp-ip-packet-format/) is the basic unit of data transmission in an IP network. It consists of a header and a payload:

* ****Header****: The header contains essential control information, such as the source and destination IP addresses, that helps routers determine where to send the packet.
* ****Payload****: The payload contains the actual data being transmitted. Once the packet reaches its destination, the data in the payload is delivered to the appropriate application or protocol

TRouters examine the IP header and use the destination IP address to determine the best route for the packet. The packet may pass through multiple routers before reaching its destination. Upon arrival, the packet is decapsulated, and the payload is passed to the relevant application on the receiving device.

![IP Packet](https://media.geeksforgeeks.org/wp-content/uploads/20240408150643/IP-Packetdrawio-660.png)

IP Packet

## How Does the IP Routing Work?

[IP routing](https://www.geeksforgeeks.org/computer-networks/what-is-ip-routing/) is a procedure of routing the information from the source to the recipient to enable its direction to the final destination. As we also know that the data is broken into several pieces, and then each piece will almost definitely go through several routers until these data ends up in the final destination. The path that the set of data package follows is determined by the [routing algorithm](https://www.geeksforgeeks.org/computer-networks/classification-of-routing-algorithms/).

Besides the size of packet and the header length, the design of the routing algorithm takes into account other factors related to determining the most suitable route for the data from the sender to the destination. At the arrival of the datagram at some router, then source address and destination address fields are employed with a routing table to decide the subsequent hop's address.

![IP-routing](https://media.geeksforgeeks.org/wp-content/uploads/20241201224503099014/IP-routing.jpg)

IP Routing

Considering that it runs until it ultimately arrives at its desired point. The data which is getting distributed into multiple packages will be reached destination by travelling through different independent packets.

### ****Example:****

The TCP layer in an email server carries out this service by means of dividing the data into packets, providing numbers to each of the packets as well as to send these packets to the IP layer. This IP layer later resends the packet to the email server becoming the destination. On the recipient server, other way around, the TCP layer separates the data packets from the IP layer and remains its original text. This command goes to the mail application.
