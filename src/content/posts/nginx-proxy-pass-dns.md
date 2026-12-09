---
title: nginx 反代外部域名，启动时解析失败就全站起不来
published: 2026-12-07
description: proxy_pass 写死域名时，nginx 启动要先解析它；解析撞上 DNS 空窗，整个 nginx 拒绝启动。
category: 技术
image: ./images/nginx-proxy-pass-dns.png
draft: false
comment: true
tags:
  - nginx
  - 反向代理
  - 排查
---

那天系统更新完，机器上所有 HTTPS 站点全打不开了。我先怀疑证书，又怀疑配置被改坏了，查了半天发现 nginx 压根没起来。

日志里就一行，某个反代的上游域名解析失败。

配置一直是这么写的：

```nginx
location / {
    proxy_pass https://example.com;
}
```

平时一点毛病没有。问题是这种写法，nginx 启动的时候就要先把域名解析出来，解析不到直接退出。那次更新触发了一批服务重启，本地 DNS 也在里面，nginx 起来的时候正好赶上 DNS 还没好。于是全站陪葬，不光是反代的那个站。

![写死域名与变量形式的解析时机对比](./images/nginx-proxy-pass-dns.png)

*写死域名与变量形式的解析时机对比。*

改成变量写法就没这事了，解析挪到有请求进来的时候才做：

```nginx
resolver 1.1.1.1 8.8.8.8 valid=300s;

location / {
    set $upstream https://example.com;
    proxy_pass $upstream;
}
```

有个细节我之前不知道：`resolver` 只对变量写法管用。写死域名的时候启动解析走系统那套，加 resolver 也白加。

改完之后就算哪天域名解析抽风，也就是那一次请求 502，nginx 本身好好的。

顺带记一个：配置备份别往 `sites-enabled/` 里塞。`include sites-enabled/*` 不挑食，`.bak` 也当配置读，我吃过重复 server 块警告的亏。现在备份都扔到别的目录。
