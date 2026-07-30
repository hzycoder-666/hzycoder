# 退出码（Exit Code / Return Code）

> 来源：`关于bash脚本退出码.txt` · 整理序号：04

## 目录

- 是什么？
- 怎么获取？
- 常见退出码含义
- 在脚本里怎么用？
  - 1. 判断上一步是否成功
  - 2. 更简洁的写法（直接用命令做条件）
  - 3. `set -e`：任何命令失败立刻退出脚本
- 脚本自己怎么设置退出码？
- 函数也有退出码
- 特殊变量汇总
- 实际例子：健康检查脚本
- 一句话总结

---

### 是什么？

**每个命令/程序执行完毕后，都会给操作系统返回一个 0~255 的数字，表示"我干得怎么样"。**

```
0       = 成功
非0     = 失败（不同数字代表不同错误）
```

```bash
$ ls /tmp
file1  file2
$ echo $?
0              ← 成功

$ ls /不存在
ls: cannot access '/不存在': No such file or directory
$ echo $?
2              ← 失败
```

---

### 怎么获取？

```bash
$?          # 上一条命令的退出码（最常用）
```

```bash
ls /tmp
echo $?         # 0

ls /不存在
echo $?         # 2

grep "xxx" file.txt
echo $?         # 0=找到了  1=没找到  2=文件不存在

ping -c1 baidu.com > /dev/null 2>&1
echo $?         # 0=通了  非0=不通
```

> ⚠️ `$?` 只保存**上一条**命令的退出码，再执行任何命令就被覆盖了。

```bash
ls /不存在
echo "hello"    # 这条命令本身成功了
echo $?         # 0 ← 这是 echo 的退出码，不是 ls 的！
```

**想保留就先存起来：**

```bash
ls /不存在
code=$?         # 立刻存！
echo "随便干点别的..."
echo $code      # 2 ← 还在
```

---

### 常见退出码含义

| 退出码 | 含义 |
|--------|------|
| **0** | 成功 |
| **1** | 通用错误（grep 没匹配到、一般性失败） |
| **2** | 用法错误 / 文件不存在（ls 找不到） |
| **126** | 找到了但没执行权限 |
| **127** | 命令不存在（command not found） |
| **128+N** | 被信号 N 杀死（128+9=137 → 被 SIGKILL） |
| **130** | Ctrl+C 终止（128+2，SIGINT） |
| **137** | 被 kill -9 杀死（128+9） |
| **139** | 段错误（128+11，SIGSEGV） |
| **143** | 被 kill 正常终止（128+15，SIGTERM） |

```bash
$ 不存在的命令
bash: 不存在的命令: command not found
$ echo $?
127

$ /etc/shadow        # 没有执行权限
bash: /etc/shadow: Permission denied
$ echo $?
126

$ sleep 100 &
$ kill -9 $!
$ wait $!
$ echo $?
137                  # 128 + 9
```

---

### 在脚本里怎么用？

#### 1. 判断上一步是否成功

```bash
#!/bin/bash

cp /etc/passwd /tmp/backup_passwd
if [ $? -eq 0 ]; then
    echo "备份成功"
else
    echo "备份失败！"
    exit 1
fi
```

#### 2. 更简洁的写法（直接用命令做条件）

```bash
# 命令成功 → 执行 then
if cp /etc/passwd /tmp/backup; then
    echo "成功"
else
    echo "失败"
fi

# 或者用 && 和 ||
cp /etc/passwd /tmp/backup && echo "成功" || echo "失败"

ping -c1 baidu.com > /dev/null 2>&1 && echo "网络正常" || echo "网络不通"
```

#### 3. `set -e`：任何命令失败立刻退出脚本

```bash
#!/bin/bash
set -e    # 任何命令返回非0，脚本立刻终止

cp a.txt /tmp/       # 如果失败，下面全不执行
echo "不会到这里"
```

---

### 脚本自己怎么设置退出码？

```bash
#!/bin/bash

if [ ! -f "/etc/nginx/nginx.conf" ]; then
    echo "配置文件不存在"
    exit 1          # 以退出码 1 结束脚本
fi

echo "一切正常"
exit 0              # 以退出码 0 结束（可省略，默认就是0）
```

```bash
# 调用者可以检查：
./check.sh
echo $?    # 0 或 1
```

---

### 函数也有退出码

```bash
my_func() {
    if [ "$1" = "ok" ]; then
        return 0    # 函数用 return，不是 exit
    else
        return 1
    fi
}

my_func "ok"
echo $?    # 0

my_func "bad"
echo $?    # 1
```

> `exit` = 退出整个脚本；`return` = 退出函数。

---

### 特殊变量汇总

| 变量 | 含义 |
|------|------|
| `$?` | 上一条命令的**退出码** |
| `$!` | 最近一个**后台进程**的 PID |
| `$$` | 当前脚本的 **PID** |
| `$0` | 脚本名 |
| `$1 $2 ...` | 第 N 个参数 |
| `$#` | 参数个数 |
| `$@` | 所有参数 |

---

### 实际例子：健康检查脚本

```bash
#!/bin/bash

# 检查服务是否存活
systemctl is-active nginx > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "[ERROR] nginx 挂了！"
    systemctl restart nginx
    exit 1
fi

# 检查端口是否通
curl -s -o /dev/null http://localhost:80
if [ $? -ne 0 ]; then
    echo "[ERROR] 80端口无响应！"
    exit 2
fi

# 检查磁盘空间
usage=$(df / | awk 'NR==2{print $5}' | tr -d '%')
if [ "$usage" -gt 90 ]; then
    echo "[WARN] 磁盘使用 ${usage}%"
    exit 3
fi

echo "[OK] 一切正常"
exit 0
```

```bash
# 外部调用（比如 cron / 监控系统）：
./health_check.sh
code=$?
case $code in
    0) echo "健康" ;;
    1) echo "nginx 故障" ;;
    2) echo "端口不通" ;;
    3) echo "磁盘告警" ;;
esac
```

---

### 一句话总结

> **退出码就是命令的"成绩单"：0 = 成功，非0 = 失败。** 用 `$?` 获取上一条命令的退出码。脚本里用 `if [ $? -eq 0 ]` 或 `if command; then` 判断成败，用 `exit N` 设置自己的退出码。所有自动化脚本、CI/CD、监控系统的"判断上一步是否成功"，靠的就是这个 0~255 的数字。
