# Linux 文本处理：Unix 三剑客与高频命令实战版

> 面向目标：Linux 脚本、Docker 部署、GitHub CI/CD、日志排查、配置处理。  
> 学习策略：先掌握高频组合，不啃大全；遇到复杂场景再补深水区。

参考依据：

- GNU grep manual: <https://www.gnu.org/software/grep/manual/>
- GNU sed manual: <https://www.gnu.org/software/sed/manual/>
- GNU awk manual: <https://www.gnu.org/software/gawk/manual/gawk.html>
- GNU coreutils manual: <https://www.gnu.org/software/coreutils/manual/>
- Linux sed manual page: <https://www.man7.org/linux/man-pages/man1/sed.1.html>

---

## 目录

- [一、文本处理的核心思路](#一文本处理的核心思路)
- [二、Unix 三剑客总览](#二unix-三剑客总览)
- [三、grep：找行](#三grep找行)
- [四、sed：改行](#四sed改行)
- [五、awk：按列处理与统计](#五awk按列处理与统计)
- [六、三剑客组合套路](#六三剑客组合套路)
- [七、最高频文本处理命令](#七最高频文本处理命令)
- [八、CI/CD 与部署实战场景](#八cicd-与部署实战场景)
- [九、安全习惯与常见坑](#九安全习惯与常见坑)
- [十、学习路线](#十学习路线)
- [十一、速查表](#十一速查表)

---

## 一、文本处理的核心思路

Linux 文本处理不是背命令，而是在做一件事：

```text
输入文本
→ 过滤
→ 替换
→ 切列
→ 排序
→ 去重
→ 统计
→ 输出结果
```

这些文本可能来自：

- 文件：`app.log`、`.env`、`compose.yaml`
- 命令输出：`docker ps`、`df -h`、`ps -ef`
- 管道：`command | grep ... | awk ...`
- 标准输入：脚本中传入的数据

CI/CD 中最常见的文本处理目标：

```text
查日志有没有 ERROR
替换 Docker 镜像 tag
从命令输出里取容器名
统计错误数量
检查磁盘空间
生成简短部署报告
从配置文件读取某个值
```

---

## 二、Unix 三剑客总览

Unix 三剑客通常指：

```text
grep
sed
awk
```

它们的分工非常清楚：

| 工具 | 一句话 | 适合做什么 |
|---|---|---|
| `grep` | 找行 | 从文件或输出中筛出匹配行 |
| `sed` | 改行 | 替换、删除、打印、批量改文本 |
| `awk` | 拆列与统计 | 按字段取值、过滤、计算、汇总 |

简单判断：

```text
我要找包含某个词的行       → grep
我要把 A 替换成 B          → sed
我要取第 1 列、第 5 列      → awk
我要按列过滤或统计         → awk
```

例子：

```bash
grep "ERROR" app.log
sed 's/dev/prod/g' .env
awk '{print $1, $5}' access.log
```

---

## 三、grep：找行

`grep` 的核心作用：**打印匹配模式的行**。

### 3.1 基本用法

```bash
grep "ERROR" app.log
```

查找包含 `ERROR` 的行。

```bash
grep "listen" nginx.conf
```

查找 nginx 配置中包含 `listen` 的行。

### 3.2 忽略大小写

```bash
grep -i "error" app.log
```

可以匹配：

```text
error
ERROR
Error
```

### 3.3 显示行号

```bash
grep -n "ERROR" app.log
```

输出类似：

```text
18:ERROR database connection failed
```

### 3.4 反向匹配

```bash
grep -v "DEBUG" app.log
```

表示排除包含 `DEBUG` 的行。

常用于过滤噪音：

```bash
docker compose logs backend | grep -v "health check"
```

### 3.5 递归搜索

```bash
grep -R "TODO" .
```

在当前目录递归查找。

更常用：

```bash
grep -Rni "password" .
```

含义：

| 选项 | 含义 |
|---|---|
| `-R` | 递归 |
| `-n` | 显示行号 |
| `-i` | 忽略大小写 |

### 3.6 正则匹配

扩展正则用 `-E`：

```bash
grep -E "ERROR|WARN|panic|fatal" app.log
```

匹配多个关键字。

### 3.7 只判断是否存在

脚本中常用 `-q` 静默模式：

```bash
if grep -q "ERROR" app.log; then
    echo "发现错误日志"
fi
```

`grep -q` 不输出内容，只通过退出码表达是否匹配。

退出码：

| 退出码 | 含义 |
|---:|---|
| `0` | 找到匹配 |
| `1` | 没找到匹配 |
| `2` | 出错，例如文件不存在 |

### 3.8 输出上下文

查看匹配行前后内容：

```bash
grep -C 3 "ERROR" app.log
```

| 选项 | 含义 |
|---|---|
| `-A 3` | after，匹配行后 3 行 |
| `-B 3` | before，匹配行前 3 行 |
| `-C 3` | context，前后各 3 行 |

### 3.9 grep 在 CI/CD 中的用法

检查日志是否出现严重错误：

```bash
if docker compose logs --tail=200 backend | grep -E "ERROR|panic|fatal"; then
    echo "部署后发现异常日志" >&2
    exit 1
fi
```

查配置是否包含生产环境变量：

```bash
grep -n "^APP_ENV=prod" .env
```

---

## 四、sed：改行

`sed` 是流编辑器，适合对文本做批量替换、删除、打印指定行。

核心模型：

```text
读取一行
→ 按 sed 命令处理
→ 默认输出处理后的行
→ 继续下一行
```

### 4.1 替换第一个匹配

```bash
sed 's/old/new/' file.txt
```

只替换每一行第一个 `old`。

### 4.2 替换每行所有匹配

```bash
sed 's/old/new/g' file.txt
```

`g` 表示 global，一行内全局替换。

### 4.3 原地修改

```bash
sed -i 's/old/new/g' file.txt
```

更安全：

```bash
sed -i.bak 's/old/new/g' file.txt
```

生成备份：

```text
file.txt.bak
```

### 4.4 路径替换用 `|`

路径里有 `/`，所以推荐用 `|` 做分隔符：

```bash
sed 's|/opt/old|/opt/new|g' app.conf
```

比这个更可读：

```bash
sed 's/\/opt\/old/\/opt\/new/g' app.conf
```

### 4.5 使用变量替换

需要 Shell 展开变量时，外层用双引号：

```bash
TAG="abc123"
sed -i "s|image: backend:.*|image: backend:$TAG|" compose.yaml
```

### 4.6 删除匹配行

```bash
sed '/DEBUG/d' app.log
```

原地删除：

```bash
sed -i '/DEBUG/d' app.log
```

### 4.7 只打印匹配行

```bash
sed -n '/ERROR/p' app.log
```

含义：

```text
-n      关闭默认输出
/ERROR/ 匹配 ERROR 行
p       打印匹配行
```

### 4.8 打印指定行

```bash
sed -n '10p' app.log
sed -n '10,20p' app.log
```

分别表示：

```text
打印第 10 行
打印第 10 到 20 行
```

### 4.9 多个 sed 命令

```bash
sed -e 's/dev/prod/g' -e '/DEBUG/d' app.conf
```

先替换，再删除。

### 4.10 sed 在 CI/CD 中的用法

替换镜像 tag：

```bash
TAG="$(git rev-parse --short HEAD)"
sed -i "s|image: ghcr.io/example/backend:.*|image: ghcr.io/example/backend:$TAG|" compose.yaml
```

替换环境：

```bash
sed -i 's|APP_ENV=dev|APP_ENV=prod|' .env
```

关闭 debug：

```bash
sed -i 's|DEBUG=true|DEBUG=false|' .env
```

---

## 五、awk：按列处理与统计

`awk` 适合处理“有列结构”的文本。

核心模型：

```text
逐行读取
→ 按分隔符拆字段
→ pattern 匹配
→ 执行 action
```

基本结构：

```bash
awk 'pattern { action }' file
```

### 5.1 awk 字段

默认按空白字符分隔。

| 写法 | 含义 |
|---|---|
| `$0` | 当前整行 |
| `$1` | 第 1 列 |
| `$2` | 第 2 列 |
| `$NF` | 最后一列 |
| `NR` | 当前行号 |
| `NF` | 当前行字段数 |

### 5.2 打印指定列

```bash
awk '{print $1}' file.txt
awk '{print $1, $3}' file.txt
```

### 5.3 指定分隔符

```bash
awk -F: '{print $1}' /etc/passwd
```

取用户名。

```bash
awk -F= '{print $2}' .env
```

取等号右侧。

### 5.4 按列过滤

```bash
awk '$3 > 80 {print $0}' data.txt
```

第 3 列大于 80 时打印整行。

### 5.5 文本匹配

```bash
awk '/ERROR/ {print $0}' app.log
```

匹配包含 `ERROR` 的行。

### 5.6 计数

```bash
awk '/ERROR/ {count++} END {print count+0}' app.log
```

`count+0` 可以避免没有匹配时输出空值。

### 5.7 求和

```bash
awk '{sum += $1} END {print sum}' numbers.txt
```

### 5.8 BEGIN 和 END

```bash
awk 'BEGIN {print "start"} {print $1} END {print "done"}' file.txt
```

执行顺序：

```text
BEGIN：读输入前执行
中间规则：每行执行
END：读完后执行
```

### 5.9 awk 在 CI/CD 中的用法

检查磁盘超过 80%：

```bash
df -h | awk 'NR > 1 && $5+0 > 80 {print $0}'
```

从日志中统计错误：

```bash
docker compose logs --tail=500 backend | awk '/ERROR|panic|fatal/ {count++} END {print count+0}'
```

从 `/etc/passwd` 取用户名和登录 Shell：

```bash
awk -F: '{print $1, $7}' /etc/passwd
```

---

## 六、三剑客组合套路

### 6.1 grep + awk

先筛行，再取列：

```bash
grep "ERROR" app.log | awk '{print $1, $2, $NF}'
```

含义：

```text
筛出 ERROR 行
打印第 1 列、第 2 列、最后一列
```

### 6.2 grep + sed

先筛行，再替换：

```bash
grep "image:" compose.yaml | sed 's|image: ||'
```

### 6.3 sed + awk

先清理文本，再按列处理：

```bash
sed '/^\s*#/d' app.conf | awk -F= '{print $1, $2}'
```

含义：

```text
删除注释行
按 = 分列
打印 key 和 value
```

### 6.4 grep + sort + uniq

统计错误类型：

```bash
grep "ERROR" app.log | awk '{print $NF}' | sort | uniq -c | sort -nr
```

含义：

```text
找 ERROR 行
取最后一列
排序
统计重复次数
按次数倒序
```

### 6.5 tail + grep

只查最近日志：

```bash
tail -n 200 app.log | grep -E "ERROR|WARN|panic"
```

部署后检查很常用。

---

## 七、最高频文本处理命令

### 7.1 `cat`：输出文件内容

```bash
cat file.txt
cat a.txt b.txt > all.txt
```

适合短文件。长文件用 `less`。

### 7.2 `less`：分页查看

```bash
less app.log
```

常用操作：

| 按键 | 作用 |
|---|---|
| `q` | 退出 |
| `/keyword` | 向下搜索 |
| `n` | 下一个匹配 |
| `N` | 上一个匹配 |
| `G` | 到文件末尾 |
| `g` | 到文件开头 |

### 7.3 `head`：看开头

```bash
head file.txt
head -n 20 file.txt
```

### 7.4 `tail`：看结尾与实时日志

```bash
tail file.txt
tail -n 100 app.log
tail -f app.log
```

Docker 场景：

```bash
docker compose logs -f backend
docker compose logs --tail=100 backend
```

### 7.5 `wc`：统计行数、字数、字节数

```bash
wc -l app.log
wc -c file.txt
```

统计错误行数：

```bash
grep "ERROR" app.log | wc -l
```

### 7.6 `sort`：排序

```bash
sort names.txt
sort -n numbers.txt
sort -r names.txt
```

| 选项 | 含义 |
|---|---|
| `-n` | 按数字排序 |
| `-r` | 倒序 |
| `-k` | 按指定列排序 |

按第 2 列数字排序：

```bash
sort -k2,2n data.txt
```

### 7.7 `uniq`：去重

`uniq` 只处理相邻重复行，所以通常先 `sort`。

```bash
sort names.txt | uniq
sort names.txt | uniq -c
```

统计频率：

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -nr
```

### 7.8 `cut`：按分隔符切列

```bash
cut -d: -f1 /etc/passwd
cut -d= -f2 .env
```

适合简单切列。复杂过滤和统计用 `awk`。

### 7.9 `tr`：字符替换、删除、压缩

小写转大写：

```bash
echo "hello" | tr 'a-z' 'A-Z'
```

把空格换成换行：

```bash
echo "a b c" | tr ' ' '\n'
```

删除回车符，常用于处理 Windows 文本：

```bash
tr -d '\r' < win.txt > unix.txt
```

压缩连续空格：

```bash
echo "a    b     c" | tr -s ' '
```

### 7.10 `tee`：一边显示，一边写文件

```bash
command | tee output.log
command | tee -a output.log
```

CI/CD 中保存部署日志：

```bash
./deploy.sh 2>&1 | tee deploy.log
```

### 7.11 `xargs`：把输入变成命令参数

```bash
cat files.txt | xargs rm
```

更安全处理文件名：

```bash
find . -name "*.log" -print0 | xargs -0 ls -lh
```

注意：删除类操作要非常谨慎，先用 `ls` 预览。

### 7.12 `diff`：比较文件差异

```bash
diff old.conf new.conf
diff -u old.conf new.conf
```

配置修改前后很有用：

```bash
cp .env .env.bak
sed -i 's|APP_ENV=dev|APP_ENV=prod|' .env
diff -u .env.bak .env
```

### 7.13 `comm`：比较两个已排序文件

```bash
comm file1.txt file2.txt
```

前提：两个文件都已排序。

常用场景：

```bash
comm -23 old.txt new.txt
```

显示只在 `old.txt` 中存在的行。

### 7.14 `paste`：按列合并文件

```bash
paste names.txt scores.txt
```

可以把两个文件并排列起来。

### 7.15 `nl`：带行号输出

```bash
nl file.txt
```

类似：

```bash
cat -n file.txt
```

---

## 八、CI/CD 与部署实战场景

### 8.1 部署后检查最近日志

```bash
docker compose logs --tail=200 backend | grep -E "ERROR|panic|fatal"
```

脚本中：

```bash
if docker compose logs --tail=200 backend | grep -E "ERROR|panic|fatal"; then
    echo "部署后发现异常日志" >&2
    exit 1
fi
```

### 8.2 替换 Docker 镜像 tag

```bash
TAG="$(git rev-parse --short HEAD)"
sed -i.bak "s|image: ghcr.io/example/backend:.*|image: ghcr.io/example/backend:$TAG|" compose.yaml
```

检查变更：

```bash
diff -u compose.yaml.bak compose.yaml
```

### 8.3 统计错误数量

```bash
docker compose logs --tail=500 backend |
awk '/ERROR|panic|fatal/ {count++} END {print count+0}'
```

### 8.4 检查磁盘空间

```bash
df -h | awk 'NR > 1 && $5+0 > 80 {print "磁盘使用率过高:", $0}'
```

超过 90% 时退出：

```bash
if df -h | awk 'NR > 1 && $5+0 > 90 {bad=1} END {exit bad ? 0 : 1}'; then
    echo "磁盘空间不足" >&2
    exit 1
fi
```

### 8.5 统计访问 IP

假设 nginx access log 第 1 列是 IP：

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -nr | head
```

### 8.6 从 `.env` 读取简单值

简单场景：

```bash
grep '^APP_PORT=' .env | cut -d= -f2-
```

awk 写法：

```bash
awk -F= '$1 == "APP_PORT" {print $2}' .env
```

更推荐在可信 `.env` 中：

```bash
set -a
source .env
set +a
echo "$APP_PORT"
```

### 8.7 生成部署摘要

```bash
{
    echo "deploy time: $(date '+%F %T')"
    echo "git commit: $(git rev-parse --short HEAD)"
    echo "containers:"
    docker ps --format '{{.Names}} {{.Image}} {{.Status}}'
} | tee deploy-summary.txt
```

注意：Docker 自带 `--format` 时，优先用它，少用 `awk` 硬切列。

### 8.8 清理空行和注释

```bash
sed '/^\s*#/d; /^\s*$/d' app.conf
```

含义：

```text
删除注释行
删除空行
```

---

## 九、安全习惯与常见坑

### 9.1 修改文件前先预览

先这样：

```bash
sed 's|dev|prod|g' .env
```

确认后再：

```bash
sed -i.bak 's|dev|prod|g' .env
```

### 9.2 `uniq` 前通常要 `sort`

错误理解：

```bash
uniq file.txt
```

`uniq` 只去掉相邻重复行。更常见：

```bash
sort file.txt | uniq
```

### 9.3 管道里的退出码

开启：

```bash
set -euo pipefail
```

后，管道中任何命令失败都可能让整个脚本失败。

例如：

```bash
grep "ERROR" app.log | wc -l
```

如果没有 `ERROR`，`grep` 返回 `1`。在 `pipefail` 下要注意。

可以写：

```bash
grep "ERROR" app.log | wc -l || true
```

或者用 awk：

```bash
awk '/ERROR/ {count++} END {print count+0}' app.log
```

### 9.4 文件名有空格时小心 xargs

不安全：

```bash
find . -name "*.log" | xargs rm
```

更稳：

```bash
find . -name "*.log" -print0 | xargs -0 rm
```

删除前最好预览：

```bash
find . -name "*.log" -print0 | xargs -0 ls -lh
```

### 9.5 不要用文本工具硬改复杂 JSON/YAML

简单替换可以用 `sed`。

但复杂 JSON/YAML 推荐专用工具：

| 文件类型 | 推荐工具 |
|---|---|
| JSON | `jq` |
| YAML | `yq` |
| Docker 输出 | `docker --format` |
| Kubernetes | `kubectl -o jsonpath` 或 `kubectl -o custom-columns` |

---

## 十、学习路线

### 第 1 阶段：先会看日志

掌握：

```bash
cat
less
head
tail
grep
wc
```

练习：

```bash
tail -n 100 app.log
grep -n "ERROR" app.log
grep -C 3 "panic" app.log
grep "ERROR" app.log | wc -l
```

### 第 2 阶段：学会改配置

掌握：

```bash
sed
diff
tee
```

练习：

```bash
cp .env .env.bak
sed -i 's|APP_ENV=dev|APP_ENV=prod|' .env
diff -u .env.bak .env
```

### 第 3 阶段：学会按列处理

掌握：

```bash
awk
cut
sort
uniq
```

练习：

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -nr | head
df -h | awk 'NR > 1 {print $5, $6}'
cut -d: -f1 /etc/passwd
```

### 第 4 阶段：组合到 CI/CD

练习：

```bash
TAG="$(git rev-parse --short HEAD)"
sed -i.bak "s|image: backend:.*|image: backend:$TAG|" compose.yaml
docker compose up -d
docker compose logs --tail=200 backend | grep -E "ERROR|panic|fatal" || true
```

---

## 十一、速查表

### 11.1 三剑客

| 目标 | 命令 |
|---|---|
| 查找匹配行 | `grep "ERROR" app.log` |
| 忽略大小写 | `grep -i "error" app.log` |
| 显示行号 | `grep -n "ERROR" app.log` |
| 多模式匹配 | `grep -E "ERROR|WARN" app.log` |
| 静默判断 | `grep -q "ERROR" app.log` |
| 替换文本 | `sed 's/old/new/g' file` |
| 原地替换 | `sed -i.bak 's/old/new/g' file` |
| 删除匹配行 | `sed '/DEBUG/d' file` |
| 打印匹配行 | `sed -n '/ERROR/p' file` |
| 打印第 10 行 | `sed -n '10p' file` |
| 打印第 1 列 | `awk '{print $1}' file` |
| 指定分隔符 | `awk -F: '{print $1}' /etc/passwd` |
| 按列过滤 | `awk '$3 > 80 {print $0}' file` |
| 计数 | `awk '/ERROR/ {c++} END {print c+0}' file` |
| 求和 | `awk '{sum += $1} END {print sum}' file` |

### 11.2 高频命令

| 目标 | 命令 |
|---|---|
| 看短文件 | `cat file` |
| 分页查看 | `less file` |
| 看前 20 行 | `head -n 20 file` |
| 看后 100 行 | `tail -n 100 file` |
| 实时日志 | `tail -f app.log` |
| 统计行数 | `wc -l file` |
| 排序 | `sort file` |
| 数字排序 | `sort -n file` |
| 去重计数 | `sort file | uniq -c` |
| 切冒号第 1 列 | `cut -d: -f1 file` |
| 小写转大写 | `tr 'a-z' 'A-Z'` |
| 保存并显示输出 | `command | tee output.log` |
| 比较文件 | `diff -u old new` |
| 输入转参数 | `xargs` |

---

## 最后总结

你的 Linux 文本处理学习顺序可以压缩成这样：

```text
第一层：grep / tail / less / wc
第二层：sed 替换配置
第三层：awk 取列和统计
第四层：sort / uniq / cut / tr / tee / xargs / diff
第五层：jq / yq 处理 JSON/YAML
```

其中当前最该熟的是：

```text
grep：找日志
sed：改配置
awk：取列统计
tail：看最近日志
sort + uniq：统计频率
tee：保存部署输出
diff：检查修改前后
```

这套组合已经足够支撑你写出第一版靠谱的 CI/CD 部署脚本。
