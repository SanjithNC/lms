# **System Invariants & State Models**

## **1\. Purpose**

This document defines the authoritative state models and non-negotiable invariants for the Library Management System (LMS). All system behavior MUST be derived from these states and permitted state transitions. Any behavior not representable by this model is forbidden.

This document is subordinate only to the Governance Specification.

---

## **2\. Core Principle**

All system behavior SHALL be governed by explicit states and valid state transitions.

Implicit states, inferred intent, or undocumented transitions are prohibited.

---

## **3\. Student State Model (Authoritative)**

### **3.1 Defined Student States**

| State | Description |
| ----- | ----- |
| **Active** | Student is enrolled and eligible for library services |
| **Waiting** | Student is queued in a FIFO waiting list |
| **Borrowing** | Student currently holds one or more issued books |
| **Graduated** | Student completed academic program; exit checks pending |
| **LeftInstitution** | Student exited institution without graduation |

No additional student states are permitted.

---

### **3.2 Valid Student State Transitions**

Active → Waiting  
Waiting → Borrowing  
Borrowing → Active  
Borrowing → Graduated  
Borrowing → LeftInstitution  
Active → Graduated  
Active → LeftInstitution

---

### **3.3 Forbidden Student Transitions**

The following transitions SHALL NEVER occur:

* Graduated → Borrowing  
* LeftInstitution → Borrowing  
* Graduated → Waiting  
* LeftInstitution → Waiting

---

### **3.4 Student Invariants**

* A student in **Borrowing** state MUST have at least one issued book  
* A student in **Waiting** state MUST exist in exactly one FIFO queue  
* A student in **Graduated** or **LeftInstitution** state MUST have:  
  * Zero issued books  
  * Zero outstanding fines

---

## **4\. Book State Model (Authoritative)**

### **4.1 Defined Book States**

| State | Description |
| ----- | ----- |
| **Available** | Book is free and eligible for reservation |
| **Reserved** | Book allocated to next FIFO student |
| **Issued** | Book is currently borrowed |
| **Overdue** | Issued book past due date |
| **Returned** | Book physically returned; processing pending |

No additional book states are permitted.

---

### **4.2 Valid Book State Transitions**

Available → Reserved  
Reserved → Issued  
Issued → Returned  
Returned → Available  
Issued → Overdue  
Overdue → Returned

---

### **4.3 Forbidden Book Transitions**

* Available → Issued (without reservation)  
* Overdue → Available (without return)  
* Reserved → Available (without FIFO resolution)

---

### **4.4 Book Invariants**

* A book in **Issued** or **Overdue** state MUST be linked to exactly one student  
* A book in **Reserved** state MUST be linked to the first student in FIFO queue  
* A book in **Available** state MUST NOT be linked to any student

---

## **5\. FIFO Enforcement Rule (Critical)**

FIFO ordering SHALL be evaluated ONLY during the transition:  
**Available → Reserved**

The following are explicitly forbidden:

* Reordering queues  
* Priority overrides  
* Manual selection by administrators  
* AI-based optimization

---

## **6\. Fine Accrual & Clearance Logic**

* Fine accrual begins ONLY when:  
  * Book state transitions to **Overdue**  
* Fine accrual stops ONLY when:  
  * Transition \= **Overdue → Returned**  
* Graduation or exit is BLOCKED if:  
  * Student state ∈ {Graduated, LeftInstitution}  
  * AND any linked book state ≠ Available

Administrators MAY waive fines but SHALL NOT bypass return requirements.

---

## **7\. Enforcement Location**

All state transitions and invariant checks SHALL be enforced exclusively by Business Logic.

UI and administrators may REQUEST transitions but may not execute them directly.

---

## **8\. AI Safety Lock**

* AI SHALL NOT:  
  * Invent states  
  * Merge states  
  * Skip transitions  
  * Optimize FIFO

Any such suggestion is invalid by definition.

---

## **9\. Compliance Statement**

Any implementation that violates this document is considered defective, regardless of functional correctness.

