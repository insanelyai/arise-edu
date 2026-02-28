# Data Marts (storage component of HDFS)

A Data Mart is a storage component of Hadoop Distributed File System (HDFS) designed to serve the needs of a specific department or business unit within an organization. Unlike a data warehouse, which stores all organizational data, a data mart focuses on a subset of data, making it smaller, faster and easier to manage.

> Data marts are maintained by a single authority, often for departments like finance, marketing or sales and are optimized for quick retrieval and analysis of relevant data.

## Types of Data Marts

Data marts can be classified into three types based on how data is sourced and structured:

### 1. Dependent Data Mart

![frame_3170](https://media.geeksforgeeks.org/wp-content/uploads/20251023184529784563/frame_3170.webp)

Dependent Data Mart

* Created by extracting data from a central data warehouse.
* Follows a top-down approach, where the data warehouse is built first from external sources using ETL (Extract, Transform, Load) processes.
* Commonly used by large organizations.

### 2. Independent Data Mart

![frame_3171](https://media.geeksforgeeks.org/wp-content/uploads/20251023184446536226/frame_3171.webp)

Independent Data Mart

* Created directly from external sources, without relying on a data warehouse.
* Follows a bottom-up approach, where the data mart is built first and a data warehouse may later be created from it.
* Suitable for small organizations and is cost-effective.

### 3. Hybrid Data Mart

![frame_3172](https://media.geeksforgeeks.org/wp-content/uploads/20251023184409085824/frame_3172.webp)

Hybrid Data Mart

* Combines both approaches: extracts data from operational sources or the data warehouse.
* Provides flexibility depending on business requirements.

## Need for Data Marts

* Focuses on the functioning of a particular department.
* Maintained by a single authority, ensuring accountability.
* Enables faster data retrieval due to smaller data volumes.
* Easier to design and maintain compared to a full data warehouse.
* Reduces response time for queries.
* Improves the smooth operation of departmental processes.

## Advantages of Data Marts

1. ****Quick Implementation:**** Faster to deploy than a full data warehouse.
2. ****Cost-Effective:**** Organizations can choose the type of data mart based on budget and business needs.
3. ****Fast Data Access:**** Optimized for specific departmental queries.
4. ****Business Trend Analysis:**** Frequently accessed queries enable trend detection.
5. ****Customizable:**** Can be tailored to the specific needs of a department.

## Disadvantages of Data Marts

1. ****Limited Data Scope:**** Stores only a subset of organizational data, not suitable for enterprise-wide analysis.
2. ****Management Overhead:**** Maintaining multiple data marts for different departments can become cumbersome.

## Features of Data Marts

* ****Subset of Data:**** Contains a focused subset of data from a larger warehouse or data lake.
* ****Optimized for Query Performance:**** Supports fast queries and efficient analysis.
* ****Customizable:**** Can be designed to meet departmental requirements.
* ****Self-Contained:**** Includes its own tables, indexes and data models for easy management.
* ****Security:**** Access can be restricted to specific users or groups.
* ****Scalability:**** Can scale horizontally or vertically to accommodate more data or users.
* ****Integration with BI Tools:**** Compatible with tools like Tableau, Power BI and QlikView for visualization and analysis.
* ****ETL Process:**** Populated via ETL, extracting data from a warehouse or external sources, transforming it as needed and loading it into the data mart.
