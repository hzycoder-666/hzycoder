# Linux 通识与 Bash 脚本编程

> 整理版：按主题重组原笔记，统一标题层级、表格、代码块与术语说明；保留原有知识点，并对少数容易误解的表述做了校正。

---

## 目录

- [一、Linux 基础命令](#一linux-基础命令)
- [二、Shell 与脚本基础](#二shell-与脚本基础)
- [三、变量、环境变量与启动文件](#三变量环境变量与启动文件)
- [四、Linux 用户、组与权限系统](#四linux-用户组与权限系统)
- [五、Bash 条件判断与结构语句](#五bash-条件判断与结构语句)
- [六、循环、输入与重定向](#六循环输入与重定向)
- [七、命令行参数解析](#七命令行参数解析)
- [八、Linux 信号与作业控制](#八linux-信号与作业控制)

---

## 一、Linux 基础命令

### 1.1 文件与目录操作

| 命令 | 用途 | 常用说明 |
|---|---|---|
| `cd` | 切换目录 | `cd ~` 回到家目录，`cd -` 回到上一次目录 |
| `ls` | 列出文件或目录 | 常用 `ls -lah` |
| `ln` | 创建链接 | 支持硬链接与软链接，软链接常用 `ln -s` |
| `touch` | 创建空文件 | 也可更新文件时间戳 |
| `mv` | 移动或重命名 | 同一目录下通常表现为重命名 |
| `cp` | 复制文件或目录 | 复制目录常用 `cp -r` |
| `rm` | 删除文件或目录 | `rm -r` 递归删除，慎用 |
| `mkdir` | 创建目录 | `mkdir -p` 可递归创建多级目录 |
| `rmdir` | 删除目录 | 仅能删除空目录，更安全 |

### 1.2 文件查看

| 命令 | 用途 | 常用说明 |
|---|---|---|
| `file` | 查看文件类型 | 判断文本、二进制、压缩包等 |
| `cat` | 输出完整文件内容 | 适合短文件 |
| `less` | 分页浏览文件 | 支持上下翻页，按 `q` 退出 |
| `head` | 查看文件头部 | 默认前 10 行 |
| `tail` | 查看文件尾部 | `tail -f` 常用于实时查看日志 |

### 1.3 进程管理

| 命令 | 用途 | 常用说明 |
|---|---|---|
| `ps` | 查看某一时刻的进程快照 | `ps -ef` 显示所有进程完整信息 |
| `top` | 实时动态查看进程 | 类似任务管理器 |
| `kill` | 按 PID 发送信号 | 常用于终止进程 |
| `pkill` | 按进程名发送信号 | 方便但要小心误杀 |

### 1.4 磁盘与存储

| 命令 | 用途 | 常用说明 |
|---|---|---|
| `mount` | 挂载或查看存储设备 | 查看当前挂载点 |
| `umount` | 卸载存储设备 | 注意命令是 `umount`，不是 `unmount` |
| `df` | 查看已挂载磁盘使用情况 | `df -h` 以人类可读格式显示 |
| `du` | 查看目录或文件占用空间 | 常用 `du -sh DIR` |
| `lsof` | 列出被进程打开的文件 | 可排查文件被哪个进程占用 |

> `df` 反映的是文件系统当前可用空间。若文件已删除但仍被进程占用，空间可能不会立刻释放，可用 `lsof` 排查。

### 1.5 文本处理与压缩

| 命令 | 用途 | 常用说明 |
|---|---|---|
| `sort` | 对文本逐行排序 | 可配合管道使用 |
| `grep` | 按模式搜索文本 | 支持正则表达式 |
| `gzip` | 压缩单个文件 | 生成 `.gz` |
| `tar` | 归档或解归档 | 常与 gzip 组合为 `.tar.gz` |

```bash
tar -czvf archive.tar.gz /path/to/files
tar -xzvf archive.tar.gz
```

`tar` 参数含义：

| 参数 | 含义 |
|---|---|
| `-c` | 创建归档 |
| `-x` | 解开归档 |
| `-z` | 使用 gzip |
| `-v` | 显示过程 |
| `-f` | 指定归档文件名 |

### 1.6 命令查找

| 命令 | 用途 | 搜索范围 |
|---|---|---|
| `which` | 查找命令的实际执行文件路径 | 只查 `$PATH` |
| `whereis` | 查找二进制、源码、手册等相关文件 | 系统预设目录 |
| `type` | 判断命令类型 | 可区分内建命令、别名、函数、外部命令 |

---

## 二、Shell 与脚本基础

### 2.1 什么是 Shell

Shell 是用户与操作系统交互的命令解释器。

- 用户默认 Shell 通常记录在 `/etc/passwd`。
- `/etc/shells` 列出系统已安装、可作为登录 Shell 的 Shell。
- 执行 `bash` 可在当前 Shell 中启动一个子 Shell。
- 执行 `exit` 可退出当前 Shell 或子 Shell。

### 2.2 命令列表与进程列表

命令列表使用 `;` 顺序执行，通常在当前 Shell 中运行：

```bash
pwd; ls test*; cd /etc; pwd; cd; pwd; ls my*
```

进程列表使用小括号 `()`，会启动子 Shell 执行，因此不会影响当前 Shell 的目录、变量等状态：

```bash
(pwd; ls test*; cd /etc; pwd; cd; pwd; ls my*)
```

### 2.3 后台模式

命令末尾加 `&`，可以把任务放入后台执行：

```bash
sleep 300 &
jobs
```

后台模式也可以和进程列表组合，用于执行一组耗时任务：

```bash
(tar -czvf backup.tar.gz /data; echo "done") &
```

### 2.4 内建命令与外部命令

可通过 `type` 命令判断一个命令的类型：

```bash
type cd
type ls
type echo
```

| 类型 | 特点 | 示例 |
|---|---|---|
| 内建命令 | 由 Shell 自身实现，不需要启动外部进程 | `cd`、`echo`、`export`、`history`、`alias` |
| 外部命令 | 独立可执行文件，通常需要 fork 子进程 | `ls`、`grep`、`tar` |

---

## 三、变量、环境变量与启动文件

### 3.1 全局环境变量

环境变量可以被当前 Shell 及其子进程继承。

```bash
env
export MY_VAR=hello
unset MY_VAR
```

特点：

- 当前 Shell 可见。
- 子 Shell 或子进程可见。
- 父 Shell 不会被子 Shell 反向修改。

如果修改了配置文件，需要重新加载才会在当前 Shell 中生效：

```bash
source ~/.bash_profile
```

### 3.2 局部 Shell 变量

普通变量只在当前 Shell 中可见，默认不会被子进程继承：

```bash
MY_LOCAL=world
set
```

`set` 常见用途：

- 查看当前 Shell 的变量。
- 设置 Shell 选项。
- 修改 Shell 行为。

### 3.3 设置 PATH

```bash
export PATH="$PATH:/opt/myapp/bin"
PATH="$PATH:/opt/myapp/bin"
```

区别：

| 写法 | 影响范围 |
|---|---|
| `export PATH=...` | 当前 Shell 与子进程都能看到 |
| `PATH=...` | 当前 Shell 可用；如果 `PATH` 原本已导出，修改后的值通常也会随环境传给子进程 |

> 直接在命令行修改变量通常只在当前会话生效。若要永久生效，应写入启动文件。

### 3.4 Bash 启动文件

| 文件 | 作用域 | 说明 |
|---|---|---|
| `/etc/profile` | 系统级 | 登录 Shell 启动时加载 |
| `~/.bash_profile` | 用户级 | 登录 Shell 优先读取 |
| `~/.bashrc` | 用户级 | 交互式非登录 Shell 常读取 |
| `~/.bash_login` | 用户级 | `.bash_profile` 不存在时的备选 |
| `~/.profile` | 用户级 | 上述文件不存在时的兜底 |

### 3.5 `$BASH_ENV`

执行非交互式 Bash 脚本时，Bash 会检查 `$BASH_ENV` 指向的文件，并在脚本启动前读取它。

---

## 四、Linux 用户、组与权限系统

### 4.1 用户管理

| 命令或文件 | 用途 |
|---|---|
| `/etc/passwd` | 用户基本信息数据库 |
| `/etc/shadow` | 用户密码的加密存储 |
| `useradd` | 创建用户 |
| `userdel` | 删除用户 |
| `usermod` | 修改用户属性 |
| `passwd` | 设置或修改密码 |
| `chpasswd` | 批量设置密码 |
| `chsh` | 修改用户登录 Shell |
| `chfn` | 修改用户备注信息，也就是 GECOS 字段 |
| `chage` | 修改密码有效期策略 |

### 4.2 组管理

| 命令或文件 | 用途 |
|---|---|
| `/etc/group` | 组信息数据库 |
| `groupadd` | 创建组 |
| `groupdel` | 删除组 |
| `groupmod` | 修改组属性 |
| `gpasswd` | 管理组成员或组密码 |
| `newgrp` | 临时切换当前有效组 |

`/etc/group` 文件格式：

```text
组名:组密码:GID:属于该组的用户列表
root:x:0:root
```

### 4.3 修改权限

#### `chmod`：修改权限位

```bash
chmod [options] mode file
chmod 0755 newfile
chmod o+r newfile
chmod u-x newfile
chmod g+w newfile
```

> `chmod -R` 表示递归修改，范围很大，务必确认目标路径后再使用。

#### `chown`：修改属主和属组

```bash
chown dan newfile
chown dan.shared newfile
chown .shared newfile
```

可用 UID 或用户名指定属主，也可用 GID 或组名指定属组。

#### `chgrp`：只修改属组

```bash
chgrp shared newfile
```

### 4.4 特殊权限位

基础 `rwx` 之外，还有三个特殊权限位：

| 特殊位 | 数字 | 显示位置 | 效果 |
|---|---:|---|---|
| SUID | `4` | 属主的 `x` 位置显示为 `s` | 执行文件时，临时获得文件属主身份 |
| SGID | `2` | 属组的 `x` 位置显示为 `s` | 文件：临时获得文件属组身份；目录：新文件继承目录属组 |
| Sticky | `1` | 其他人的 `x` 位置显示为 `t` | 目录内文件通常只有属主和 root 能删除或重命名 |

```bash
chmod u+s file
chmod g+s dir
chmod o+t dir
chmod 4755 file
```

经典例子：

```text
-rwsr-xr-x  root root     /usr/bin/passwd
drwxrwsr-x  root devteam  /shared
drwxrwxrwt  root root     /tmp
```

### 4.5 `umask`：新建文件的权限模具

新建文件或目录的实际权限由“最大出厂权限”减去 `umask` 遮掉的权限得到。

| 类型 | 最大出厂权限 | 默认 `umask` | 实际权限 |
|---|---|---|---|
| 文件 | `666`，即 `rw-rw-rw-` | `022` | `644`，即 `rw-r--r--` |
| 目录 | `777`，即 `rwxrwxrwx` | `022` | `755`，即 `rwxr-xr-x` |

文件默认不给执行位，因为大多数文件不需要执行。需要执行时再显式添加：

```bash
chmod +x script.sh
```

查看和修改 `umask`：

```bash
umask
umask 002
umask -S
```

永久修改可写入 `/etc/profile` 或 `~/.bashrc`。

### 4.6 ACL：精细权限控制

当一个属主、一个属组、其他人这三类权限不够灵活时，可以使用 ACL 给指定用户或组单独设置权限。

```bash
setfacl -m u:jerry:rwx /shared
setfacl -m g:devteam:rwx /shared
setfacl -d -m g:devteam:rwx /shared
setfacl -x u:jerry /shared
setfacl -b /shared
getfacl /shared
```

规则格式：

```text
u[ser]:用户名:perms
g[roup]:组名:perms
o[ther]::perms
```

设了 ACL 的文件，`ls -l` 权限末尾通常会多一个 `+`。

### 4.7 权限体系全景

```text
Linux 权限体系
├── 身份管理：useradd / groupadd / gpasswd
├── 基础权限：chmod / chown / chgrp
├── 特殊位：SUID / SGID / Sticky
├── 默认权限：umask
├── 精细控制：ACL，setfacl / getfacl
└── 网络共享：NFS / Samba / SSHFS
```

---

## 五、Bash 条件判断与结构语句

### 5.1 退出状态码

每个命令执行结束后都会返回一个退出状态码：

| 状态码 | 含义 |
|---:|---|
| `0` | 成功 |
| 非 `0` | 失败或异常 |

脚本默认会把最后一条命令的状态码作为脚本退出码。若要自定义脚本退出码，可显式使用 `exit`：

```bash
exit 0
exit 1
```

### 5.2 算术运算

Bash 自身主要做整数运算，不适合直接做浮点运算。

| 写法或命令 | 用途 | 推荐程度 |
|---|---|---|
| `$(( expression ))` | 算术展开，计算后替换为结果 | 推荐 |
| `(( expression ))` | 算术命令，执行表达式，不直接输出结果 | 推荐 |
| `$[ expression ]` | 旧式算术展开 | 不推荐 |
| `expr` | 外部命令，整数运算 | 可用但较旧 |
| `bc` | 计算器，可做整数和浮点运算 | 适合浮点 |

示例：

```bash
echo $((1 + 2))

((count++))

echo "scale=2; 10 / 3" | bc
```

### 5.3 `if` 语句

`if` 判断的本质是命令退出状态码：退出码为 `0` 时进入 `then`。

```bash
if command
then
    commands
fi
```

更常见写法：

```bash
if command; then
    commands
fi
```

带 `else`：

```bash
if command; then
    commands
else
    commands
fi
```

带 `elif`：

```bash
if command; then
    commands
elif command; then
    commands
else
    commands
fi
```

### 5.4 `test` 与 `[ condition ]`

`test` 可以把条件判断转换为退出状态码，供 `if` 使用：

```bash
if test condition; then
    commands
fi
```

`[ condition ]` 与 `test condition` 类似。注意 `[` 和 `]` 前后必须有空格：

```bash
if [ condition ]; then
    commands
fi
```

### 5.5 条件类型

#### 数值比较

| 操作符 | 含义 |
|---|---|
| `-eq` | 等于 |
| `-ge` | 大于或等于 |
| `-gt` | 大于 |
| `-le` | 小于或等于 |
| `-lt` | 小于 |
| `-ne` | 不等于 |

#### 字符串比较

| 操作符 | 含义 |
|---|---|
| `=` | 等于 |
| `!=` | 不等于 |
| `<` | 小于，按字典序 |
| `>` | 大于，按字典序 |
| `-n str` | 字符串长度不为 0 |
| `-z str` | 字符串长度为 0 |

> 在 `[ ]` 中使用 `<` 或 `>` 时容易被 Shell 当作重定向符，通常需要转义或改用 `[[ ]]`。

#### 文件比较

| 操作符 | 含义 |
|---|---|
| `-d file` | 存在且为目录 |
| `-e file` | 存在 |
| `-f file` | 存在且为普通文件 |
| `-r file` | 可读 |
| `-w file` | 可写 |
| `-x file` | 可执行 |
| `-s file` | 存在且不为空 |
| `-O file` | 属于当前用户 |
| `-G file` | 属于当前用户的主组 |
| `file1 -nt file2` | `file1` 比 `file2` 新 |
| `file1 -ot file2` | `file1` 比 `file2` 旧 |

### 5.6 三种高级条件写法

| 写法 | 作用 |
|---|---|
| `( commands )` | 在子 Shell 中执行命令 |
| `(( expression ))` | 执行数学表达式 |
| `[[ expression ]]` | Bash 增强条件判断，适合字符串匹配和组合判断 |

### 5.7 `case` 语句

```bash
case "$variable" in
    pattern1|pattern2)
        commands
        ;;
    pattern3)
        commands
        ;;
    *)
        default_commands
        ;;
esac
```

---

## 六、循环、输入与重定向

### 6.1 `for` 循环

```bash
for name in list
do
    commands
done
```

C 风格写法：

```bash
for ((a = 1; a < 10; a++))
do
    echo "The number is $a"
done
```

### 6.2 `while` 循环

只要测试命令的退出状态码为 `0`，就继续循环：

```bash
while test_command
do
    commands
done
```

使用时要确保条件最终能结束，例如变量递增、递减，或读取输入直到 EOF。

### 6.3 `until` 循环

只要测试命令的退出状态码为非 `0`，就继续循环；当测试命令成功时停止：

```bash
until test_command
do
    commands
done
```

### 6.4 `break` 与 `continue`

| 命令 | 作用 |
|---|---|
| `break` | 跳出当前循环 |
| `break n` | 跳出 n 层循环 |
| `continue` | 跳过本轮循环剩余部分，进入下一轮 |
| `continue n` | 作用于第 n 层外层循环 |

### 6.5 处理循环输出

可以在 `done` 后添加重定向或管道，统一处理循环内的输出：

```bash
for ((a = 1; a < 10; a++))
do
    echo "The number is $a"
done > output.txt
```

### 6.6 `read` 命令

`read` 从标准输入读取一行内容，并保存到变量中：

```bash
read options variables
read -r name
read -r a b <<< "1 2"
```

常用选项：

| 选项 | 含义 |
|---|---|
| `-r` | raw 模式，不把反斜杠当作转义字符 |
| `-s` | 隐藏输入内容，常用于密码 |
| `-p` | 指定提示语 |
| `-t` | 设置超时时间 |

如果不指定变量，输入内容会保存到 `REPLY`：

```bash
read -r
echo "$REPLY"
```

### 6.7 重定向

格式：`命令 重定向符 目标`

| 符号 | 方向 | 作用 | 示例 |
|---|---|---|---|
| `<` | 输入 | 把文件内容作为命令输入 | `chpasswd < data.txt` |
| `>` | 输出 | 输出写入文件，覆盖原内容 | `ls > list.txt` |
| `>>` | 输出 | 输出追加到文件末尾 | `echo hi >> log.txt` |

### 6.8 此处字符串与此处文档

此处字符串用于把单行字符串作为标准输入：

```bash
grep root <<< "root:x:0:0:root:/root:/bin/bash"
```

此处文档用于传递多行文本：

```bash
cat <<EOF
line 1
line 2
EOF
```

### 6.9 `/dev/null` 与 `tee`

`/dev/null` 是黑洞文件：

- 写入 `/dev/null` 的内容会被丢弃。
- 从 `/dev/null` 读取会立即得到空输入，不会“清空文件”。

```bash
command > /dev/null
command 2> /dev/null
```

`tee` 从标准输入读取数据，同时输出到标准输出和一个或多个文件：

```bash
command | tee output.log
command | tee -a output.log
```

---

## 七、命令行参数解析

### 7.1 位置参数

| 参数 | 含义 |
|---|---|
| `$0` | 脚本名，可能带路径 |
| `$1` ~ `$n` | 第 1 到第 n 个位置参数 |
| `$#` | 参数个数 |
| `${!#}` | 最后一个参数；无参数时通常为脚本名 |
| `$*` | 全部参数，双引号中会合成一个字符串 |
| `$@` | 全部参数，双引号中保留每个参数的边界 |

获取不带路径的脚本名：

```bash
basename "$0"
```

### 7.2 `shift`

`shift` 会把位置参数整体左移一位，原来的 `$1` 被移除，原来的 `$2` 变成 `$1`：

```bash
while [ "$#" -gt 0 ]; do
    echo "当前参数: $1"
    shift
done
```

`shift` 常与 `while + case` 配合，用于处理简单命令行参数。

### 7.3 `getopt` 与 `getopts`

| 工具 | 类型 | 特点 |
|---|---|---|
| `getopt` | 外部命令 | 功能较强，支持长选项，但不同系统实现可能有差异 |
| `getopts` | Shell 内建 | 可移植性较好，通常只处理短选项 |

### 7.4 `getopt` 参数解析模板

```bash
#!/bin/bash
set -euo pipefail

SHORT="vn:o:"
LONG="verbose,name:,output:,help"

PARSED=$(getopt -o "$SHORT" -l "$LONG" -n "$0" -- "$@") || {
    echo "用法: $0 [-v] [-n NAME] [-o FILE] <files...>" >&2
    exit 1
}
eval set -- "$PARSED"

VERBOSE=false
NAME=""
OUTPUT=""

while true; do
    case "$1" in
        -v|--verbose) VERBOSE=true; shift ;;
        -n|--name) NAME="$2"; shift 2 ;;
        -o|--output) OUTPUT="$2"; shift 2 ;;
        --help) echo "帮助信息..."; exit 0 ;;
        --) shift; break ;;
        *) echo "内部错误: $1" >&2; exit 1 ;;
    esac
done

FILES=("$@")

echo "verbose=$VERBOSE name=$NAME output=$OUTPUT files=${FILES[*]}"
```

### 7.5 日志分析脚本示例

```bash
#!/bin/bash
set -euo pipefail

SHORT="f:l:c:vh"
LONG="file:,level:,count:,verbose,help"

USAGE="用法: $0 -f LOGFILE [-l LEVEL] [-c N] [-v] [关键词...]
  -f, --file FILE     日志文件路径，必选
  -l, --level LEVEL   日志级别: ERROR|WARN|INFO，默认 ALL
  -c, --count N       最大输出条数，默认 50
  -v, --verbose       显示详细统计
  -h, --help          显示帮助"

PARSED=$(getopt -o "$SHORT" -l "$LONG" -n "$0" -- "$@") || {
    echo "$USAGE" >&2
    exit 1
}
eval set -- "$PARSED"

FILE=""
LEVEL="ALL"
COUNT=50
VERBOSE=false

while true; do
    case "$1" in
        -f|--file) FILE="$2"; shift 2 ;;
        -l|--level) LEVEL="$2"; shift 2 ;;
        -c|--count) COUNT="$2"; shift 2 ;;
        -v|--verbose) VERBOSE=true; shift ;;
        -h|--help) echo "$USAGE"; exit 0 ;;
        --) shift; break ;;
        *) echo "内部错误" >&2; exit 1 ;;
    esac
done

KEYWORDS=("$@")

if [[ -z "$FILE" ]]; then
    echo "错误: 必须通过 -f 指定日志文件" >&2
    echo "$USAGE" >&2
    exit 1
fi

if [[ ! -r "$FILE" ]]; then
    echo "错误: 无法读取文件 '$FILE'" >&2
    exit 1
fi

PATTERN="$LEVEL"
if [[ ${#KEYWORDS[@]} -gt 0 ]]; then
    EXTRA=$(IFS='|'; echo "${KEYWORDS[*]}")
    PATTERN="$PATTERN|$EXTRA"
fi

RESULTS=$(grep -iE "$PATTERN" "$FILE" | head -n "$COUNT")
TOTAL=$(echo "$RESULTS" | grep -c . || true)

echo "$RESULTS"

if $VERBOSE; then
    echo "---"
    echo "统计: 匹配 $TOTAL 条，上限 $COUNT"
    echo "文件: $FILE"
    echo "级别: $LEVEL"
    echo "关键词: ${KEYWORDS[*]:-(无)}"
fi
```

---

## 八、Linux 信号与作业控制

### 8.1 常见信号

| 信号值 | 名称 | 描述 |
|---:|---|---|
| `1` | `SIGHUP` | 挂起，终端断开时常发送 |
| `2` | `SIGINT` | 中断，常由 `Ctrl+C` 产生 |
| `3` | `SIGQUIT` | 退出，并可能生成 core dump |
| `9` | `SIGKILL` | 强制终止，进程无法捕获 |
| `15` | `SIGTERM` | 请求终止，默认的优雅终止信号 |
| `18` | `SIGCONT` | 继续运行被停止的进程 |
| `19` | `SIGSTOP` | 强制停止，进程无法捕获 |
| `20` | `SIGTSTP` | 暂停，常由 `Ctrl+Z` 产生 |

### 8.2 产生信号

常见快捷键：

| 快捷键 | 信号 | 作用 |
|---|---|---|
| `Ctrl+C` | `SIGINT` | 中断前台进程 |
| `Ctrl+Z` | `SIGTSTP` | 暂停前台进程 |

### 8.3 捕获信号：`trap`

基本格式：

```bash
trap 'commands' SIGNALS
```

捕获脚本退出：

```bash
trap 'echo "clean up..."' EXIT
```

修改信号捕获：重新设置一次即可。

移除信号捕获：

```bash
trap -- SIGINT
```

### 8.4 后台运行与 `nohup`

后台运行：

```bash
command &
```

`nohup` 可以让进程忽略 `SIGHUP`，避免终端退出时进程被挂断：

```bash
nohup command &
```

当前脚本进程 PID：

```bash
echo "$$"
```

### 8.5 作业控制

| 命令 | 作用 |
|---|---|
| `jobs` | 查看当前 Shell 会话中的后台作业和暂停作业 |
| `fg %n` | 将第 n 个作业调到前台 |
| `bg %n` | 让第 n 个暂停作业在后台继续运行 |
| `kill %n` | 给第 n 个作业发送信号 |
| `kill -9 %n` | 强制终止第 n 个作业 |

> 作业号一般写成 `%1`、`%2` 这种形式；PID 则直接写数字。

### 8.6 进程优先级：`nice` 与 `renice`

`nice` 用于启动命令时指定 CPU 调度优先级：

```bash
nice -n 10 command
```

`renice` 用于调整已经运行的进程优先级：

```bash
renice -n 10 -p PID
```

nice 值通常范围为 `-20` 到 `19`：

- 数值越小，优先级越高。
- 数值越大，优先级越低。
- 普通用户通常只能降低优先级，不能随意提高优先级。

---

## 附：学习顺序建议

1. 先熟悉文件、目录、查看、搜索、进程、磁盘等基础命令。
2. 再理解 Shell、子 Shell、后台任务、内建命令和外部命令。
3. 接着学习变量、环境变量、启动文件和 `source`。
4. 然后系统学习用户、组、权限、特殊位、`umask` 和 ACL。
5. 最后进入 Bash 脚本：退出码、条件、循环、输入、重定向、参数解析、信号和作业控制。
