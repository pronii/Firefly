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

下载容器的 WebUI 突然连不上了。

容器是 running，日志正常，服务在容器里也确实监听着端口。可宿主机上映射的那个端口没人听，连接直接被拒。

进容器看了一眼：

```bash
docker exec <容器名> ip addr
```

只有 lo。没有 eth0，没有 IP。容器还在，网络没了，端口映射自然也无从谈起，宿主机 iptables 里对应的 NAT 规则也不见了。

我先 restart，没用。stop 再 start，还是没用，daemon 还报了一句这容器没连到它该连的网络。

![容器丢网络端点的症状与修法](./images/docker-container-lost-network.png)

*容器丢网络端点的症状与修法。*

最后是用原来的 compose 强制重建：

```bash
cd /path/to/compose-dir
docker compose -p <项目名> up -d --force-recreate
```

项目名得跟当初建的时候一样，这个要留意。当初带了 `-p`，重建时不带或者写错，compose 就当你是新项目，非要新建一个，然后跟现有容器撞名报错。动手前先 inspect 一下确认原项目名。

配置都在挂载卷里，重建不丢东西。建完容器拿到 IP，端口恢复，WebUI 200。

这毛病后来又犯过一次，同样的招又治了一次。根因我没深究，反正记住：容器在跑但没网卡，别重启，直接 force-recreate。
