---
title: "reactive与ref的区别"
---

## reactive与ref的区别

当然可以！以下是关于 **`Proxy` 为何不能代理原始类型** 以及 **`ref` 与 `reactive` 设计原因** 的核心要点总结表格：

| 项目 | 说明 |
|------|------|
| **JavaScript 数据类型** | 分为 **原始类型**（`string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`）和 **对象类型**（`Object`, `Array`, `Function` 等） |
| **`Proxy` 的限制** | `Proxy` **只能代理对象**，不能代理原始类型；传入原始值会抛出 `TypeError` |
| **根本原因** | 原始类型 **没有属性**，不可变，且按值传递；`Proxy` 的设计目标是拦截 **对象属性操作**（如 `get`/`set`），对原始值无意义 |
| **自动装箱（Auto-boxing）** | 访问原始值的方法（如 `"abc".length`）时会临时创建包装对象，但**无法被 `Proxy` 拦截或持久代理** |
| **Vue 的应对方案** | 引入 `ref`：将原始值包装为 `{ value: ... }` 对象，使其可被响应式系统追踪 |
| **`reactive` 的作用** | 使用 `Proxy` 代理**对象**，实现深层响应式，但**不能用于原始值** |
| **`ref` 的作用** | 支持**所有类型**（包括原始值），通过 `.value` 访问，在模板中自动解包 |
| **设计哲学** | 不是重复造轮子，而是在 **JavaScript 语言限制下**，为不同场景提供最优解：<br>• 原子值 → `ref`<br>• 对象状态 → `reactive` |