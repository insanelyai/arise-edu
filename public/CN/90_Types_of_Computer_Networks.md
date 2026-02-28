# Types of Computer Networks

A computer network is a group of two or more independent computers and devices connected to share data, resources, and services. These connections can be established using wired media or wireless technologies.

Imagine sending a message from your smartphone to a friend’s laptop or accessing files stored on a remote server. All of this is possible because of a computer network.

Types of Computer Networks are classified based on several factors:

1. Geographical area
2. Transmission medium
3. Ownership and access control

## Classification Based on ****Geographical Area****

Classification based on geographical area refers to categorizing computer networks according to the physical distance or area they cover, ranging from small personal spaces to large global regions.

Based on geographical area, computer networks are mainly divided into five types:

![Network](https://media.geeksforgeeks.org/wp-content/uploads/20250707131824694177/Network-660.webp)

Network

### ****1. Personal Area Network (PAN)****

A ****Personal Area Network (PAN)**** connects personal devices within a very short range around a single user.

* ****Coverage Range:**** 1–10 meters
* ****Key Technologies:**** Bluetooth, NFC, Infrared
* ****Real-World Example:**** Smartphone connected to wireless earbuds
* ****When It Is Used:**** For short-range communication between personal devices

![PAN](https://media.geeksforgeeks.org/wp-content/uploads/20250707131953308359/PAN-660.webp)

Personal Area Network

### ****2. Local Area Network (LAN)****

A ****Local Area Network (LAN)**** connects computers and devices within a limited area such as a home, office, or building.

* ****Coverage Range:**** One room, building, or small campus
* ****Key Technologies:**** Ethernet, Wi-Fi
* ****Real-World Example:**** Home or office Wi-Fi network
* ****When It Is Used:**** For fast and secure communication within a local location

![LAN](https://media.geeksforgeeks.org/wp-content/uploads/20250707142725200236/LAN-660.webp)

Local Area Network

### ****3. Campus Area Network (CAN)****

A ****Campus Area Network (CAN)**** connects multiple LANs within a campus or a group of nearby buildings.

* ****Coverage Range:**** University or corporate campus
* ****Key Technologies:**** Ethernet, Fiber Optics
* ****Real-World Example:**** College or corporate campus network
* ****When It Is Used:**** To interconnect LANs across a campus under one organization

![can](https://media.geeksforgeeks.org/wp-content/uploads/20250707143030790796/can.webp)

Campus Area Network

### ****4. Metropolitan Area Network (MAN)****

A ****Metropolitan Area Network (MAN)**** connects multiple networks within a city or metropolitan region.

* ****Coverage Range:**** City or large town
* ****Key Technologies:**** Fiber Optics, Microwave, Metro Ethernet
* ****Real-World Example:**** City-wide ISP network
* ****When It Is Used:**** To provide high-speed connectivity across a city

![man](https://media.geeksforgeeks.org/wp-content/uploads/20250707143133581719/man.webp)

Metropolitan Area Network (MAN)

### ****5. Wide Area Network (WAN)****

A ****Wide Area Network (WAN)**** connects networks over large geographical areas such as countries or continents.

* ****Coverage Range:**** Country, continent, or global
* ****Key Technologies:**** Leased lines, Satellite links, Internet
* ****Real-World Example:**** The Internet
* ****When It Is Used:**** To enable long-distance and global communication

![WAN](https://media.geeksforgeeks.org/wp-content/uploads/20250707143226960094/WAN-660.webp)

Wide Area Network

## Classification Based on Transmission Medium

Computer networks can also be classified based on how data is transmitted between devices. Transmission technology refers to the method or medium used to send data signals from one device to another.

Based on transmission technology, computer networks are mainly divided into two types:

### ****1. Broadcast Network****

* Uses a shared communication medium among all connected devices.
* Data transmitted by one node is received by all other nodes in the network.
* Each data packet contains a destination address, and only the intended device processes it.
* Communication follows a one-to-many model.
* No dedicated physical path exists between sender and receiver.
* Mostly used in local area networks (LANs).
* Simple design but performance decreases as the number of devices increases.

****Examples:****

* Ethernet (bus-based)
* Wireless LAN (Wi-Fi)

### ****2. Point-to-Point Network****

* Uses dedicated links between communicating devices.
* Data is transmitted directly from one node to another.
* Communication follows a one-to-one model.
* Data may pass through intermediate devices (routers or switches).
* Requires routing algorithms to determine the best path.
* Commonly used in wide area networks (WANs).
* More scalable and secure than broadcast networks.

****Examples:****

* Internet
* Leased line networks
* Telephone networks

## Classification Based on Ownership and Access Control

Ownership and access control refer to who owns a network and who is permitted to use it. This classification focuses on administrative control and accessibility, rather than transmission medium, size, or technology.

Based on transmission technology, computer networks are mainly divided into three types:

****1. Private Network****

* Owned and managed by an individual, organization, or institution
* Access is restricted to authorized users only
* Requires authentication such as usernames, passwords, VPNs, or access tokens
* Used mainly for internal communication
* Offers higher security, privacy, and control
* Can be implemented using wired or wireless technologies
* Commonly used in companies, schools, banks, and government organizations

****Examples:****

* Corporate intranet
* Office LAN
* Private cloud network

### ****2. Public Network****

* Owned by service providers or government authorities
* Accessible to the general public
* Requires little or no authorization to connect
* Offers wide accessibility but lower security
* Usually shared by a large number of users
* Can operate over both wired and wireless media

****Examples:****

* Internet
* Public Wi-Fi networks
* Mobile cellular networks

### ****3. Hybrid Network****

* Combination of private and public networks
* Some parts of the network are restricted, while others are publicly accessible
* Allows organizations to maintain internal security while providing external connectivity
* Common in modern enterprise and cloud-based systems

****Examples:****

* Corporate network connected to the Internet
* Enterprise cloud networks
* Online banking systems

## Internetwork

* An internetwork is a collection of two or more independent networks connected together to function as a single logical network.
* It enables communication between devices across different networks.
* The Internet itself is the largest example of an internetwork.

****Key Characteristics****

* Consists of multiple networks, not just individual computers
* Networks may differ in:
  + Size (LAN, MAN, WAN)
  + Technology (wired or wireless)
  + Architecture
* Uses networking devices to interconnect networks
* Communication is enabled through standard protocols

There are two main types, Intranet and Extranet.

![intranet_vs_extranet](https://media.geeksforgeeks.org/wp-content/uploads/20251229170338851110/intranet_vs_extranet.webp)

Intranet and Extranet

### 1. Intranet

An intranet is a private network used within an organization. It is accessible only to authorized users such as employees.

### ****Key Features****

* Owned and controlled by a single organization
* Access restricted using login credentials
* Used for internal communication and collaboration
* Improves information sharing within the organization
* Uses Internet protocols like TCP/IP, HTTP, and FTP
* Can be implemented using wired or wireless networks

### ****Uses****

* Employee portals
* Internal emails and messaging
* Sharing company policies and documents
* Internal applications (HR, payroll, project management)

### ****Examples****

* Corporate internal website
* University campus portal
* Government department internal systems

### 2. Extranet

An extranet is an extension of an intranet that allows limited access to external users. it connects the organization's internal network with trusted outsiders.

### ****Key Features****

* Partially private network
* Access provided to partners, vendors, suppliers, or customers
* Requires authentication and authorization
* Improves business collaboration
* Often implemented using VPN or secure web access

### ****Uses****

* Business-to-business (B2B) communication
* Supply chain management
* Customer portals
* Partner collaboration platforms

### ****Examples****

* Supplier management system
* Online banking portals
* Vendor access portals

  

Types of Networks in Computer Network
