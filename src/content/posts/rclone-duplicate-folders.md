---
title: rclone 多机同时 copy，建出两个同名文件夹
published: 2026-12-03
description: 几台机器同时往云盘同一新路径传文件，目标目录不存在时会被各建一份，文件被拆到两个同名文件夹里。
category: 技术
image: ./images/rclone-duplicate-folders.png
draft: false
comment: true
tags:
  - rclone
  - 备份
  - 云盘
---

几台机器往云盘同一个新路径备份，我想省时间，就让它们并行跑 rclone copy。跑完去云盘一看，两个同名的 `backup` 文件夹，文件一边一半。

![多机并行 copy 时同名文件夹的竞态](./images/rclone-duplicate-folders.png)

*目标目录不存在时，多机并行 copy 会各建一份。*

想了想就明白了。目录还不存在的时候，每台机器都会先看一眼、再创建。几台几乎同时启动，都看到目录不存在，就各建了一个。云盘不像本地硬盘，同名文件夹能共存，靠内部 ID 分。之后每台往自己建的那个里传，路径看着一模一样，其实是两个目录。

后续排查更烦。按路径列目录，只能看见其中一个里面的文件，另一个里面的跟消失了一样。我一度以为备份丢了。同名子目录也一样，得逐个对。

下次并行之前，我先在一台机器上把目录建好：

```bash
rclone mkdir remote:backup
rclone copy /data/backup remote:backup
```

目录先存在，各台就都往同一个里面传了。

已经拆开的那次，是走云盘 API 按文件夹 ID 把文件挪到保留的那个里，再删空的那个。全程认 ID 不认名字，名字一样根本分不清。挪之前先把两个文件夹的内容和创建时间列清楚，省得把新的当旧的删了。
