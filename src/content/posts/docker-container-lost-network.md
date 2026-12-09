---
title: Docker 容器丢了网络端点，重启修不好
published: 2026-12-08
description: 容器在跑、服务在容器内监听，但宿主机端口不通。进容器一看，只有 lo 网卡。
category: 技术
image: ./images/docker-container-lost-network.png
draft: false
comment: true
tags:
  - Docker
  - 排查
---

家里一台下载容器的 WebUI 突然连不上了。容器状态是 running，日志也正常，服务在容器内确实监听着端口；但宿主机上对应的映射端口没有监听，外部连接直接被拒绝。

进容器里看网络：

```bash
docker exec <容器名> ip addr
```

只有 `lo` 一块网卡，没有 eth0，没有 IP。也就是说容器的网络端点丢了——容器还在，网络命名空间还在，但没接上任何网络，端口映射自然无从谈起。宿主机上查 iptables 也确认没有对应的 NAT 规则。

先试了常规手段：`docker restart`，没用；stop 之后再 start，还是没用，daemon 甚至直接报这个容器没有连到它该连的网络。重启只是把进程拉起来，不会重建网络端点。

正确修法是用原来的 compose 文件强制重建容器：

![容器丢网络端点的症状与修法](./images/docker-container-lost-network.png)

*容器丢网络端点的症状与修法。*

```bash
cd /path/to/compose-dir
docker compose -p <项目名> up -d --force-recreate
```

这里有个细节：项目名必须和当初创建时一致。如果当初是用 `-p` 指定了项目名，重建时不带或者带错，compose 会认为这是另一个项目，试图新建容器，然后和现有容器名冲突报错。先用 `docker inspect` 或看容器标签确认原项目名，再动手。

重建不用担心丢配置：数据和配置都是绑定挂载的卷，容器本身只是壳。重建后容器重新拿到 IP，宿主机端口恢复监听，WebUI 回 200，问题解决。

这个故障后来又复发过一次，同样的修法同样管用。根因没深究，大概是 daemon 或网络插件的偶发状态不一致。记住结论就行：容器在跑但没网卡，重启没用，force-recreate。
