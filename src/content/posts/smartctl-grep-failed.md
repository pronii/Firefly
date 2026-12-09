---
title: 判硬盘好坏，别裸 grep FAILED
published: 2026-12-05
description: smartctl 属性表的表头里就有 WHEN_FAILED 一列，监控脚本裸 grep FAILED 必然误报。
category: 技术
image: ./images/smartctl-grep-failed.png
draft: false
comment: true
tags:
  - 硬盘
  - 监控
  - 排查
---

给 NAS 写了个硬盘健康监控，逻辑想当然：跑 `smartctl -A` 看属性表，输出里 grep 到 `FAILED` 就告警。结果上线没多久就收到硬盘故障告警，登上去一看，盘好好的。

![smartctl 表头 WHEN_FAILED 导致的误报](./images/smartctl-grep-failed.png)

*表头里的列名也会被裸 grep 匹配上。*

问题出在属性表的表头。`smartctl -A` 输出的表格有一列叫 `WHEN_FAILED`，表示这个属性是在什么情况下判定失败的。只要输出里有表头，就必然包含 `FAILED` 这个词。裸 grep 不管它是列名还是结论，一律命中，于是每块盘、每次查，都"故障"。

这种误报比漏报还烦。告警响了要去查，查完发现是脚本的问题；次数多了，真正的告警也会被当成狼来了。

正确判法是只认健康结论行。`smartctl -H` 会给出一行总评：

```bash
smartctl -H /dev/sda
# SMART overall-health self-assessment test result: PASSED
```

要判断故障，就匹配完整的结论串：

```bash
if smartctl -H /dev/sda | grep -q "test result: FAILED"; then
  echo "硬盘健康检查未通过"
fi
```

属性表也不是不能看，重映射扇区数、待处理扇区数这些指标值得盯，但要按列取值比较数值，而不是 grep 关键词。比如把 `Reallocated_Sector_Ct` 那一行的原始值取出来，跟上次的记录比，有增长再告警。

写监控判断有个通用原则：先拿一份正常状态的输出喂给判断逻辑，确认它不会误报，再上线。很多误报不是逻辑写错了，而是没想过正常输出里也会出现那个关键词。
