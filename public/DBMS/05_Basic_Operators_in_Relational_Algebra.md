# Basic Operators in Relational Algebra

The Relational Model is a way of structuring data using relations, which are a collection of tuples that have the same attributes. Relational Algebra is a procedural query language that takes relations as input and returns relations as output. Here, we'll explore the basic operators of Relational Algebra using below tables.

****Table 1: STUDENT\_SPORTS****

| ****ROLL\_NO**** | ****SPORTS**** |
| 1 | Badminton |
| 2 | Cricket |
| 2 | Badminton |
| 4 | Badminton |

 ****Table 2: EMPLOYEE****

| ****EMP\_NO**** | ****NAME**** | ****ADDRESS**** | ****PHONE**** | ****AGE**** |
| 1 | RAM | DELHI | 9455123451 | 18 |
| 5 | NARESH | HISAR | 9782918192 | 22 |
| 6 | SWETA | RANCHI | 9852617621 | 21 |
| 4 | SURESH | DELHI | 9156768971 | 18 |

****Table 3: STUDENT**** 

| ****ROLL\_NO**** | ****NAME**** | ****ADDRESS**** | ****PHONE**** | ****AGE**** |
| 1 | RAM | DELHI | 9455123451 | 18 |
| 2 | RAMESH | GURGAON | 9652431543 | 18 |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 |
| 4 | SURESH | DELHI | 9156768971 | 18 |

## 1. Selection operator (σ)

Selection operator is used to selecting tuples from a relation based on some condition. 

****Syntax:****

> σ****(Condition)********(****Relation Name)

Extract students whose age is greater than 18 from STUDENT relation given in Table 3  

> σ (AGE>18****)********(****STUDENT****)****

****Note:**** [SELECT operation](https://www.geeksforgeeks.org/dbms/select-operation-in-relational-algebra/) does not show any result, the projection operator must be called before the selection operator to generate or project the result. So, the correct syntax to generate the result is****:****

> ∏(σ(AGE>18) (STUDENT))

****Result:**** 

| ****ROLL\_NO**** | ****NAME**** | ****ADDRESS**** | ****PHONE**** | ****AGE**** |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 |

## 2. Projection Operator (∏)

Projection operator is used to project particular columns from a relation. 

****Syntax:****

> ****∏********(Column 1,Column 2….Column n)********(****Relation Name****)****

Extract ROLL\_NO and NAME from STUDENT relation given in Table 3  

> ∏(ROLL\_NO,NAME)(STUDENT)

****Result:****  

| ****ROLL\_NO**** | ****NAME**** |
| --- | --- |
| 1 | RAM |
| 2 | RAMESH |
| 3 | SUJIT |
| 4 | SURESH |

****Note:**** If the resultant relation after projection has duplicate rows, it will be removed. For Example  ****∏****(ADDRESS)(STUDENT) will remove one duplicate row with the value DELHI and return three rows.

## 3. Cross Product(X)

Cross product is used to join two relations. For every row of Relation1, each row of Relation2 is concatenated. If Relation1 has m tuples and and Relation2 has n tuples, cross product of Relation1 and Relation2 will have m x n tuples. 

****Syntax:****

> ****Relation1 X Relation2****

To apply Cross Product on STUDENT relation given in Table 1 and STUDENT\_SPORTS relation given in Table 2,  

> STUDENT X STUDENT\_SPORTS

****Result:****

| ****ROLL\_NO**** | ****NAME**** | ****ADDRESS**** | ****PHONE**** | ****AGE**** | ****ROLL\_NO**** | ****SPORTS**** |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | RAM | DELHI | 9455123451 | 18 | 1 | Badminton |
| 1 | RAM | DELHI | 9455123451 | 18 | 2 | Cricket |
| 1 | RAM | DELHI | 9455123451 | 18 | 2 | Badminton |
| 1 | RAM | DELHI | 9455123451 | 18 | 4 | Badminton |
| 2 | RAMESH | GURGAON | 9652431543 | 18 | 1 | Badminton |
| 2 | RAMESH | GURGAON | 9652431543 | 18 | 2 | Cricket |
| 2 | RAMESH | GURGAON | 9652431543 | 18 | 2 | Badminton |
| 2 | RAMESH | GURGAON | 9652431543 | 18 | 4 | Badminton |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 | 1 | Badminton |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 | 2 | Cricket |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 | 2 | Badminton |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 | 4 | Badminton |
| 4 | SURESH | DELHI | 9156768971 | 18 | 1 | Badminton |
| 4 | SURESH | DELHI | 9156768971 | 18 | 2 | Cricket |
| 4 | SURESH | DELHI | 9156768971 | 18 | 2 | Badminton |
| 4 | SURESH | DELHI | 9156768971 | 18 | 4 | Badminton |

## 4. Union (U)

Union on two relations R1 and R2 can only be computed if R1 and R2 are ****union compatible**** (These two relations should have the same number of attributes and corresponding attributes in two relations have the same domain). Union operator when applied on two relations R1 and R2 will give a relation with tuples that are either in R1 or in R2. The tuples which are in both R1 and R2 will appear only once in the result relation. 

****Syntax:****

> Relation1 U Relation2

Find the person who is either student or employees, we can use Union operators like: 

> STUDENT U EMPLOYEE

****RESULT:****  

| ****ROLL\_NO**** | ****NAME**** | ****ADDRESS**** | ****PHONE**** | ****AGE**** |
| 1 | RAM | DELHI | 9455123451 | 18 |
| 2 | RAMESH | GURGAON | 9652431543 | 18 |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 |
| 4 | SURESH | DELHI | 9156768971 | 18 |
| 5 | NARESH | HISAR | 9782918192 | 22 |
| 6 | SWETA | RANCHI | 9852617621 | 21 |

## 5. Minus (-) or Set Difference

Minus on two relations R1 and R2 can only be computed if R1 and R2 are ****union compatible****. Minus operator when applied on two relations as R1-R2 will give a relation with tuples that are in R1 but not in R2. Syntax: 

>  Relation1 - Relation2

Find the person who is a student but not an employee, we can use minus operator like:  

> STUDENT - EMPLOYEE

****Result:****

| ****ROLL\_NO**** | ****NAME**** | ****ADDRESS**** | ****PHONE**** | ****AGE**** |
| 2 | RAMESH | GURGAON | 9652431543 | 18 |
| 3 | SUJIT | ROHTAK | 9156253131 | 20 |

## 6. Rename(ρ)

[Rename operator](https://www.geeksforgeeks.org/dbms/rename-operation-in-relational-algebra/) is used to rename a relation or its attributes for clarity or further operations.

****Syntax:****

> ρ(new\_relation\_name, original\_relation)

To rename STUDENT relation to STUDENT1, we can use rename operator like:  

> ρ(STUDENT1, STUDENT)

If you want to create a relation STUDENT\_NAMES with ROLL\_NO and NAME from STUDENT, it can be done using rename operator as:  

> ρ(STUDENT\_NAMES, ∏(ROLL\_NO, NAME)(STUDENT))

### Extended Relational Algebra Operators

* Intersection (∩)
* Division (÷)
* Join Operations (⋈)
* [Natural Join](https://www.geeksforgeeks.org/sql/sql-natural-join/)
* Theta Join
* Equi Join

These operators provide more functionality for complex queries in relational databases.
