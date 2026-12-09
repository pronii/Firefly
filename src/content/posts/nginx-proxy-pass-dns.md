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

一次系统更新之后，机器上所有 HTTPS 站点全挂了。查下来不是证书问题，也不是配置改坏了，是 nginx 根本没起来，日志里一行：某个反代的上游域名解析失败。

配置是这么写的，很常见：

```nginx
location / {
    proxy_pass https://example.com;
}
```

问题在于，`proxy_pass` 后面写死域名时，nginx 在启动（和 reload）阶段就会去解析这个域名，解析不到就直接报错退出。平时 DNS 正常，这一步无声无息；但那次更新触发了批量服务重启，连本地 DNS 解析服务一起停了又起，nginx 启动的瞬间正好撞上 DNS 空窗，解析失败，于是整个 nginx 拒绝启动——不只是那一个站点，是所有站点一起陪葬。

这不是偶然，是确定性竞态：只要重启时序凑巧，就会复现。

修法是把上游改成变量形式，让解析推迟到请求时再做：

![写死域名与变量形式的解析时机对比](./images/nginx-proxy-pass-dns.png)

*写死域名与变量形式的解析时机对比。*

```nginx
resolver 1.1.1.1 8.8.8.8 valid=300s;

location / {
    set $upstream https://example.com;
    proxy_pass $upstream;
}
```

两个要点。一是 `resolver` 指令只对变量形式的 `proxy_pass` 生效，写死域名时启动解析走的是系统解析器，加 resolver 也没用。二是变量形式下，域名解析失败只影响当次请求返回 502，不会拖垮整个 nginx。

顺带一个小教训：nginx 配置的备份文件不要留在 `sites-enabled/` 目录里。`include sites-enabled/*` 会把 `.bak` 文件也当配置解析，轻则重复 server 块警告，重则冲突。备份统一放到配置目录之外的地方。

反代自己机器上的服务用 IP 或 unix socket 没这个问题；只要反代的是外部域名，一律用变量形式。
