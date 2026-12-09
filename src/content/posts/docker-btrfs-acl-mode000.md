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

有个服务在 NAS 上怎么都起不来，日志里全是权限错误。进容器里看数据目录，权限是 `d---------`，也就是 mode 000。更离谱的是容器里用 root 都建不了文件，`mkdir` 直接报 Permission denied。

![btrfs 加 ACL 导致容器内目录 mode 000](./images/docker-btrfs-acl-mode000.png)

*宿主机看着正常，容器里却是 mode 000。*

第一反应是权限没设对，在宿主机上反复 `chmod`、`chown`，还试了改 ACL，目录在宿主机上看着一切正常，容器里照样是 000。折腾了很久才意识到，这不是普通的权限问题，改权限位根本没用。

根源在文件系统层。这台 NAS 的数据卷是 btrfs，并且带了 ACL。目录 bind 挂载进容器之后，容器内的用户（一个高位 UID）看到的权限就变成了 000。宿主机上同一目录用同样的 UID 看却不一定有问题，问题只在容器这个视角下出现。所以在宿主机上怎么改都对不上，容器里该 000 还是 000。

解决办法是绕开：把这个服务的 Docker 数据卷迁到另一块 ext4 的卷上。迁过去之后权限立刻正常，服务一次就起来了，什么参数都不用改。

迁移时注意两点。一是用 rsync 而不是 cp，文件多的时候 cp 中断了只能重来，rsync 可以断点续传：

```bash
rsync -a /旧卷/服务数据/ /新卷/服务数据/
# 拷完按文件数核对
find /旧卷/服务数据 -type f | wc -l
find /新卷/服务数据 -type f | wc -l
```

二是拷完核对文件数，确认一个不少再切换挂载、启动容器。旧数据先留着当备份，确认服务稳定了再删。

之后再给容器建数据卷，我都优先放在 ext4 的卷上。btrfs 本身没问题，但它和 NAS 的 ACL 叠在一起，再进容器，权限表现就很难预料。数据卷这种东西，稳定可预期比功能多更重要。
