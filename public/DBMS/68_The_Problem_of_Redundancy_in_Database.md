# The Problem of Redundancy in Database

Redundancy means having multiple copies of the same data in the database. This problem arises when a database is not normalized. Suppose a table of student details attributes is: student ID, student name, college name, college rank, and course opted.

| Student\_ID | Name | Contact | College | Course | Rank |
| --- | --- | --- | --- | --- | --- |
| 100 | Himanshu | 7300934851 | GEU | B. Tech | 1 |
| 101 | Ankit | 7900734858 | GEU | B. Tech | 1 |
| 102 | Ayush | 7300936759 | GEU | B. Tech | 1 |
| 103 | Ravi | 7300901556 | GEU | B. Tech | 1 |

## Anomalies

It can be observed that values of attribute college name, college rank, and course are being repeated which can lead to problems. Major problems caused due to redundancy are called anomalies. The following types of anomalies are caused due to redundancy:

* Insertion anomaly
* Deletion anomaly
* Updation anomaly

### 1. Insertion Anomaly

In [Insertion anomaly](https://www.geeksforgeeks.org/dbms/anomalies-in-relational-model/), If a student detail has to be inserted whose course is not being decided yet then insertion will not be possible till the time course is decided for the student. 

| Student\_ID | Name | Contact | College | Course | Rank |
| --- | --- | --- | --- | --- | --- |
| 100 | Himanshu | 7300934851 | GEU |  | 1 |

> ****Note:**** This problem happens when the insertion of a data record is not possible without adding some additional unrelated data to the record. 

### 2. Deletion Anomaly

In [Deletion anomaly](https://www.geeksforgeeks.org/dbms/anomalies-in-relational-model/), If the details of students in this table are deleted then the details of the college will also get deleted which should not occur by common sense. This anomaly happens when the deletion of a data record results in losing some unrelated information that was stored as part of the record that was deleted from a table.  

> ****Note:**** It is not possible to delete some information without losing some other information in the table as well.

### 3. Updation Anomaly

In [Updation anomaly](https://www.geeksforgeeks.org/dbms/anomalies-in-relational-model/), Suppose the rank of the college changes then changes will have to be all over the database which will be time-consuming and computationally costly. All places should be updated, If updation does not occur at all places then the database will be in an inconsistent state. 

| Student\_ID | Name | Contact | College | Course | Rank |
| --- | --- | --- | --- | --- | --- |
| 100 | Himanshu | 7300934851 | GEU | B. Tech | 1 |
| 101 | Ankit | 7900734858 | GEU | B. Tech | 1 |
| 102 | Ayush | 7300936759 | GEU | B. Tech | 1 |
| 103 | Ravi | 7300901556 | GEU | B. Tech | 1 |

> ****Note:**** Redundancy in a database occurs when the same data is stored in multiple places. Redundancy can cause various problems such as data inconsistencies, higher storage requirements, and slower data retrieval.

## Problems Caused Due to Redundancy

* ****Data Inconsistency and Integrity Issues:**** Multiple copies of the same data can become inconsistent if all are not updated simultaneously, leading to inaccurate or unreliable information.
* ****Increased Storage Requirements:**** Redundant data consumes extra storage space, increasing storage costs and reducing system efficiency.
* ****Update Anomalies and Performance Problems:**** Any change to redundant data must be made in multiple places, slowing down operations and increasing the chance of update errors.
* ****Maintenance Complexity:**** Managing, updating, and synchronizing multiple data copies makes maintenance more time-consuming and error-prone.
* ****Security and Privacy Risks:**** More copies of the same data create more points of vulnerability, increasing the risk of unauthorized access or data breaches.
* ****Data Duplication and Wastage:**** Repeated storage of identical data leads to unnecessary duplication, wasting both space and administrative effort.
* ****Usability and Accessibility Issues:**** Users may face confusion in identifying the correct or latest version of data, reducing productivity and trust in the system.

> ****Note:**** To prevent redundancy in a database, [Normalization](https://www.geeksforgeeks.org/dbms/introduction-of-database-normalization/) is used, which is the process of organizing data in a database to eliminate redundancy and improve data integrity.
