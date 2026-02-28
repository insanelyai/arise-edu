# Dependency Preserving Decomposition - DBMS

A decomposition of a relation R into sub-relations R1, R2, ..., Rn is said to be dependency preserving if the union of the functional dependencies that hold in the decomposed relations is equivalent to the closure of the original set of functional dependencies on R. Formally, if:

* F = set of functional dependencies on R and
* F1, F2, ..., Fn = functional dependencies that hold in R1, R2, ..., Rn respectively,

> ****Note:**** Then the decomposition is dependency preserving if: (F1 ∪ F2 ∪ ... ∪ Fn)+ = F+

## Why is Dependency Preservation Important

Dependency-preserving decomposition enhances database efficiency by:

* ****Eliminating Redundancy:**** It helps reduce unnecessary repetition of data, leading to smaller storage requirements.
* ****Maintaining Integrity:**** By preserving functional dependencies, the database ensures consistent data with fewer chances of anomalies like update, insert or delete anomalies.
* ****Improving Query Performance:**** With a well-decomposed schema, it’s easier to optimize queries as the smaller tables are often faster to process.
* ****Simplifying Updates:**** Since data is more normalized, updates become simpler and more efficient, reducing the risk of inconsistencies.

> ****Note:**** The 1NF, 2NF and 3NF are valid for dependency-preserving decomposition.

****Example:****

> ****Original R****: | StudentID | CourseID | Instructor |  
> ****Functional Dependencies F:****
>
> * CourseID -> Instructor
> * StudentID, CourseID -> Instructor

Now, there are three possible cases:

### Case 1: f1 ∪ f2 = F

* This means the FDs from R1​ and R2​ together exactly match the original FDs F.
* ****After decomposition:****

> R1 (StudentID, CourseID): f1 = {StudentID, CourseID -> Instructor}  
> R2 (CourseID, Instructor): f2 = {CourseID -> Instructor}

* Here, f1 ∪ f2 = F. The decomposition is dependency-preserving because we haven’t lost any FDs.

### Case 2: f1 ∪ f2 ⊂ F

* This means some FDs from the original set F are missing in f1∪f2.
* ****After decomposition:****

> R1 (StudentID, CourseID): f1 = {StudentID, CourseID -> Instructor}  
> R2 (CourseID, Instructor): f2 = { }

* Here, f1 ∪ f2 ⊂ F. The FD CourseID -> InstructorCourseID is missing. The decomposition is not dependency-preserving, as we’ve lost some FDs.

### Case 3: f1 ∪ f2 ⊃ F

* This means the FDs from R1 and R2​ contain extra dependencies that were not part of F.
* ****After decomposition:****

> R1 (StudentID, CourseID): f1 = {CourseID -> Instructor}  
> R2 (CourseID, Instructor): f2 = {Instructor -> CourseID}

* Here, f1 ∪ f2 ⊃ F, as the FD Instructor -> CourseID was added unnecessarily. The decomposition has extra dependencies, which could lead to confusion but doesn’t directly violate dependency preservation.

## Step-by-Step Approach to Dependency Preserving Decomposition

### Step 1: Identify the Functional Dependencies (FDs)

Start with the given relation R and the complete set of functional dependencies (F).

> ****Example:**** R(A, B, C, D, E), F = { A -> B, B -> C, C -> D }

### Step 2: Choose the Desired Normal Form

Decide whether you want the resulting relations to be in Boyce-Codd Normal Form (BCNF) or Third Normal Form (3NF).

* ****BCNF Decomposition:**** Removes all anomalies but may not always preserve dependencies.
* ****3NF Decomposition:**** Always ensures dependency preservation (and is lossless).

### Step 3: Apply the Chosen Decomposition Algorithm

Decompose the relation step by step according to the algorithm you choose:

****(a) BCNF Decomposition Algorithm****

* Identify a functional dependency that violates BCNF, i.e., a dependency X -> Y where X is not a super key.
* Decompose R into: R1 = (X ∪ Y) & R2 = (R – (Y – X))
* Repeat the process for each decomposed relation until all are in BCNF.

****Note:**** BCNF decomposition may not always preserve dependencies because some FDs might get split across multiple relations.

****(b) 3NF Decomposition Algorithm (Dependency Preserving)****

This algorithm always ensures both lossless join and dependency preservation. Steps:

1. Find a minimal cover of the functional dependency set F.
2. For each FD (X -> Y) in the minimal cover, create a new relation Ri = (X ∪ Y).
3. If none of the created relations contains a candidate key of R, add one relation containing all attributes of a candidate key.
4. Remove any redundant relations (if one relation is a subset of another).

> ****Note:**** The resulting decomposition will always be lossless and dependency preserving and all relations will be in 3NF.

### Step 4: Verify Dependency Preservation

After decomposition, verify that the union of dependencies in all sub-relations is equivalent to the original set F.

> ****Check if:**** (F1 ∪ F2 ∪ ... ∪ Fn)+ = F+ If yes, the decomposition is dependency preserving.

## Key Concepts of Dependency Preserving Decomposition in DBMS

The key concepts of dependency-preserving decomposition include:

* ****Functional Dependency Preservation:**** This means that after decomposition, the functional dependencies in the original schema must still hold true in the decomposed schema.
* ****Lossless Join Property:**** The decomposition must allow for the original relation to be reconstructed from the decomposed relations without any data loss, ensuring no information is discarded.
* ****Normalization:**** The decomposition often aims to normalize the schema to higher normal forms (like 3NF or BCNF), which further eliminates redundancy and dependency anomalies.
* ****Minimal Redundancy:**** By ensuring the decomposition preserves [functional dependencies](https://www.geeksforgeeks.org/dbms/what-is-functional-dependency-in-dbms/), it minimizes data redundancy and helps in avoiding data anomalies.

****Example:**** Let a relation R (A, B, C, D ) and functional dependency {AB -> C, C -> D, D -> A}. Relation R is decomposed into R1( A, B, C) and R2(C, D). Check whether decomposition is dependency preserving or not. 

****Solution:****

> R1(A, B, C) and R2(C, D)  
>   
> Let us find closure of F1 and F2  
> To find closure of F1, consider all combination of ABC. i.e., find closure of A, B, C, AB, BC and AC  
> Note ABC is not considered as it is always ABC  
>   
> (A) += { A } // Trivial  
> (B)+ = { B } // Trivial  
> (C)+ = {C, A, D} //but D can't be in closure as D is not present R1.  
>  = {C, A}  
> C--> A // Removing C from right side as it is trivial attribute  
>   
> (AB)+ = {A, B, C, D}  
>  = {A, B, C}  
> AB --> C // Removing AB from right side as these are trivial attributes  
>   
> (BC)+ = {B, C, D, A}  
>  = {A, B, C}  
> BC --> A // Removing BC from right side as these are trivial attributes  
>   
> (AC)+ = {A, C, D}  
> NULL SET  
>   
> F1 {C--> A, AB --> C, BC --> A}.  
> Similarly F2 { C--> D }  
>   
> In the original Relation Dependency { AB --> C , C --> D , D --> A}.  
> AB --> C is present in F1.  
> C --> D is present in F2.  
> D --> A is not preserved.  
>   
> F1 U F2 is a subset of F. So given decomposition is not dependency preserving.
