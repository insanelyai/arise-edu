# What is Bluetooth?

Bluetooth is used for short-range wireless voice and data communication. It is a Wireless Personal Area Network (WPAN) technology and is used for data communications over smaller distances. This generation changed into being invented via Ericson in 1994. It operates within the unlicensed, business, scientific, and clinical (ISM) bands from 2.4 GHz to 2.485 GHz.

Bluetooth stages up to 10 meters. Depending upon the version, it presents information up to at least 1 Mbps or 3 Mbps. The spreading method that it uses is FHSS ([Frequency-hopping unfold spectrum](https://www.geeksforgeeks.org/ethical-hacking/frequency-hopping-spread-spectrum-in-wireless-networks/)). A Bluetooth network is called a piconet and a group of interconnected piconets is called a scatter net.

## Bluetooth

Bluetooth is a wireless technology that lets devices like phones, tablets, and headphones connect to each other and share information without needing cables. Bluetooth simply follows the principle of transmitting and receiving data using [radio waves](https://www.geeksforgeeks.org/physics/radio-waves/). It can be paired with the other device which has also Bluetooth but it should be within the estimated communication range to connect. When two devices start to share data, they form a network called piconet which can further accommodate more than five devices.

## ****Key Features of Bluetooth****

* The transmission capacity of Bluetooth is 720 kbps.
* Bluetooth is a wireless technology.
* Bluetooth is a Low-cost and short-distance radio communications standard.
* Bluetooth is robust and flexible.
* The basic architecture unit of Bluetooth is a [piconet](https://www.geeksforgeeks.org/electronics-engineering/what-is-piconet/).

## Architecture of Bluetooth

The architecture of Bluetooth defines two types of networks:

### ****Piconet****

Piconet is a type of Bluetooth network that containsone primary node called the master node and seven active secondary nodes called slave nodes. Thus, we can say that there is a total of 8 active nodes which are present at a distance of 10 meters. The communication between the primary and secondary nodes can be one-to-one or one-to-many. Possible communication is only between the master and slave; Slave-slave communication is not possible. It also has 255 parked nodes, these are secondary nodes and cannot take participation in communication unless it gets converted to the active state.

![piconet](https://media.geeksforgeeks.org/wp-content/uploads/20241126152859662823/piconet.webp)

### ****Scatternet****

It is formed by using various piconets. A slave that is present in one piconet can act as master or we can say primary in another piconet. This kind of node can receive a message from a master in one piconet and deliver the message to its slave in the other piconet where it is acting as a master. This type of node is referred to as a bridge node. A station cannot be mastered in two piconets.

![Scatternet](https://media.geeksforgeeks.org/wp-content/uploads/20240228134125/bluetootharchitecture-660.jpg)

## Bluetooth Protocol Stack

* ****Radio (RF) Layer:**** It specifies the details of the air interface, including frequency, the use of frequency hopping and transmit power. It performs modulation/demodulation of the data into [RF signals](https://www.geeksforgeeks.org/computer-networks/introduction-of-radio-frequency-identification-rfid/). It defines the physical characteristics of Bluetooth transceivers. It defines two types of physical links: connection-less and connection-oriented.
* ****Baseband Link Layer:**** The baseband is the digital engine of a Bluetooth system and is equivalent to the [MAC](https://www.geeksforgeeks.org/computer-networks/mac-address-in-computer-network/) sublayer in LANs.  It performs the connection establishment within a piconet, addressing, packet format, timing and power control.
* ****Link Manager Protocol Layer:**** It performs the management of the already established links which includes authentication and encryption processes. It is responsible for creating the links, monitoring their health, and terminating them gracefully upon command or failure.
* ****Logical Link Control and Adaption (L2CAP) Protocol Layer:**** It is also known as the heart of the Bluetooth protocol stack. It allows the communication between upper and lower layers of the Bluetooth protocol stack. It packages the data packets received from upper layers into the form expected by lower layers. It also performs segmentation and [multiplexing](https://www.geeksforgeeks.org/computer-networks/multiplexing-channel-sharing-in-computer-network/).
* ****Service Discovery Protocol (SDP) Layer:**** It is short for Service Discovery Protocol. It allows discovering the services available on another Bluetooth-enabled device.
* ****RF Comm Layer:**** It is a cabal replacement protocol. It is short for Radio Frontend Component. It provides a serial interface with [WAP](https://www.geeksforgeeks.org/computer-networks/wireless-application-protocol/) and OBEX. It also provides emulation of serial ports over the logical link control and adaption protocol(L2CAP). The protocol is based on the ETSI standard TS 07.10.
* ****OBEX:**** It is short for Object Exchange. It is a communication protocol to exchange objects between 2 devices.
* ****WAP:**** It is short for Wireless Access Protocol. It is used for internet access.
* ****TCS:**** It is short for [Telephony Control Protocol](https://www.geeksforgeeks.org/computer-networks/internet-telephony-protocol-h-323/). It provides telephony service. The basic function of this layer is call control (setup & release) and group management for the gateway serving multiple devices.
* ****Application Layer:**** It enables the user to interact with the application.

![Bluetooth Protocol Stack](https://media.geeksforgeeks.org/wp-content/uploads/20240228133129/bluetoothprotocolstack-660.jpg)

Bluetooth Protocol Stack

## Types of Bluetooth

Various types of Bluetooth are available in the market nowadays. Let us look at them.

* ****In-Car Headset:**** One can make calls from the car speaker system without the use of mobile phones.
* ****Stereo Headset:**** To listen to music in car or in music players at home.
* ****Webcam:**** One can link the camera with the help of Bluetooth with their laptop or phone.
* ****Bluetooth-Equipped Printer:**** The printer can be used when connected via Bluetooth with mobile phone or laptop.
* ****Bluetooth Global Positioning System (GPS):**** To use [Global Positioning System (GPS)](https://www.geeksforgeeks.org/blogs/gps-full-form/) in cars, one can connect their phone with car system via Bluetooth to fetch the directions of the address.

## Applications of Bluetooth

* It can be used in wireless headsets, wireless [PANs, and LANs.](https://www.geeksforgeeks.org/computer-networks/types-of-area-networks-lan-man-and-wan/)
* It can connect a digital camera wireless to a mobile phone.
* It can transfer data in terms of videos, songs, photographs, or files from one cell phone to another cell phone or computer.
* It is used in the sectors of Medical healthcare, sports and fitness, Military.

## Advantages

* It is a low-cost and easy-to-use device.
* It can also penetrate through walls.
* It creates an [Ad-hoc connection](https://www.geeksforgeeks.org/computer-networks/applications-of-ad-hoc-network-and-its-problems/) immediately without any wires.
* It is used for voice and data transfer.

## Disadvantages

* It can be hacked and hence, less secure.
* It has a slow data transfer rate of 3 Mbps.
* Bluetooth communication does not support [routing](https://www.geeksforgeeks.org/computer-networks/types-of-routing/).

## Conclusion

In summary, Bluetooth is a wireless technology that allows devices to connect and communicate with each other over short distances. It is commonly used for things like connecting headphones, keyboards, and transferring files between devices.
