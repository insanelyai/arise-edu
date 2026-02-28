# Distance Vector Routing (DVR) Protocol

Distance Vector Routing (DVR) is a protocol where each router keeps a table showing the distance (in hops) to all other routers. Routers regularly share these tables with neighbors, so they can update routes and always find the shortest, most efficient paths for data.

The Distance Vector Routing Algorithm is based on the [Bellman-Ford Algorithm](https://www.geeksforgeeks.org/dsa/bellman-ford-algorithm-dp-23/). It was first used in the old ARPANET.

* Each router tells its neighbors about changes in the network topology (like new links or failures).
* Each router uses this information to recalculate the shortest paths to every destination.

### ****Bellman-Ford Basics****

Each router maintains a distance vector table that shows the shortest known distance to every other router.

Information stored in a DV router includes:

* A unique Router ID
* Link cost for each connection (can be static or dynamic)
* Number of intermediate hops needed to reach other routers

Initialization:

* Distance to itself = 0
* Distance to all other routers = infinity

## ****How Distance Vector Algorithm works?****

****1. Routers share information****: Each router sends its distance vector to all its neighbors.

****2. Routers update information****:

* When a router receives a neighbor’s table, it saves it.
* If new information changes the shortest path, the router updates its own table.
* Updates also occur if a link goes down.

D\_x(y) = \min \{ C(x,v) + D\_v(y) \}

****3. Distance calculation:****  
 The cost of reaching a destination is calculated using the Bellman-Ford equation:

Where:

* Dx​(y) = cost from router x to destination y
* C(x,v) = cost from router x to neighbor v
* Dv(y)= cost from neighbor v to destination y

****Example:**** Consider 3-routers X, Y and Z as shown in figure. Each router have their routing table. Every routing table will contain distance to the destination nodes.

![Distance Vector Routing (DVR)](https://media.geeksforgeeks.org/wp-content/uploads/DVP1.jpg)

Consider router X , X will share it routing table to neighbors and neighbors will share it routing table to it to X and distance from node X to destination will be calculated using bellmen- ford equation.

> Dx(y) = min { C(x,v) + Dv(y)} for each node y ? N

As we can see that distance will be less going from X to Z when Y is intermediate node(hop) so it will be update in routing table X.

![Distance Vector Routing (DVR)](https://media.geeksforgeeks.org/wp-content/uploads/dvp2.jpg)

Similarly for Z also:

![Distance Vector Routing (DVR)](https://media.geeksforgeeks.org/wp-content/uploads/dvp3.jpg)

Finally the routing table for all:

![Distance Vector Routing (DVR)](https://media.geeksforgeeks.org/wp-content/uploads/dvp4.jpg)

## Applications of Distance Vector Routing Algorithm

The Distance Vector Routing Algorithm has several uses:

* ****Computer Networking**** : It helps route data packets in networks.
* ****Telephone Systems****: It's used in some telephone switching systems.
* ****Military Applications****: It has been used to route missiles.

## ****Advantages****

* ****Shortest Path:**** Finds the best route for data.
* ****Wide Usage:**** Works in LANs, MANs, and WANs.
* ****Easy to Implement:**** Simple setup with low resource requirements.

## Disadvantages

* ****Slow Convergence:**** Takes time to adapt to changes.
* ****Count-to-Infinity Problem:**** Can keep increasing hop counts endlessly in some failure cases.
* ****More Traffic:**** Routers share updates periodically, even if nothing changes, which wastes bandwidth.
* ****Scalability Issues:**** Large networks mean larger routing tables, which can cause congestion on WAN links.

  

Distance Vector Routing (DVR) Protocol

## Distance Vector Routing (DVR) Protocol

## Distance vector routing(DVR)in Computer Network

A

akash sharan

A

akash sharan
