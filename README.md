# Experiments · 工程实验

把一个技术问题压缩到几行命令就能复现。每个实验都给出假设、可运行的对照组和结论的适用范围。

| 实验 | 想验证的问题 | 运行条件 |
| --- | --- | --- |
| [01 · 迟到的回调](./01-late-reply/) | 取消任务后重新开始，旧响应会不会被当成新结果？ | Node.js 18+，无第三方依赖 |

```sh
node 01-late-reply/check.mjs
node --test 01-late-reply/check.test.mjs
```

[工程笔记](https://github.com/Zhuo-Lie/engineering-notes) · [黄畅 / Zhuo-Lie](https://github.com/Zhuo-Lie)
