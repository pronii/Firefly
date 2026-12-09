---
title: 容器里目录是 mode 000，root 也写不了
published: 2026-12-04
description: NAS 上带 ACL 的 btrfs 卷 bind 挂进 Docker 容器后，目录权限变成 000，反复 chmod 没用，迁到 ext4 卷才解决。
category: 技术
image: ./images/docker-btrfs-acl-mode000.png
draft: false
comment: true
tags:
  - Docker
  - NAS
  - 排查
---

有个服务在 NAS 上死活起不来，日志全是权限错误。进容器看数据目录，`d---------`，mode 000。容器里 root 都建不了文件，mkdir 直接 Permission denied。

![btrfs 加 ACL 导致容器内目录 mode 000](./images/docker-btrfs-acl-mode000.png)

*宿主机看着正常，容器里却是 mode 000。*

我先在宿主机上反复 chmod、chown，还试了改 ACL。宿主机上看目录一切正常，容器里照样 000。折腾很久才反应过来，这不是改权限位能解决的事。

那块卷是 btrfs，还带 ACL。目录 bind 进容器以后，容器里那个高位 UID 看到的权限就成了 000。宿主机上看没问题，问题只在容器这个视角里。所以在宿主机上怎么改都对不上号。

最后绕开的：把数据卷迁到另一块 ext4 的卷上。迁过去权限立刻正常，服务一次起来，参数一个没改。

迁移用的 rsync，文件多，cp 断了只能重来：

```bash
rsync -a /旧卷/服务数据/ /新卷/服务数据/
find /旧卷/服务数据 -type f | wc -l
find /新卷/服务数据 -type f | wc -l
```

两边文件数对上了再切挂载。旧数据留了一阵当备份，确认没问题才删。

之后给容器建数据卷，我都放 ext4 那块。btrfs 本身没啥，就是跟这台 NAS 的 ACL 叠一块再进容器，权限表现猜不透。
