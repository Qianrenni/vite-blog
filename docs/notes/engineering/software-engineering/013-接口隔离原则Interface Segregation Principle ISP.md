---
title: "接口隔离原则Interface Segregation Principle ISP"
---

## **接口隔离原则（Interface Segregation Principle, ISP）**

**定义**：接口隔离原则建议不应强迫客户端依赖于它们不使用的接口。换句话说，应将臃肿的接口拆分为更小和更具体的接口，以确保实现类只需关注自己所需的方法，从而使系统更加清晰和高效。这样做可以避免“胖接口”带来的问题。

**例子**：如果我们有一个庞大的`Worker`接口，包含了全职员工和兼职员工的所有方法。这会导致某些实现类不得不实现一些根本用不到的方法。ISP建议我们将`Worker`接口拆分为`FullTimeWorker`和`PartTimeWorker`等更小的接口，以满足不同需求。