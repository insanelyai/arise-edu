# DBMS Architecture 1-level, 2-Level, 3-Level

A DBMS architecture defines how users interact with the database to read, write, or update information. A well-designed architecture and schema (a blueprint detailing tables, fields and relationships) ensure data consistency, improve performance and keep data secure.

## Types of DBMS Architecture

There are several types of DBMS Architecture that we use according to the usage requirements.

* 1-Tier Architecture
* 2-Tier Architecture
* 3-Tier Architecture

## 1-Tier Architecture

In 1-Tier Architecture, the user works directly with the [database](https://www.geeksforgeeks.org/dbms/what-is-database/) on the same system. This means the client, server and database are all in one application. The user can open the application, interact with the data and perform tasks without needing a separate server or network connection.

![DBMS-1-Tier-Architecture](https://media.geeksforgeeks.org/wp-content/uploads/20230509110722/DBMS-1-Tier-Architecture.webp)

DBMS 1-Tier Architecture

* A common example is Microsoft Excel. Everything from the user interface to the logic and data storage happens on the same device. The user enters data, performs calculations and saves files directly on their computer.
* This setup is simple and easy to use, making it ideal for personal or standalone applications. It does not require a network or complex setup, which is why it's often used in small-scale or individual use cases.
* This architecture is simple and works well for personal, standalone applications where no external server or network connection is needed.

### Advantages of 1-Tier Architecture

Below mentioned are the advantages of 1-Tier Architecture.

* ****Simple Architecture:**** 1-Tier Architecture is the most simple architecture to set up, as only a single machine is required to maintain it.
* ****Cost-Effective:**** No additional hardware is required for implementing 1-Tier Architecture, which makes it cost-effective.
* ****Easy to Implement:**** 1-Tier Architecture can be easily deployed and hence it is mostly used in small projects.

### Disadvantages of 1-Tier Architecture

* ****Limited to Single User:**** Only one person can use the application at a time. It’s not designed for multiple users or teamwork.
* ****Poor Security:**** Since everything is on the same machine, if someone gets access to the system, they can access both the data and the application easily.
* ****No Centralized Control:**** Data is stored locally, so there's no central database. This makes it hard to manage or back up data across multiple devices.
* ****Hard to Share Data:**** Sharing data between users is difficult because everything is stored on one computer.

## 2-Tier Architecture

The 2-tier architecture is similar to a basic [client-server model](https://www.geeksforgeeks.org/system-design/client-server-model/). The application at the client end directly communicates with the database on the server side. APIs like ODBC and JDBC are used for this interaction. The server side is responsible for providing query processing and transaction management functionalities.

![2_tier](https://media.geeksforgeeks.org/wp-content/uploads/20250108093805302915/2_tier.webp)

DBMS 2-Tier Architecture

* On the client side, the user interfaces and application programs are run. The application on the client side establishes a connection with the server side to communicate with the DBMS. For Example: A Library Management System used in schools or small organizations is a classic example of two-tier architecture.
* ****Client Layer (Tier 1):**** This is the user interface that library staff or users interact with. For example they might use a desktop application to search for books, issue them, or check due dates.
* ****Database Layer (Tier 2):**** The database server stores all the library records such as book details, user information and transaction logs.
* The client layer sends a request (like searching for a book) to the database layer which processes it and sends back the result. This separation allows the client to focus on the user interface, while the server handles data storage and retrieval.

### Advantages of 2-Tier Architecture

* ****Easy to Access:**** 2-Tier Architecture makes easy access to the database, which makes fast retrieval.
* ****Scalable:**** We can scale the database easily, by adding clients or upgrading hardware.
* ****Low Cost:**** 2-Tier Architecture is cheaper than 3-Tier Architecture and  [Multi-Tier Architecture](https://www.geeksforgeeks.org/dbms/multi-tier-architecture-of-data-warehouse/).
* ****Easy Deployment:**** 2-Tier Architecture is easier to deploy than 3-Tier Architecture.
* ****Simple:**** 2-Tier Architecture is easily understandable as well as simple because of only two components.

### Disadvantages of 2-Tier Architecture

* ****Limited Scalability:**** As the number of users increases, the system performance can slow down because the server gets overloaded with too many requests.
* ****Security Issues:**** Clients connect directly to the database, which can make the system more vulnerable to attacks or data leaks.
* ****Tight Coupling:**** The client and the server are closely linked. If the database changes, the client application often needs to be updated too.
* ****Difficult Maintenance:**** Managing updates, fixing bugs, or adding features becomes harder when the number of users or systems increases.

## 3-Tier Architecture

In [3-Tier Architecture](https://www.geeksforgeeks.org/dbms/introduction-of-3-tier-architecture-in-dbms-set-2/), there is another layer between the client and the server. The client does not directly communicate with the server. Instead, it interacts with an application server which further communicates with the database system and then the query processing and transaction management takes place. This intermediate layer acts as a medium for the exchange of partially processed data between the server and the client. This type of architecture is used in the case of large web applications.

![3_tier](https://media.geeksforgeeks.org/wp-content/uploads/20250108093901256398/3_tier.webp)

DBMS 3-Tier Architecture

****Example:**** E-commerce Store

* ****User****: You visit an online store, search for a product and add it to your cart.
* ****Processing****: The system checks if the product is in stock, calculates the total price and applies any discounts.
* ****Database****: The product details, your cart and order history are stored in the database for future reference.

### Advantages of 3-Tier Architecture

* ****Enhanced scalability:**** Scalability is enhanced due to the distributed deployment of application servers. Now, individual connections need not be made between the client and server.
* ****Data Integrity:**** 3-Tier Architecture maintains Data Integrity. Since there is a middle layer between the client and the server, data corruption can be avoided/removed.
* ****Security:**** 3-Tier Architecture Improves Security. This type of model prevents direct interaction of the client with the server thereby reducing access to unauthorized data.

### Disadvantages of 3-Tier Architecture

* ****More Complex:**** 3-Tier Architecture is more complex in comparison to 2-Tier Architecture. Communication Points are also doubled in 3-Tier Architecture.
* ****Difficult to Interact:**** It becomes difficult for this sort of interaction to take place due to the presence of middle layers.
* ****Slower Response Time:**** Since the request passes through an extra layer (application server), it may take more time to get a response compared to 2-Tier systems.
* ****Higher Cost:**** Setting up and maintaining three separate layers (client, server and database) requires more hardware, software and skilled people. This makes it more expensive.
