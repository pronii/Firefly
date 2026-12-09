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

我给 NAS 写了个硬盘监控，写法很想当然：跑 `smartctl -A`，输出里 grep 到 `FAILED` 就告警。

上线没多久告警就来了，登上去一看，盘好好的。

![smartctl 表头 WHEN_FAILED 导致的误报](./images/smartctl-grep-failed.png)

*表头里的列名也会被裸 grep 匹配上。*

问题在表头。属性表有一列就叫 `WHEN_FAILED`，只要有表头，输出里必然有 FAILED。裸 grep 分不清列名和结论，回回命中。等于每块盘每次查都“故障”。

改成只认结论行。`smartctl -H` 会给一行总评：

```bash
smartctl -H /dev/sda
# SMART overall-health self-assessment test result: PASSED
```

判断就匹配完整的：

```bash
if smartctl -H /dev/sda | grep -q "test result: FAILED"; then
  echo "硬盘健康检查未通过"
fi
```

属性表我也还在看，重映射扇区、待处理扇区这些，取数值跟上次比，涨了再报。不 grep 关键词了。

那次误报之后我学乖了：监控写完，先拿一份正常输出喂给它，确认不报，再上线。
