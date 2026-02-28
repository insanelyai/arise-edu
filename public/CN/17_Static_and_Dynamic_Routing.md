# Static and Dynamic Routing

Routing controls how data packets move from source to destination, ensuring efficient and reliable delivery. It can be done in the following two ways:

1. Static Routing
2. Dynamic Routing

## ****1. Static Routing****

[Static Routing](https://www.geeksforgeeks.org/computer-networks/types-of-routing/) is also known as ****non-adaptive**** routing which doesn't change the routing table unless the network administrator changes or modifies them manually. Static routing does not use complex routing algorithms and It provides higher or more security than dynamic routing.   
![Static routing](https://media.geeksforgeeks.org/wp-content/uploads/20190517214641/Untitled-Diagram-103.png)

### ****Advantages of Static Routing****

* No CPU overhead on routers cheaper routers can be used.
* More secure only the administrator controls allowed routes.
* No bandwidth is consumed between routers.

### ****Disadvantage of Static Routing****

* Manually adding routes in large networks is time-consuming.
* It requires detailed knowledge of the network topology.
* New administrators must learn all routes to configure them correctly.

## ****2. Dynamic Routing****

Dynamic routing, also known as adaptive routing, automatically updates the routing table whenever there is a change in the network topology. It uses complex algorithms to calculate routes, but it is less secure compared to static routing. When a change occurs, routers exchange messages and recalculate the routes to ensure updated routing information is shared across the network.![Dynamic Routing](https://media.geeksforgeeks.org/wp-content/uploads/20190517214708/Untitled-Diagram-1110.png)

### ****Advantages of Dynamic Routing****

* Easy to configure.
* More effective at selecting the best route to a destination remote network and also for discovering remote networks.

### ****Disadvantage of Dynamic Routing****

* Consumes more[bandwidth](https://www.geeksforgeeks.org/computer-science-fundamentals/what-is-bandwidth-definition-working-importance-uses/) for communicating with other neighbors.
* Less secure than static routing.

## ****Difference between Static and Dynamic Routing****

| Static Routing | Dynamic Routing |
| --- | --- |
| In static routing routes are user-defined. | In dynamic routing, routes are updated according to the topology. |
| Static routing does not use complex routing algorithms. | Dynamic routing uses complex routing algorithms. |
| Static routing provides high or more security. | Dynamic routing provides less security. |
| Static routing is manual. | Dynamic routing is automated. |
| Static routing is implemented in small networks. | Dynamic routing is implemented in large networks. |
| In static routing, additional resources are not required. | In dynamic routing, additional resources are required. |
| In static routing, failure of the link disrupts the rerouting. | In dynamic routing, failure of the link does not interrupt the rerouting. |
| Less [Bandwidth](https://www.geeksforgeeks.org/computer-science-fundamentals/what-is-bandwidth-definition-working-importance-uses/) is required in Static Routing. | More Bandwidth is required in Dynamic Routing. |
| Static Routing is difficult to configure. | Dynamic Routing is easy to configure. |
| Another name for static routing is non-adaptive routing. | Another name for dynamic routing is adaptive routing. |
