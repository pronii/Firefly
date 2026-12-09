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

家里一台机器从外面连不上了，监控也报离线。我差点以为机器挂了。

结果本地一看，运行十几天，负载正常，服务都好好的。机器没事。

是地址变了。宽带 IPv6 前缀是动态的，运营商换一次前缀，机器就换一个地址。DDNS 脚本每几分钟跑一次，按理说能跟上，可域名解析到的还是旧地址。

问题在脚本取地址的方式：列出所有 global IPv6，拿第一个。前缀换了以后旧地址不会马上消失，会被标成 deprecated，跟新地址共存一阵。偏偏旧的排在前面，脚本就把旧的报上去了。记录一直在更新，更新的是个废地址，看着还挺勤快。

![DDNS 选中 deprecated 旧地址的过程与修法](./images/ipv6-ddns-deprecated.png)

*DDNS 选中 deprecated 旧地址的过程与修法。*

修起来就一行，取址的时候把 deprecated 的过滤掉：

```bash
ip -6 addr show scope global | grep inet6 | grep -v deprecated
```

还有个往外推送地址的脚本，同样的毛病，一起改了。

手动跑一次，记录更新到新地址，外面能连了，监控也不报了。监控之前报离线，其实是它在连旧地址，机器冤枉。
