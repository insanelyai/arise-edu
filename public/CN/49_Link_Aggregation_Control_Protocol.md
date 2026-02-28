# Link Aggregation Control Protocol

LACP is an IEEE standard protocol that allows multiple Ethernet interfaces to operate as a single logical channel. It automatically detects and configures aggregation between devices, eliminating the need for manual configuration.

* Supports up to 16 Ethernet interfaces in an EtherChannel.
* Maximum of 8 active links in a LAG; the remaining act as standby.
* Provides automatic link detection, failover, and load balancing.

## LACP Modes

LACP operates in two negotiation modes:

* Active Mode -> The port actively sends LACPDU (Link Aggregation Control Protocol Data Units) to initiate aggregation.
* Passive Mode -> The port responds to LACP requests but does not initiate aggregation.

## LACP Architecture and OSI Model Layers

* ****Layer 1 (Physical Layer):**** Aggregates physical Ethernet links into a single logical channel.
* ****Layer 2 (Data Link Layer):**** Bundles switch ports, managing MAC addresses and Ethernet frames.
* ****Layer 3 (Network Layer):**** Uses hashing algorithms (e.g., based on IP/MAC addresses or TCP/UDP ports) for load balancing and packet forwarding.

## Features of LACP

* ****Port range:**** 1–8 active links in a LAG.
* ****LACP Multicast Address:**** Uses `01:80:C2:00:00:02` for LACPDU communication.
* ****Timers:**** Fast mode -> LACP packets sent every 1 second & Slow mode (default) -> LACP packets sent every 30 seconds.
* ****Load Balancing:**** Can be based on per-packet, per-flow, or per-socket methods.
* ****Failover Support:**** Automatic rerouting of traffic to available links if one fails.

## LACP Standards

### 1. IEEE 802.3ad (Original Standard):

* Introduced link aggregation for Ethernet.
* Bundles multiple full-duplex Ethernet links into one logical interface (LAG).
* ****Example:**** Instead of purchasing a costly 1 Gbps link, an organization can bundle five 100 Mbps links to achieve 500 Mbps effective bandwidth.

### 2. IEEE 802.1AX (Enhanced Standard):

* Successor to 802.3ad.
* Provides better fault tolerance, redundancy, and higher link availability.
* Commonly used in modern switches and data centers for scalable performance.

## LACP Configuration (Cisco Example)

> # Enable LACP on switch ports  
> Switch(config)# interface range fa0/0 - 3  
> Switch(config-if-range)# channel-group 1 mode active  
> Switch(config-if-range)# exit  
>   
> # Verify EtherChannel  
> Switch# show etherchannel summary

Below are screenshots for a better understanding of the process:

![LACP Port Selection](https://media.geeksforgeeks.org/wp-content/uploads/20220501192652/LACPTopport1.png)

LACP Port Selection

> Here, ports fa0/0–fa0/3 are aggregated into LAG 1 using LACP in active mode 

![LACP Commands](https://media.geeksforgeeks.org/wp-content/uploads/20220501192726/LACPBotport2.png)

LACP Commands

## Benefits of LACP

* ****Increased Bandwidth:**** Multiple links act as a single high-capacity channel.
* ****Fault Tolerance:**** If one link fails, traffic is automatically redirected to others.
* ****Load Balancing:**** Distributes traffic efficiently across aggregated links.
* ****Cost Efficiency:**** Cheaper than purchasing high-speed dedicated links.
* ****Simplified Management:**** Single logical IP assigned to the LAG reduces complexity.

## Limitations of LACP

* ****Complexity:**** Requires compatible devices and proper configuration.
* ****Out-of-Order Delivery Risk:**** If traffic is load-balanced per packet instead of per flow.
* ****VLAN Restrictions:**** VLAN tagging must be carefully managed over LAGs.
* ****Scalability Limits:**** Only 16 ports per LAG; only 8 active at once.

## Real-World Applications

* ****Enterprise LANs:**** Aggregating switch uplinks for higher bandwidth.
* ****Data Centers:**** Enhancing throughput and redundancy for servers and storage systems.
* ****Service Providers:**** Bundling multiple WAN links to deliver high-speed connectivity.
* ****High-Availability Systems:**** Ensuring zero downtime with automatic failover.
