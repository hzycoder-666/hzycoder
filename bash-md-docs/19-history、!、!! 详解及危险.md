# history、!、!! 详解及危险

> 来源：`history、!、!! 详解及危险.txt` · 整理序号：19

## 目录

- 一、history 是啥？
- 二、! 是啥？
  - 常见用法
  - 实际场景
- 三、!! 是啥？
- 四、危险在哪？
  - 🔴 危险 1：密码/密钥明文留在历史里
  - 🔴 危险 2：!! 展开后执行了你没预期的命令
  - 🔴 危险 3：!string 匹配到错误的命令
  - 🔴 危险 4：脚本/日志中泄露
  - 🔴 危险 5：共享终端 / 教学 / 录屏
- 五、怎么防？
  - 5.1 不让密码进 history
  - 5.2 配置 history 更安全
  - 5.3 手动清除
  - 5.4 权限锁死
  - 5.5 用 !! 前先看一眼
- 六、一张图总结

---

---

## 一、history 是啥？

> **Bash 自动记录你敲过的每一条命令。**

```bash
$ history
    1  cd /etc/nginx
    2  vim nginx.conf
    3  systemctl restart nginx
    4  mysql -u root -pMyP@ssw0rd123    ← 😱
    5  curl http://api.example.com -H "Authorization: Bearer sk-xxxx"
    6  history
```

存储位置：

```
~/.bash_history        ← 退出 shell 时写入
内存中（当前会话）      ← 实时记录，还没写盘
```

---

## 二、! 是啥？

> **`!` 是 Bash 的"历史展开"符号，用来快速调用历史命令。**

### 常见用法

| 写法 | 含义 | 示例 |
|------|------|------|
| `!!` | 上一条命令 | 忘了加 sudo → `sudo !!` |
| `!n` | 第 n 条历史命令 | `!42` → 执行 history 第 42 行 |
| `!string` | 最近一条以 string 开头的命令 | `!system` → 执行最近的 `systemctl ...` |
| `!$` | 上一条命令的**最后一个参数** | `mkdir /tmp/test` → `cd !$` |
| `!^` | 上一条命令的**第一个参数** | |
| `!*` | 上一条命令的**所有参数** | |

### 实际场景

```bash
$ apt install nginx
Permission denied

$ sudo !!              ← !! 展开为 apt install nginx
$ sudo apt install nginx   ← 实际执行的
```

```bash
$ cat /etc/nginx/nginx.conf
$ vim !$               ← !$ 展开为 /etc/nginx/nginx.conf
$ vim /etc/nginx/nginx.conf
```

---

## 三、!! 是啥？

就是 `!` 的最常见用法：**代表"上一条完整命令"**。

```bash
$ rm -rf /tmp/build/*
bash: Permission denied

$ sudo !!
$ sudo rm -rf /tmp/build/*    ← 展开后的结果
```

---

## 四、危险在哪？

### 🔴 危险 1：密码/密钥明文留在历史里

```bash
$ mysql -u root -pSuperSecret123
$ curl -H "Authorization: Bearer sk-live-abc123..." https://api.xxx.com
$ export AWS_SECRET_KEY=AKIAxxxxxxxxxxxx
$ sshpass -p 'MyPassword' ssh user@server
```

> 这些**全部**记录在 `~/.bash_history` 里，明文。

**谁能看到？**

```bash
# 同机器其他用户（如果权限没设好）
cat /home/alice/.bash_history

# 你共享屏幕/录屏时
history    ← 全场看到

# 你 git 不小心提交了 .bash_history
# 你备份文件泄露了
# 服务器被入侵，攻击者第一个看的就是这个文件
```

---

### 🔴 危险 2：!! 展开后执行了你没预期的命令

```bash
$ rm -rf /important/data       ← 你敲了这条
$ echo "done"
$ sudo !!                      ← 你以为 !! 是 echo "done"
                               ← 实际是 rm -rf /important/data !!!
```

> `!!` 是**上一条命令**，不是"上一条你脑子里想的命令"。
> 中间插了别的命令，你就搞错了。

---

### 🔴 危险 3：!string 匹配到错误的命令

```bash
$ history | grep rm
  23  rm -rf /tmp/cache
  87  rm -rf /

$ !rm          ← 你以为会执行第 23 条
               ← 实际执行第 87 条（最近的！）
```

---

### 🔴 危险 4：脚本/日志中泄露

```bash
# 你的部署脚本 deploy.sh
mysql -u root -pP@ssw0rd < schema.sql

# 执行时
$ bash -x deploy.sh    ← -x 会打印每一行，包括密码
+ mysql -u root -pP@ssw0rd < schema.sql    ← 屏幕/日志全有
```

---

### 🔴 危险 5：共享终端 / 教学 / 录屏

```bash
$ history    ← 你只是想看看之前做了啥
             ← 但投屏/录屏里，所有历史命令一览无余
             ← 包括那条带密码的 mysql 命令
```

---

## 五、怎么防？

### 5.1 不让密码进 history

```bash
# 方法 1：命令前加空格（需要配置 HISTCONTROL=ignorespace）
$  mysql -u root -pSecret123     ← 前面一个空格，不记录
# 确认配置：
echo $HISTCONTROL    # 应包含 ignorespace 或 ignoreboth

# 方法 2：用交互式输入，别把密码写在命令行
$ mysql -u root -p
Enter password: ****              ← 这样不会记录

# 方法 3：用环境变量/配置文件
$ mysql --defaults-file=~/.my.cnf    ← 密码在文件里，不在命令行
```

### 5.2 配置 history 更安全

```bash
# ~/.bashrc

# 不记录重复命令 + 忽略空格开头的命令
export HISTCONTROL=ignoreboth

# 不记录这些命令（关键词过滤）
export HISTIGNORE="*password*:*secret*:*token*:*key*"

# 只保留最近 500 条（默认 1000）
export HISTSIZE=500
export HISTFILESIZE=500

# 退出时立即清除（激进方案）
# unset HISTFILE
```

### 5.3 手动清除

```bash
# 清除当前会话历史
history -c

# 清除历史文件
history -w
> ~/.bash_history

# 删除特定行
history -d 42    ← 删除第 42 条
```

### 5.4 权限锁死

```bash
chmod 600 ~/.bash_history
```

### 5.5 用 !! 前先看一眼

```bash
# 先确认 !! 是什么
$ echo !!        ← 只打印，不执行
$ sudo !!        ← 确认没问题再执行
```

或者用 `Ctrl+R` 搜索历史，比 `!string` 安全。

---

## 六、一张图总结

```
history  ──→  你的命令日记本（明文！）
   │
   ├── !     ──→  "调用日记本里的某条"
   ├── !!    ──→  "调用上一条"
   ├── !$    ──→  "上一条的最后一个参数"
   └── !str  ──→  "最近一条以 str 开头的"

危险：
   ├── 密码/Token 明文躺在日记本里
   ├── !! 展开的不是你以为的那条
   ├── !str 匹配到危险命令
   ├── 录屏/共享/备份/入侵 → 全泄露
   └── 日志、脚本 -x 调试 → 密码上屏
```

---

## 七、一句话

> `history` 是方便你的，`!` 和 `!!` 是帮你偷懒的。
> 但它们**不区分"普通命令"和"带密码的命令"**，
> 也不管"这条该不该被记住"。
>
> **方便和危险是同一枚硬币的两面。**
> 养成习惯：**密码永远不写在命令行里**，比什么配置都管用。
