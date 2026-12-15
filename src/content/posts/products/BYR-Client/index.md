---
title: BYR-Client
published: 2026-12-15
description: "BYR-Clinet: a cross-platform BYR BBS client."
image: "cover.png"
tags: [Go, App]
category: Products
draft: false
---
针对byr论坛进行二次开发的app：BYR-Client，加入ai聊天以及问答功能。

详情可见[github仓库](https://github.com/VeinsureLee/BYR-Client)或[官网](https://veinsure.cn/BYR-Client/)。

## 论坛里的 AI 问答

把大模型与论坛上下文自然衔接在一起：读到哪一层就能直接追问，也可以让 AI 去浏览十大、查看版面热度、检索你收藏或读过的帖子。


## 平台与测试状态

项目当前集中精力打磨 **Android 客户端** 的日常交互与移动端体验；**Windows 桌面端**作为辅助端跟进维护；其他平台暂未经过实机端测，使用前请留意：

| 平台              | 实现方式                                                                   | 当前投入与定位                                          | 实际测试状态                                                               |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Android** | Kotlin + Jetpack Compose + gomobile AAR                                    | **当前主要维护端** ，优先迭代移动端手势与阅读细节 | 提供 ARM64 APK；已完成模拟器与真机日常使用验证                             |
| **Windows** | MyGo v0.9.1（[Awesome MyGo 收录](https://awesomemygo.dev/apps/byr-client)） | **桌面辅助维护** ，支持宽屏阅读与流式 AI 问答     | 已通过本地单测与原生窗口验证，发布 x64 安装包                              |
| **macOS**   | MyGo v0.9.1                                                                | 仅提供跨平台构建产物                                    | CI 自动打包 Universal 压缩包，**尚未跑过实机端测**                   |
| **Linux**   | MyGo v0.9.1                                                                | 仅提供跨平台构建产物                                    | CI 自动打包 x64 便携包，**尚未跑过实机端测**                         |
| **iOS**     | —                                                                         | **暂未开发**                                      | 无客户端产物， **未进行端测** （纯 Go 核心已解耦，预留后续扩展基础） |

支持的 Android 和桌面客户端会在启动时检查 GitHub Releases。发现适用于当前设备的新版时会询问是否下载，确认后由浏览器打开对应的更新包。也可以在应用的「设置 → 关于」手动检查客户端更新。Android 覆盖安装要求新旧 APK 使用兼容的签名证书。
