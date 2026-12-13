---
title: "4. setImmediate 的支持"
---

### 4. **`setImmediate` 的支持**
- **浏览器**：**不支持**（仅旧版 IE 有，非标准）。
- **Node.js**：**支持**，回调在 **Check 阶段**执行，通常用于在 I/O 后立即调度任务。

---