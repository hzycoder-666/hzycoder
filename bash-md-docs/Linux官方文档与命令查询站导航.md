# Linux 官方文档与命令查询站导航

> 用途：作为学习 Linux、Bash、Docker、CI/CD 时的“可靠入口页”。优先查官方文档；需要快速理解命令时，再用命令查询站和速查站辅助。

---

## 目录

- [一、使用原则](#一使用原则)
- [二、Linux 与 Bash 官方文档](#二linux-与-bash-官方文档)
- [三、Unix 三剑客与文本处理](#三unix-三剑客与文本处理)
- [四、系统管理与服务](#四系统管理与服务)
- [五、Docker 与 CI/CD](#五docker-与-cicd)
- [六、语言与构建工具](#六语言与构建工具)
- [七、命令查询与速查站](#七命令查询与速查站)
- [八、推荐查询顺序](#八推荐查询顺序)

---

## 一、使用原则

学习和排查时，资料优先级建议这样排：

```text
官方文档
→ man 手册
→ 发行版 Wiki / 文档
→ 高质量速查站
→ 博客文章 / 问答平台
```

原因很简单：

- 官方文档最权威。
- man 手册最贴近当前命令行为。
- 发行版文档更贴近实际系统环境。
- 速查站适合快速回忆命令参数。
- 博客适合看经验，但要小心版本过期。

---

## 二、Linux 与 Bash 官方文档

| 资源 | 地址 | 用途 |
|---|---|---|
| GNU Bash Reference Manual | <https://www.gnu.org/software/bash/manual/bash.html> | Bash 语法、展开、变量、函数、条件、重定向等权威参考 |
| Bash 项目主页 | <https://www.gnu.org/software/bash/> | Bash 版本、源码、手册入口 |
| GNU Coreutils Manual | <https://www.gnu.org/software/coreutils/manual/> | `cat`、`ls`、`cp`、`mv`、`rm`、`sort`、`uniq`、`wc` 等基础命令 |
| Linux man-pages | <https://www.kernel.org/doc/man-pages/> | Linux 系统调用、库函数、基础手册项目 |
| man7.org Linux man-pages | <https://www.man7.org/linux/man-pages/> | 在线查看 Linux man 手册，非常适合查系统接口和命令 |
| The Linux Documentation Project | <https://tldp.org/> | 老牌 Linux 文档项目，适合补历史背景和经典教程 |

建议：

```text
Bash 语法不确定 → 查 GNU Bash Manual
基础命令参数不确定 → 查 GNU Coreutils Manual 或 man
系统底层概念不确定 → 查 man7.org / Linux man-pages
```

---

## 三、Unix 三剑客与文本处理

| 资源 | 地址 | 用途 |
|---|---|---|
| GNU grep Manual | <https://www.gnu.org/software/grep/manual/> | `grep`、正则搜索、退出码、递归搜索 |
| GNU sed Manual | <https://www.gnu.org/software/sed/manual/> | `sed` 替换、删除、打印、脚本化编辑 |
| GNU awk Manual | <https://www.gnu.org/software/gawk/manual/gawk.html> | `awk/gawk` 字段处理、模式动作、统计、脚本 |
| GNU Findutils Manual | <https://www.gnu.org/software/findutils/manual/> | `find`、`xargs`、文件查找和批处理 |

学习优先级：

```text
grep：先学，会找日志
sed：再学，会改配置
awk：最后学，会取列统计
find/xargs：遇到批量文件处理时补
```

---

## 四、系统管理与服务

| 资源 | 地址 | 用途 |
|---|---|---|
| systemd Manual Pages | <https://www.freedesktop.org/software/systemd/man/latest/> | `systemctl`、服务管理、unit 文件 |
| OpenSSH Manual Pages | <https://www.openssh.com/manual.html> | `ssh`、`sshd_config`、`scp`、`sftp`、密钥认证 |
| Fail2ban Documentation | <https://www.fail2ban.org/wiki/index.php/Main_Page> | fail2ban 配置、jail、filter、action |
| NGINX Documentation | <https://nginx.org/en/docs/> | nginx 配置、反向代理、日志、静态站部署 |
| ArchWiki | <https://wiki.archlinux.org/> | 极高质量 Linux Wiki，适合理解系统管理概念 |
| Debian Documentation | <https://www.debian.org/doc/> | Debian 系发行版文档 |
| Ubuntu Server Documentation | <https://documentation.ubuntu.com/server/> | Ubuntu Server 管理、服务、网络、安全 |

CI/CD 服务器运维常查：

```text
systemd：查服务怎么启动、重启、开机自启
OpenSSH：查 SSH 登录、安全加固、密钥配置
NGINX：查静态站、反向代理、HTTPS 配置
Fail2ban：查防暴力破解配置
```

---

## 五、Docker 与 CI/CD

| 资源 | 地址 | 用途 |
|---|---|---|
| Docker Docs | <https://docs.docker.com/> | Docker 总入口 |
| Docker CLI Reference | <https://docs.docker.com/reference/cli/docker/> | `docker` 命令官方参考 |
| Dockerfile Reference | <https://docs.docker.com/reference/dockerfile/> | Dockerfile 指令、构建规则 |
| Docker Compose Docs | <https://docs.docker.com/compose/> | Docker Compose 教程和概念 |
| Compose File Reference | <https://docs.docker.com/reference/compose-file/> | `compose.yaml` 字段参考 |
| Compose CLI Reference | <https://docs.docker.com/reference/cli/docker/compose/> | `docker compose` 命令参考 |
| GitHub Actions Docs | <https://docs.github.com/en/actions> | GitHub Actions 总入口 |
| GitHub Actions Workflow Syntax | <https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax> | workflow YAML 语法 |
| GitHub Actions Contexts | <https://docs.github.com/en/actions/reference/workflows-and-actions/contexts> | `${{ github.* }}`、`${{ secrets.* }}` 等上下文 |
| GitHub Actions Secrets | <https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions> | Secrets 配置和使用 |

你的部署目标最常查这几个：

```text
Dockerfile Reference
Compose File Reference
docker compose CLI Reference
GitHub Actions Workflow Syntax
GitHub Actions Secrets
```

---

## 六、语言与构建工具

你的项目分两类：前端 Node Web、后端 Go。

| 资源 | 地址 | 用途 |
|---|---|---|
| Node.js Docs | <https://nodejs.org/docs/latest/api/> | Node.js API、版本行为 |
| npm Docs | <https://docs.npmjs.com/> | `npm ci`、`npm run`、package 管理 |
| pnpm Docs | <https://pnpm.io/motivation> | pnpm 安装、lockfile、workspace |
| Vite Docs | <https://vite.dev/guide/> | 常见前端构建工具 |
| Go Documentation | <https://go.dev/doc/> | Go 官方文档总入口 |
| Go Command Documentation | <https://pkg.go.dev/cmd/go> | `go test`、`go build`、`go mod` |
| Go Packages | <https://pkg.go.dev/> | Go 标准库和第三方包查询 |

CI 常见命令对应：

```bash
npm ci
npm run build
go mod download
go test ./...
go build ./...
```

不确定参数时，优先查对应官方文档。

---

## 七、命令查询与速查站

这些不是官方文档，但非常适合快速查命令。

| 资源 | 地址 | 用途 |
|---|---|---|
| 鸟哥 man 查询 | <https://man.niaoge.com/> | 中文 man 查询站，适合快速查 Linux 命令说明 |
| man7.org | <https://www.man7.org/linux/man-pages/> | 高质量在线 man 手册 |
| Debian Manpages | <https://manpages.debian.org/> | Debian 在线 man 手册 |
| Ubuntu Manpages | <https://manpages.ubuntu.com/> | Ubuntu 在线 man 手册 |
| TLDR Pages | <https://tldr.sh/> | 命令常见例子速查，比 man 更适合初学快速上手 |
| explainshell | <https://explainshell.com/> | 拆解 Shell 命令参数，适合理解复杂命令 |
| cheat.sh | <https://cheat.sh/> | 命令行速查示例 |
| command-not-found.com | <https://command-not-found.com/> | 查询某命令属于哪个包、如何安装 |

建议使用方式：

```text
想知道命令完整参数 → man7 / Debian Manpages / Ubuntu Manpages
想快速看例子 → TLDR / cheat.sh
想拆解复杂命令 → explainshell
想查中文解释 → man.niaoge.com
想知道命令怎么安装 → command-not-found.com
```

---

## 八、推荐查询顺序

### 8.1 查 Bash 语法

```text
GNU Bash Manual
→ 本文档站 Bash 条目
→ TLDR / 博客辅助理解
```

### 8.2 查 Linux 命令

```text
man 命令
→ man7.org / Debian Manpages / Ubuntu Manpages
→ TLDR Pages
→ man.niaoge.com
```

### 8.3 查 Docker 部署

```text
Docker Docs
→ Dockerfile Reference
→ Compose File Reference
→ Compose CLI Reference
```

### 8.4 查 GitHub Actions

```text
GitHub Actions Docs
→ Workflow Syntax
→ Contexts
→ Secrets
→ 官方 actions 的 README
```

### 8.5 查报错

```text
先读报错原文
→ 查官方文档
→ 查 GitHub issue / Stack Overflow
→ 回到本地复现实验
```

---

## 一句话总结

这个页面可以当作你的“外部资料导航”：

```text
学概念 → 官方文档
查命令 → man / TLDR
拆复杂命令 → explainshell
查中文解释 → man.niaoge.com
做 CI/CD → Docker Docs + GitHub Actions Docs
```

不要随机搜索一堆文章。先从这些入口查，效率会高很多。
