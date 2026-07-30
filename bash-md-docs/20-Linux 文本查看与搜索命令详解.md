# Linux 文本查看与搜索命令详解

> 来源：`Linux 文本查看与搜索命令详解.txt` · 整理序号：20

## 目录

- 一、总览对比
- 二、cat — 连接并输出文件
  - 2.1 基本用法
  - 2.2 常用选项
  - 2.3 示例
  - 2.4 ⚠️ 注意
- 三、less — 分页浏览
  - 3.1 基本用法
  - 3.2 交互操作（进入 less 后）
  - 3.3 常用选项
  - 3.4 配合管道
  - 3.5 💡 less vs more
- 四、head — 看文件开头
  - 4.1 基本用法
  - 4.2 多文件
  - 4.3 实用场景
- 五、tail — 看文件末尾 / 实时跟踪
  - 5.1 基本用法

---

> `cat` · `less` · `head` · `tail` · `grep` · `find`

---

## 一、总览对比

| 命令 | 一句话功能 | 类比 |
|------|-----------|------|
| `cat` | 一次性输出整个文件内容 | 把书**全部摊开**在桌上 |
| `less` | 分页浏览文件（可上下翻） | 拿着书**一页页翻** |
| `head` | 看文件**开头**几行 | 只看**前几页** |
| `tail` | 看文件**末尾**几行 / 实时跟踪 | 只看**最后几页** / 盯着新写的 |
| `grep` | 在文件**内容**中搜索关键词 | 在书里**找某句话** |
| `find` | 按条件查找**文件/目录本身** | 在图书馆**找某本书** |

---

## 二、cat — 连接并输出文件

### 2.1 基本用法

```bash
cat file.txt              # 输出整个文件内容到终端
cat a.txt b.txt           # 依次输出多个文件
cat a.txt b.txt > c.txt   # 合并两个文件到 c.txt
```

### 2.2 常用选项

| 选项 | 含义 |
|------|------|
| `-n` | 显示行号（所有行） |
| `-b` | 显示行号（跳过空行） |
| `-s` | 压缩连续空行为一行 |
| `-E` | 每行末尾显示 `$` 符号 |
| `-A` | 显示所有不可见字符（Tab、行尾等） |

### 2.3 示例

```bash
# 显示行号
cat -n /etc/hosts

# 压缩空行 + 行号
cat -sb file.txt

# 快速创建文件（输入内容，Ctrl+D 结束）
cat > notes.txt
第一行
第二行
^D

# 追加内容到已有文件
cat >> notes.txt
第三行
^D

# 查看不可见字符（排查格式问题）
cat -A file.txt
# 输出示例：hello^Iworld$
#           ^I = Tab，$ = 行尾
```

### 2.4 ⚠️ 注意

> 文件很大时（几百 MB+），**不要用 cat**，会刷屏。用 `less` 或 `head`。

---

## 三、less — 分页浏览

### 3.1 基本用法

```bash
less /var/log/syslog      # 打开文件，分页查看
```

### 3.2 交互操作（进入 less 后）

| 按键 | 功能 |
|------|------|
| `空格` / `f` | 向下翻一页 |
| `b` | 向上翻一页 |
| `↑` / `↓` | 上下翻一行 |
| `G` | 跳到文件末尾 |
| `g` | 跳到文件开头 |
| `/keyword` | 向下搜索关键词 |
| `?keyword` | 向上搜索关键词 |
| `n` / `N` | 下一个 / 上一个匹配 |
| `-N` (输入后回车) | 显示/隐藏行号 |
| `-S` (输入后回车) | 切换长行折行/横向滚动 |
| `q` | 退出 |

### 3.3 常用选项

```bash
less -N file.txt          # 显示行号
less -S file.txt          # 不折行（左右滚动）
less +F file.txt          # 类似 tail -f，实时跟踪
less -i file.txt          # 搜索时忽略大小写
```

### 3.4 配合管道

```bash
dmesg | less              # 内核日志分页看
ps aux | less             # 进程列表分页看
cat big.log | less        # 大文件分页看
```

### 3.5 💡 less vs more

| | `less` | `more` |
|--|--------|--------|
| 翻页方向 | 上下都可以 | 只能向下 |
| 搜索 | 支持 `/` 搜索 | 不支持 |
| 推荐 | ✅ 优先用 less | 基本被淘汰 |

---

## 四、head — 看文件开头

### 4.1 基本用法

```bash
head file.txt             # 默认显示前 10 行
head -n 5 file.txt        # 显示前 5 行
head -n 20 file.txt       # 显示前 20 行
head -c 100 file.txt      # 显示前 100 个字节
```

### 4.2 多文件

```bash
head -n 3 a.txt b.txt
# ==> a.txt <==
# 前3行...
#
# ==> b.txt <==
# 前3行...
```

### 4.3 实用场景

```bash
# 快速看 CSV 表头
head -n 1 data.csv

# 看日志最新格式（前几行）
head -n 5 /var/log/app.log

# 配合管道：只看命令输出的前几行
ps aux | head -n 5
ls -lt | head             # 最新修改的 10 个文件
```

---

## 五、tail — 看文件末尾 / 实时跟踪

### 5.1 基本用法

```bash
tail file.txt             # 默认显示最后 10 行
tail -n 20 file.txt       # 显示最后 20 行
tail -n 5 file.txt        # 显示最后 5 行
tail -c 200 file.txt      # 显示最后 200 字节
```

### 5.2 实时跟踪（最常用！）

```bash
tail -f /var/log/app.log          # 实时显示新追加的内容
tail -f --lines=50 app.log        # 先显示最后50行，再实时跟踪
```

> 按 `Ctrl + C` 退出跟踪。

### 5.3 日志轮转处理

```bash
# 默认（--follow=descriptor）：文件被重建后，tail 还盯着旧文件
tail -f app.log

# 推荐（--follow=name）：文件被重建后，自动重新打开新文件
tail -F app.log
# 等同于
tail --follow=name --retry app.log
```

| 场景 | 用哪个 |
|------|--------|
| 普通看日志 | `tail -f` |
| 有 logrotate 的日志 | `tail -F` ✅ |

### 5.4 实用场景

```bash
# 看最近的错误
tail -n 100 app.log | grep "ERROR"

# 同时跟踪多个日志
tail -f app.log access.log

# 从第 N 行开始显示（跳过表头）
tail -n +2 data.csv       # 从第2行开始（跳过第1行表头）
```

---

## 六、grep — 文本内容搜索

### 6.1 基本用法

```bash
grep "error" app.log              # 找含 "error" 的行
grep -i "error" app.log           # 忽略大小写
grep -n "error" app.log           # 显示行号
grep -c "error" app.log           # 统计匹配行数
grep -v "debug" app.log           # 反向：不含 "debug" 的行
grep -w "test" app.log            # 全词匹配（不匹配 testing）
```

### 6.2 递归搜索目录

```bash
grep -r "TODO" ./src/             # 递归搜索目录下所有文件内容
grep -rn "password" /etc/         # 递归 + 行号
grep -rl "main" *.c               # 只列出包含 "main" 的文件名
```

> ⚠️ grep 搜的是**文件内容**，`-r` 只是让它遍历目录里的文件。

### 6.3 正则表达式

```bash
grep "^Start" file.txt            # 以 Start 开头
grep "end$" file.txt              # 以 end 结尾
grep -E "error|warn|fatal" log    # 匹配多个关键词（扩展正则）
grep -E "[0-9]{4}-[0-9]{2}" log  # 匹配日期格式 2026-07
grep "^[[:space:]]*$" file.txt    # 找纯空行
```

### 6.4 上下文显示

```bash
grep -A 3 "ERROR" app.log        # 匹配行 + 后 3 行（After）
grep -B 3 "ERROR" app.log        # 匹配行 + 前 3 行（Before）
grep -C 3 "ERROR" app.log        # 匹配行 + 前后各 3 行（Context）
```

### 6.5 配合管道（超高频）

```bash
ps aux | grep nginx               # 找 nginx 进程
history | grep "docker"           # 找历史命令
dmesg | grep -i "usb"            # 内核日志找 USB
cat /etc/passwd | grep root       # 找 root 用户
ls -la | grep "^d"               # 只列出目录
```

### 6.6 常用选项速查

| 选项 | 含义 | 记忆 |
|------|------|------|
| `-i` | 忽略大小写 | **i**gnore |
| `-n` | 显示行号 | **n**umber |
| `-c` | 统计匹配数 | **c**ount |
| `-v` | 反向匹配 | in**v**ert |
| `-r` | 递归目录 | **r**ecursive |
| `-l` | 只输出文件名 | **l**ist |
| `-w` | 全词匹配 | **w**hole |
| `-E` | 扩展正则 | **E**xtended |
| `-A/-B/-C` | 上下文行数 | After/Before/Context |

---

## 七、find — 按条件查找文件/目录

### 7.1 基本语法

```bash
find [路径] [条件] [动作]
```

### 7.2 按名字找

```bash
find /home -name "*.log"          # 找所有 .log 文件
find /home -iname "readme*"       # 忽略大小写
find . -name "*.tmp" -delete      # 找到并删除
```

### 7.3 按类型找

```bash
find /tmp -type f                 # 只找文件
find /tmp -type d                 # 只找目录
find /tmp -type l                 # 只找符号链接
```

### 7.4 按大小找

```bash
find / -size +100M                # 大于 100MB
find / -size -1k                  # 小于 1KB
find / -empty                     # 空文件/空目录
```

### 7.5 按时间找

```bash
find /var/log -mtime -7           # 最近 7 天修改过
find /var/log -mtime +30          # 超过 30 天没改
find /tmp -mmin -60               # 最近 60 分钟内修改
```

### 7.6 按权限/所有者找

```bash
find / -user root                 # 属于 root
find / -perm 777                  # 权限 777
find / -perm -u+x                # 所有者有执行权限
```

### 7.7 对结果执行操作

```bash
# -exec：对每个找到的文件执行命令
find . -name "*.sh" -exec chmod +x {} \;
find /tmp -mtime +7 -exec rm {} \;

# -delete：直接删除
find /tmp -name "*.tmp" -delete

# 配合 xargs
find . -name "*.log" | xargs grep "ERROR"
```

> `{}` = 找到的文件，`\;` = 命令结束符

### 7.8 限制搜索深度

```bash
find . -maxdepth 1 -name "*.txt"  # 只在当前目录找，不进子目录
find / -maxdepth 3 -name "*.conf" # 最多 3 层
```

### 7.9 常用选项速查

| 选项 | 含义 |
|------|------|
| `-name` | 按文件名（区分大小写） |
| `-iname` | 按文件名（不区分大小写） |
| `-type f/d/l` | 文件 / 目录 / 链接 |
| `-size +100M` | 按大小 |
| `-mtime -7 / +30` | 按修改时间 |
| `-user` | 按所有者 |
| `-perm` | 按权限 |
| `-maxdepth N` | 限制搜索深度 |
| `-exec cmd {} \;` | 对结果执行命令 |
| `-delete` | 删除结果 |

---

## 八、组合实战

```bash
# 1. 找最近修改的 .log 文件，搜其中的 ERROR
find /var/log -name "*.log" -mtime -1 | xargs grep "ERROR"

# 2. 找大文件并排序
find / -size +500M -exec ls -lhS {} \;

# 3. 实时看日志中的错误（排除 debug）
tail -F app.log | grep --line-buffered "ERROR" | grep -v "debug"

# 4. 统计代码中 TODO 数量
grep -rn "TODO" ./src/ | wc -l

# 5. 找 7 天前的日志并压缩
find /var/log -name "*.log" -mtime +7 -exec gzip {} \;

# 6. 找所有空文件并删除
find /tmp -type f -empty -delete

# 7. 看文件前5行 + 后5行
head -n 5 file.txt; echo "---"; tail -n 5 file.txt

# 8. 找占用端口的进程
lsof -i :8080 | grep LISTEN

# 9. 从 CSV 跳过表头，找含 "fail" 的行
tail -n +2 data.csv | grep -i "fail"

# 10. 递归找 .conf 文件中的密码配置
find /etc -name "*.conf" -exec grep -l "password" {} \;
```

---

## 九、一图总结

```
┌─────────────────────────────────────────────────┐
│              我想看文件内容                       │
│                                                 │
│   全部输出 ──→ cat                              │
│   分页浏览 ──→ less                             │
│   看开头   ──→ head                             │
│   看末尾   ──→ tail                             │
│   实时跟踪 ──→ tail -f / tail -F               │
├─────────────────────────────────────────────────┤
│              我想搜内容                          │
│                                                 │
│   在文件里找关键词 ──→ grep                      │
│   在目录里递归搜   ──→ grep -r                   │
├─────────────────────────────────────────────────┤
│              我想找文件                          │
│                                                 │
│   按名字/大小/时间/类型找 ──→ find               │
│   找到后执行操作         ──→ find -exec          │
└─────────────────────────────────────────────────┘
```

---

> 💡 **记住一个原则**：Linux 命令各司其职，通过**管道 `|`** 和 **`xargs`** 组合起来，就能完成几乎任何文本/文件操作。
