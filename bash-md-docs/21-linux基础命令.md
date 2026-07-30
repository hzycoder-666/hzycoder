# Linux 通识与脚本编程

> 来源：`linux基础命令.txt` · 整理序号：21

## 目录

- 一、Linux 基础命令
  - 1.1 文件与目录操作
  - 1.2 文件查看
  - 1.3 进程管理
  - 1.4 磁盘与存储
  - 1.5 文本处理与压缩
  - 1.6 命令查找
- 二、脚本编程
  - 2.1 Shell 基础
    - 什么是 Shell？
    - 命令列表 vs 进程列表
    - 后台模式
    - 内建命令 vs 外部命令
  - 2.2 环境变量
    - 全局环境变量
    - 局部环境变量
    - 设置 PATH
    - 启动文件加载顺序

---

---

## 一、Linux 基础命令

### 1.1 文件与目录操作

| 命令 | 用途 | 备注 |
|------|------|------|
| `cd` | 切换目录 | |
| `ls` | 列出文件/目录 | |
| `ln` | 创建链接 | 硬链接 / 软链接 |
| `touch` | 创建空文件 | 也可更新文件时间戳 |
| `mv` | 移动 / 重命名 | |
| `cp` | 复制文件 | |
| `rm` | 删除文件/目录 | `-r` 递归删除 |
| `mkdir` | 创建目录 | `-p` 递归创建 |
| `rmdir` | 删除目录 | 仅限**空**目录，更安全 |

### 1.2 文件查看

| 命令 | 用途 | 备注 |
|------|------|------|
| `file` | 查看文件类型信息 | |
| `cat` | 输出完整文件内容 | 适合短文件 |
| `less` | 分页浏览文件 | 支持上下翻页，`q` 退出 |
| `head` | 查看文件头部 | 默认前 10 行 |
| `tail` | 查看文件尾部 | `-f` 实时跟踪（看日志） |

### 1.3 进程管理

| 命令 | 用途 | 备注 |
|------|------|------|
| `ps` | 查看某时刻的进程快照 | `-ef` 显示所有进程的完整信息 |
| `top` | 实时动态查看进程 | 类似任务管理器 |
| `kill` | 按 PID 终止进程 | 需 root 或进程属主 |
| `pkill` | 按程序名终止进程 | 支持通配符，⚠️ 注意误杀系统进程 |

### 1.4 磁盘与存储

| 命令 | 用途 | 备注 |
|------|------|------|
| `mount` | 挂载 / 查看存储设备 | |
| `umount` | 卸载存储设备 | |
| `df` | 查看已挂载磁盘使用情况 | `-h` 人类可读格式；反映的是系统当前认为的值，只有安全释放的空间才计入闲置 |
| `du` | 查看特定目录的磁盘占用 | |
| `lsof` | 列出被进程打开的文件 | |

### 1.5 文本处理与压缩

| 命令 | 用途 | 备注 |
|------|------|------|
| `sort` | 对文本逐行排序 | |
| `grep` | 逐行搜索匹配模式的文本 | 支持正则 |
| `gzip` | 压缩单个文件 | |
| `tar` | 归档 / 解归档 | 见下方参数说明 |

**`tar` 常用参数组合：**

```bash
tar -czvf archive.tar.gz /path/to/files   # 创建归档 + gzip 压缩 + 显示过程
tar -xzvf archive.tar.gz                  # 解压归档
```

> `-c` 创建 / `-x` 解压 / `-z` gzip / `-v` 显示过程 / `-f` 指定文件名

### 1.6 命令查找

| 命令 | 用途 | 搜索范围 |
|------|------|----------|
| `which` | 查找命令的实际执行文件路径 | 仅 `$PATH` 中的路径 |
| `whereis` | 查找程序相关文件（二进制、源码、手册） | 系统预设目录，范围更大 |
| `type` | 判断命令的类型（内建 / 别名 / 外部） | — |

---

## 二、脚本编程

### 2.1 Shell 基础

#### 什么是 Shell？

- 启动 Shell 时加载的，是该用户配置的**默认 Shell**（定义在 `/etc/passwd`）
- `/etc/shells` 列出系统中所有已安装的 Shell
- `bash` 命令可在当前 Shell 中启动一个**子 Shell**
- `exit` 退出当前 Shell / 子 Shell

#### 命令列表 vs 进程列表

```bash
# 命令列表：在当前 Shell 中顺序执行，不产生子 Shell
pwd; ls test*; cd /etc; pwd; cd; pwd; ls my*

# 进程列表：启动子 Shell 执行，不影响当前 Shell 的环境
(pwd; ls test*; cd /etc; pwd; cd; pwd; ls my*)
```

#### 后台模式

```bash
# 命令末尾加 &，放入后台执行
sleep 300 &

# 查看当前用户的后台任务
jobs
```

> 💡 **后台模式 + 进程列表**：将耗时任务放入后台，不阻塞当前终端。
>
> ```bash
> (tar -czvf backup.tar.gz /data; echo "done") &
> ```

#### 内建命令 vs 外部命令

通过 `type` 命令区分：

| 类型 | 特点 | 示例 |
|------|------|------|
| 内建命令 | 由 Shell 自身实现，无需启动子进程，开销低 | `cd`、`echo`、`export`、`history`、`alias` |
| 外部命令 | 独立可执行文件，需 fork 子进程，有额外开销 | `ls`、`grep`、`tar` |

常用内建命令：

- `history`：查看历史命令
- `alias`：为命令创建别名

---

### 2.2 环境变量

#### 全局环境变量

```bash
env                  # 查看所有全局环境变量（通常全大写）
export MY_VAR=hello  # 创建/导出全局变量
unset MY_VAR         # 删除变量
```

- 对当前 Shell 及**所有子 Shell** 可见
- 修改后对**父 Shell 不生效**，需要 `source` 重新加载：

```bash
# 修改了 ~/.bash_profile 后，使其立即生效
source ~/.bash_profile
```

#### 局部环境变量

```bash
set                  # 显示当前进程的所有变量（全局 + 局部 + 自定义）
MY_LOCAL=world       # 仅当前 Shell 可见，子 Shell 不可见
```

`set` 命令的三重功能：查看 Shell 变量 / 设置 Shell 选项 / 修改 Shell 行为。

#### 设置 PATH

```bash
export PATH=$PATH:/opt/myapp/bin   # 追加路径，子 Shell 也生效
PATH=$PATH:/opt/myapp/bin          # 不加 export，仅当前 Shell 生效
```

> ⚠️ 环境变量修改仅持续到退出登录或重启。

#### 启动文件加载顺序

| 文件 | 作用域 | 说明 |
|------|--------|------|
| `/etc/profile` | 系统级 | 每个用户登录时加载 |
| `~/.bash_profile` | 用户级（登录 Shell） | 通常首行会 `source ~/.bashrc` |
| `~/.bashrc` | 用户级（所有 Shell） | 每个交互式 Shell（含子 Shell）都加载 |
| `~/.bash_login` | 用户级（登录 Shell） | `.bash_profile` 不存在时的备选 |
| `~/.profile` | 用户级（登录 Shell） | 上述都不存在时的兜底 |

**`$BASH_ENV` 变量（针对脚本）：**

当 Shell 启动**非交互式** Shell 进程（如执行脚本）时，会检查 `$BASH_ENV` 指向的文件并执行其中的变量设置。

---

# 2.3 Linux 权限系统

---

## 一、用户管理

| 命令 / 文件 | 用途 |
|-------------|------|
| `/etc/passwd` | 用户信息数据库 |
| `/etc/shadow` | 用户密码（加密存储） |
| `useradd` | 创建用户 |
| `userdel` | 删除用户 |
| `usermod` | 修改用户属性 |
| `passwd` | 设置 / 修改密码 |
| `chpasswd` | 批量设置密码（stdin 输入） |
| `chsh` | 修改用户登录 Shell |
| `chfn` | 修改用户备注信息（GECOS 字段） |
| `chage` | 修改密码有效期策略 |

---

## 二、组管理

| 命令 / 文件 | 用途 |
|-------------|------|
| `/etc/group` | 组信息数据库 |
| `groupadd` | 创建组 |
| `groupdel` | 删除组 |
| `groupmod` | 修改组属性 |
| `gpasswd` | 管理组成员 / 设置组密码 |
| `newgrp` | 临时切换当前有效组 |

`/etc/group` 文件格式：

```
组名:组密码:GID:属于该组的用户列表
root:x:0:root
```

---

## 三、修改权限

### chmod —— 修改权限位

```bash
chmod [options] mode file
```

**八进制模式：**

```bash
chmod 0755 newfile
```

**符号模式：** `[ugoa][+-=][rwxXstugo...]`

```bash
chmod o+r newfile      # 给其他人加读
chmod u-x newfile      # 去掉属主的执行
chmod g+w newfile      # 给组加写
```

> ⚠️ `-R` 表示递归，慎用，非常危险且通常不必要。

### chown —— 修改属主和属组

```bash
chown [options] owner[.group] file
```

```bash
chown dan newfile            # 只改属主
chown dan.shared newfile     # 同时改属主和属组
chown .shared newfile        # 只改属组（等价于 chgrp）
```

> 可用 UID / 登录名指定属主，可用 GID / 组名指定属组。

### chgrp —— 只改属组

```bash
chgrp shared newfile
```

---

## 四、特殊权限位

在基础 `rwx` 之上，还有三个特殊位：

| 特殊位 | 数字 | 作用位置 | 效果 |
|--------|------|----------|------|
| **SUID** | 4 | 属主的 x → `s` | 执行文件时，临时获得**文件属主**的身份 |
| **SGID** | 2 | 属组的 x → `s` | 文件：临时获得**文件属组**身份；目录：新建文件自动继承目录属组 |
| **Sticky** | 1 | 其他人的 x → `t` | 目录内文件只有**属主和 root** 能删除/重命名 |

```bash
chmod u+s file       # 加 SUID
chmod g+s dir        # 加 SGID
chmod o+t dir        # 加 Sticky
chmod 4755 file      # 数字法：4=SUID, 2=SGID, 1=Sticky，可叠加
```

**经典例子：**

```bash
-rwsr-xr-x  root root  /usr/bin/passwd    ← SUID，普通用户临时以 root 执行
drwxrwsr-x  root devteam  /shared         ← SGID，新文件自动属于 devteam
drwxrwxrwt  root root  /tmp               ← Sticky，谁建的文件谁能删
```

---

## 五、umask —— 新建文件的权限模具

> 新文件/目录的权限 = 最大出厂权限 − umask 遮掉的部分

| 类型 | 最大出厂权限 | 默认 umask | 实际权限 |
|------|-------------|-----------|---------|
| 文件 | `666`（rw-rw-rw-） | `022` | `644`（rw-r--r--） |
| 目录 | `777`（rwxrwxrwx） | `022` | `755`（rwxr-xr-x） |

> 文件出厂不给 `x`（最大 666），因为大多数文件不需要执行，默认带 `x` 太危险。需要执行时显式 `chmod +x`。

```bash
umask            # 查看当前值
umask 002        # 临时修改（组内可写，适合团队协作）
umask -S         # 符号形式查看：u=rwx,g=rx,o=rx
```

永久修改：写入 `/etc/profile`（全局）或 `~/.bashrc`（个人）。

---

## 六、ACL —— 精细权限控制

当"一个组"不够灵活时，用 ACL 给**指定用户/组**单独设权限。

### setfacl —— 设置 ACL

```bash
setfacl [options] rule filenames
```

规则格式：

```
u[ser]:用户名:perms
g[roup]:组名:perms
o[ther]::perms
```

```bash
setfacl -m u:jerry:rwx /shared        # 给 jerry 加 rwx
setfacl -m g:devteam:rwx /shared      # 给 devteam 组加 rwx
setfacl -d -m g:devteam:rwx /shared   # 默认 ACL（目录内新文件自动继承）
setfacl -x u:jerry /shared            # 删除 jerry 的 ACL
setfacl -b /shared                    # 清空所有 ACL
```

### getfacl —— 查看 ACL

```bash
getfacl /shared
```

> 设了 ACL 的文件，`ls -l` 权限末尾会多一个 `+` 号。

---

## 七、重定向

格式：**命令 重定向符 目标**

| 符号 | 方向 | 作用 | 示例 |
|------|------|------|------|
| `<` | 输入 | 把文件内容喂给命令 | `chpasswd < data.txt` |
| `>` | 输出 | 结果写入文件（**覆盖**） | `ls > list.txt` |
| `>>` | 输出 | 结果追加到文件末尾 | `echo hi >> log.txt` |

---

## 附：权限体系全景图

```
┌─────────────────────────────────────────────────┐
│              Linux 权限体系                       │
├────────────┬────────────────────────────────────┤
│ 身份管理    │ useradd / groupadd / gpasswd       │
├────────────┼────────────────────────────────────┤
│ 基础权限    │ chmod (rwx) / chown / chgrp        │
├────────────┼────────────────────────────────────┤
│ 特殊位      │ SUID(4) / SGID(2) / Sticky(1)     │
├────────────┼────────────────────────────────────┤
│ 默认权限    │ umask（遮掉部分权限）               │
├────────────┼────────────────────────────────────┤
│ 精细控制    │ ACL（setfacl / getfacl）           │
├────────────┼────────────────────────────────────┤
│ 网络共享    │ NFS / Samba / SSHFS                │
└────────────┴────────────────────────────────────┘
```
