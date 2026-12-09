---
title: IPv6 前缀变了，DDNS 还在报旧地址
published: 2026-12-09
description: 机器明明活着，域名却解析到一个连不上的地址。问题出在选址脚本挑中了 deprecated 的旧 IPv6。
category: 技术
image: ./images/ipv6-ddns-deprecated.png
draft: false
comment: true
tags:
  - IPv6
  - DDNS
  - 排查
---

家里一台机器突然从外面连不上了。第一反应是机器挂了，结果本地一看：运行天数十几天，负载正常，服务本地访问全好。机器没事，是地址变了。

宽带是动态 IPv6 前缀，运营商隔段时间换一次前缀，机器就会拿到新地址。DDNS 脚本每几分钟跑一次，理论上应该自动跟上。但这次域名解析到的还是旧地址，连接自然超时。

问题出在选址逻辑。脚本原来是这么取地址的：列出所有 global IPv6，取第一个。前缀变更后，旧地址不会立刻消失，而是被标记为 deprecated，在一段时间内和新地址共存。`ip -6 addr` 的输出里，旧地址排在前面，脚本就把 deprecated 的旧地址报了上去。DDNS 记录一直在更新，更新的却是个已经失效的地址，看起来一切正常。

修法是选址时跳过 deprecated 地址：

![DDNS 选中 deprecated 旧地址的过程与修法](./images/ipv6-ddns-deprecated.png)

*DDNS 选中 deprecated 旧地址的过程与修法。*

```bash
ip -6 addr show scope global | grep inet6 | grep -v deprecated
```

在原来的取址管道里加一步过滤，只从非 deprecated 的地址里选。推送地址给其他服务的脚本有同样的毛病，一并改了。

改完之后手动跑一次，域名记录更新到新地址，外部连接恢复。监控那边也跟着恢复正常——之前监控报警"机器离线"，其实只是监控在连旧地址。

这类故障的迷惑性在于：机器活着、脚本在跑、记录在更新，每个环节单独看都没问题，错的是数据本身。排查顺序值得记一下：先确认机器本体状态，再确认它现在的真实地址，最后看域名解析到的是不是这个地址。三步对完，问题自然定位。
