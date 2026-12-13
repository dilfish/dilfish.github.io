# dilfish.github.io

个人文档站：纯静态 HTML/CSS，无构建步骤、无第三方运行时依赖，GitHub Pages 直接发布根目录。

- 站点：https://dilfish.github.io/
- 面向设备：vivo X300 Pro（2800 × 1260，452 PPI，Chrome 实测 360 × 704 CSS px、DPR 3.5），单列移动排版
- 只有浅色模式

## 内容

| 路径 | 内容 |
|---|---|
| `gpu/` | 《GPU 编程基础》—— 从 CPU 思维迁移到 GPU，9 篇 |
| `cudabook/` | 《GPU 并行程序设计》—— Kirk / Hwu《Programming Massively Parallel Processors》站内副本（英文正文 + 全图 + 代码清单裁图），15 篇 |
| `math/` | 《inferserver 的数学基础》—— 推理服务用到的公式逐条推导，18 篇 |
| `nn/` | 《神经网络的数学基础》—— 从函数、矩阵和概率推到训练算法，19 篇 |
| `kvcache/` | 《KV Cache 系统：流程、数学与账本》—— prefill/decode 读写、容量、分页、量化、驱逐、调度与并行，19 篇 |
| `dsv4.1/` | 《DSv4.1 Flash 架构导读》—— 从两本书接到 DeepSeek-V4.1 Flash 的结构与 KV 账，13 篇 |
| `dsv3/` | 《DeepSeek-V3 → R1：架构、训练与 GRPO》—— 把三篇 PyImageSearch 教程合成一本书，补全套推导，15 篇 |
| `bllm/` | 《从零构建大语言模型》—— Build a Large Language Model 站内副本 + 六篇数学详解，16 篇 |
| `barm/` | 《推理模型：从零构建》—— Build a Reasoning Model 按章合并版 + 十五篇数学推导，32 篇 |
| `bllmmath/` | 《大语言模型的数学》—— 《Build a Large Language Model》的数学伴读，14 篇（含 KL 散度互动附录） |
| `barmmath/` | 《推理模型的数学》—— 《Build a Reasoning Model》的数学伴读，14 篇 |
| `rlhfmath/` | 《RLHF 的数学》—— 《The RLHF Book》公式逐条推导，6 篇 |
| `rlhf/` | 《The RLHF Book》—— Nathan Lambert 原书中文站内副本（英文正文 + 全图），21 篇 |
| `esl/` | 《统计学习基础（ESL）》—— Hastie / Tibshirani / Friedman 原书副本，22 篇 |
| `eslmath/` | 《ESL 的数学》—— 原书公式逐条推导，18 篇 |
| `isl/` | 《An Introduction to Statistical Learning》—— ISLP 原书副本（英文正文 + 全图），15 篇 |
| `islmath/` | 《ISLP 的数学》—— 原书公式逐条推导，14 篇 |
| `thellm/` | 《Large Language Models》—— 原书副本（英文正文 + 全图），23 篇 |
| `thellmmath/` | 《Large Language Models》公式推导手册，17 篇 |
| `fllm/` | 《大语言模型基础》—— Tong Xiao / Jingbo Zhu《Foundations of Large Language Models》站内副本（英文正文 + 全图 + 表），8 篇 |
| `fllmmath/` | 《大语言模型的数学（FLLM）》—— 原书 313 条编号公式逐条推导，编号与原书一致，18 篇 |
| `llms.txt` | 给 LLM 用的站点索引：每个系列一节，列出全部章节的标题与绝对链接 |
| `assets/` | 样式（`css/`）、脚本（`js/`）、本地 KaTeX（`katex/`）、插图（`img/`） |

各系列下的页面共用 `assets/js/nav.js`（面包屑、上一章 / 下一章、KaTeX 渲染，以及
顶部进度条、代码复制按钮、图片灯箱、目录抽屉），各自用 `series.js` 声明章节列表。

## 本地预览

```sh
python3 -m http.server 8000
# http://127.0.0.1:8000/
```

## 发布

推送到 `main` 即可，GitHub Pages 自动重建：

```sh
git add -A && git commit -m "docs: ..." && git push origin main
```

详细约束见 [AGENTS.md](AGENTS.md)。
