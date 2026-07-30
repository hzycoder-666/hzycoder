# sed 与 awk：面向 CI/CD 的现代教学够用版

> 目标：不把 `sed` / `awk` 学成一门大课，而是先掌握部署脚本、日志排查、Docker 输出处理、配置替换中最常用的部分。以后遇到复杂文本处理，再逐步深入。

参考依据：

- GNU sed manual: <https://www.gnu.org/software/sed/manual/>
- GNU awk manual: <https://www.gnu.org/software/gawk/manual/gawk.html>

---

## 目录

- [一、先给结论：现在该学多少](#一先给结论现在该学多少)
- [二、grep、sed、awk 的分工](#二grepsedawk-的分工)
- [三、sed 核心模型](#三sed-核心模型)
- [四、sed 够用语法](#四sed-够用语法)
- [五、awk 核心模型](#五awk-核心模型)
- [六、awk 够用语法](#六awk-够用语法)
- [七、CI/CD 高频场景](#七cicd-高频场景)
- [八、常见坑与安全写法](#八常见坑与安全写法)
- [九、练习路线](#九练习路线)
- [十、速查表](#十速查表)

---

## 一、先给结论：现在该学多少

针对你的目标：**GitHub CI/CD + 自己的 Linux 服务器 + Docker + 前端 Node + 后端 Go**。

现在不需要系统啃完整 `sed` / `awk`。你只需要学“部署够用版”：

```text
sed：会替换、删除、打印、原地改配置
awk：会取列、过滤、统计、处理命令输出
```

优先级：

```text
grep / 管道 / 重定向 / 退出码
→ sed 基础替换
→ awk 基础取列
→ Docker / SSH / GitHub Actions 实战中反复用
→ 再补正则、复杂 awk 脚本
```

一句话：

> `sed` 是“改文本的小刀”，`awk` 是“按列处理和统计的小表格工具”。

---

## 二、grep、sed、awk 的分工

很多初学者会混淆这三个工具。先按用途记：

| 工具 | 核心能力 | 典型用途 |
|---|---|---|
| `grep` | 找行 | 找日志、过滤包含关键字的行 |
| `sed` | 改行 | 替换配置、删除行、打印指定行 |
| `awk` | 拆列、计算、统计 | 从命令输出中取字段，做简单报表 |

### 2.1 什么时候用 grep

```bash
grep "ERROR" app.log
grep -n "listen" nginx.conf
```

只想“找出来”，优先用 `grep`。

### 2.2 什么时候用 sed

```bash
sed 's/old/new/g' file.txt
sed -i 's/8080/9090/g' app.conf
```

想“替换、删除、改文本”，用 `sed`。

### 2.3 什么时候用 awk

```bash
awk '{print $1}' access.log
awk -F: '{print $1}' /etc/passwd
```

想“按列取值、按列过滤、做统计”，用 `awk`。

---

## 三、sed 核心模型

`sed` 是 stream editor，流编辑器。

它的工作方式可以先简单理解为：

```text
读取一行
→ 按规则处理这一行
→ 默认把处理后的行输出
→ 继续下一行
```

例如：

```bash
sed 's/dev/prod/g' config.txt
```

含义：

```text
逐行读取 config.txt
把每行中的 dev 替换成 prod
把结果输出到终端
原文件默认不变
```

### 3.1 sed 默认不改原文件

```bash
sed 's/old/new/g' file.txt
```

这只会把结果输出到标准输出，不会修改 `file.txt`。

### 3.2 原地修改用 `-i`

```bash
sed -i 's/old/new/g' file.txt
```

这会直接修改文件。

更安全的方式是先备份：

```bash
sed -i.bak 's/old/new/g' file.txt
```

会生成：

```text
file.txt
file.txt.bak
```

---

## 四、sed 够用语法

### 4.1 替换第一个匹配

```bash
sed 's/old/new/' file.txt
```

只替换每一行的第一个 `old`。

### 4.2 替换每一行所有匹配

```bash
sed 's/old/new/g' file.txt
```

`g` 表示 global，即一行内全局替换。

### 4.3 使用其他分隔符

路径替换时，不建议用 `/` 作为分隔符，因为路径里也有 `/`。

不舒服：

```bash
sed 's/\/opt\/old/\/opt\/new/g' file.txt
```

推荐：

```bash
sed 's|/opt/old|/opt/new|g' file.txt
```

`sed` 的 `s` 命令分隔符不一定必须是 `/`，常用 `|`、`#`。

### 4.4 原地替换配置

```bash
sed -i 's|APP_ENV=dev|APP_ENV=prod|' .env
```

### 4.5 用变量替换

变量要展开时，外层用双引号：

```bash
TAG="abc123"
sed -i "s|image: backend:.*|image: backend:$TAG|" compose.yaml
```

### 4.6 删除匹配行

```bash
sed '/debug/d' app.conf
```

原地删除：

```bash
sed -i '/debug/d' app.conf
```

### 4.7 打印匹配行

默认 `sed` 会输出所有行，所以只打印匹配行时要配合 `-n`：

```bash
sed -n '/ERROR/p' app.log
```

含义：

```text
-n：关闭默认输出
/ERROR/：匹配包含 ERROR 的行
p：打印匹配行
```

### 4.8 打印指定行

```bash
sed -n '10p' app.log
```

打印第 10 行。

```bash
sed -n '10,20p' app.log
```

打印第 10 到 20 行。

### 4.9 多个 sed 命令

```bash
sed -e 's/dev/prod/g' -e '/debug/d' app.conf
```

含义：

```text
先把 dev 替换为 prod
再删除包含 debug 的行
```

### 4.10 sed 在部署中的典型用法

替换镜像 tag：

```bash
TAG="$(git rev-parse --short HEAD)"
sed -i "s|image: ghcr.io/my-org/backend:.*|image: ghcr.io/my-org/backend:$TAG|" compose.yaml
```

替换端口：

```bash
sed -i 's|APP_PORT=8080|APP_PORT=9090|' .env
```

临时关闭 debug：

```bash
sed -i 's|DEBUG=true|DEBUG=false|' .env
```

---

## 五、awk 核心模型

`awk` 的核心是：

```text
一行一行读输入
→ 把每行按分隔符拆成字段
→ 如果匹配条件，就执行动作
```

基本结构：

```bash
awk 'pattern { action }' file
```

最常见的是省略 `pattern`，对每一行执行动作：

```bash
awk '{print $1}' file.txt
```

### 5.1 awk 的字段

默认按空白字符分隔：

```text
root     123     running
```

在 awk 中：

| 写法 | 含义 |
|---|---|
| `$0` | 整行 |
| `$1` | 第 1 列 |
| `$2` | 第 2 列 |
| `$3` | 第 3 列 |
| `NF` | 当前行字段数量 |
| `NR` | 当前处理到第几行 |

示例：

```bash
awk '{print $1, $3}' file.txt
```

---

## 六、awk 够用语法

### 6.1 打印整行

```bash
awk '{print $0}' file.txt
```

这和直接 `cat file.txt` 类似，但后面可以加条件和处理逻辑。

### 6.2 打印指定列

```bash
awk '{print $1}' file.txt
awk '{print $1, $2}' file.txt
```

### 6.3 指定分隔符

处理 `/etc/passwd` 这类冒号分隔文件：

```bash
awk -F: '{print $1}' /etc/passwd
```

含义：

```text
-F:    使用 : 作为字段分隔符
$1     打印第 1 列，也就是用户名
```

### 6.4 按条件过滤

```bash
awk '$3 > 80 {print $0}' data.txt
```

第 3 列大于 80 时，打印整行。

### 6.5 匹配文本

```bash
awk '/ERROR/ {print $0}' app.log
```

等价于类似：

```bash
grep "ERROR" app.log
```

但 `awk` 可以进一步取列或统计。

### 6.6 统计求和

```bash
awk '{sum += $1} END {print sum}' numbers.txt
```

解释：

```text
每读一行，把第 1 列加到 sum
END 表示所有行处理完之后执行
最后打印 sum
```

### 6.7 计数

统计日志中 ERROR 行数：

```bash
awk '/ERROR/ {count++} END {print count}' app.log
```

### 6.8 BEGIN 和 END

```bash
awk 'BEGIN {print "start"} {print $1} END {print "done"}' file.txt
```

执行顺序：

```text
BEGIN：读文件前执行
中间动作：每行执行
END：读完后执行
```

### 6.9 awk 在部署中的典型用法

提取磁盘使用率超过 80% 的分区：

```bash
df -h | awk 'NR > 1 && $5+0 > 80 {print $0}'
```

取容器 ID 和镜像：

```bash
docker ps | awk 'NR > 1 {print $1, $2}'
```

统计 ERROR 数量：

```bash
awk '/ERROR/ {count++} END {print count+0}' app.log
```

---

## 七、CI/CD 高频场景

### 7.1 修改 Docker Compose 镜像 tag

文件：`compose.yaml`

```yaml
services:
  backend:
    image: ghcr.io/example/backend:old
```

脚本：

```bash
#!/usr/bin/env bash
set -euo pipefail

TAG="${1:?usage: $0 <tag>}"

sed -i "s|image: ghcr.io/example/backend:.*|image: ghcr.io/example/backend:$TAG|" compose.yaml
```

### 7.2 从 Git SHA 生成版本号

```bash
TAG="$(git rev-parse --short HEAD)"
echo "$TAG"
```

如果要写入 `.env`：

```bash
sed -i "s|APP_VERSION=.*|APP_VERSION=$TAG|" .env
```

### 7.3 检查部署后日志是否有错误

```bash
docker compose logs --tail=200 backend | awk '/ERROR|panic|fatal/ {print}'
```

如果要失败退出：

```bash
if docker compose logs --tail=200 backend | grep -E 'ERROR|panic|fatal'; then
    echo "发现错误日志" >&2
    exit 1
fi
```

这里用 `grep` 更直接。不是所有事情都要用 `awk`。

### 7.4 检查磁盘空间

```bash
df -h | awk 'NR > 1 && $5+0 > 80 {print "磁盘使用率过高:", $0}'
```

严格一点，超过 90% 直接失败：

```bash
if df -h | awk 'NR > 1 && $5+0 > 90 {found=1} END {exit found ? 0 : 1}'; then
    echo "磁盘使用率超过 90%" >&2
    exit 1
fi
```

### 7.5 从 `.env` 中读取变量

如果只是简单 `KEY=value`，可以用 `grep + cut`：

```bash
APP_PORT=$(grep '^APP_PORT=' .env | cut -d= -f2-)
```

也可以用 `awk`：

```bash
APP_PORT=$(awk -F= '$1 == "APP_PORT" {print $2}' .env)
```

注意：复杂 `.env` 可能有引号、空格、转义，别用简单文本命令硬解析。部署脚本里更推荐直接：

```bash
set -a
source .env
set +a
```

前提是 `.env` 内容可信且符合 Shell 语法。

### 7.6 从 nginx 配置中查看监听端口

```bash
sed -n '/listen/p' nginx.conf
```

或者去掉注释行：

```bash
sed '/^\s*#/d' nginx.conf | sed -n '/listen/p'
```

### 7.7 处理 curl 返回结果

健康检查：

```bash
status=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/health)

if [ "$status" != "200" ]; then
    echo "health check failed: $status" >&2
    exit 1
fi
```

这个场景不需要 `sed` 或 `awk`，`curl` 自带格式化能力更好。

---

## 八、常见坑与安全写法

### 8.1 不要一开始就 `sed -i`

先预览：

```bash
sed 's|old|new|g' file.txt
```

确认无误后再原地修改：

```bash
sed -i.bak 's|old|new|g' file.txt
```

### 8.2 变量替换时注意引号

需要 Shell 展开变量：

```bash
sed -i "s|APP_VERSION=.*|APP_VERSION=$TAG|" .env
```

不需要变量展开：

```bash
sed -i 's|DEBUG=true|DEBUG=false|' .env
```

### 8.3 替换内容里有特殊字符要小心

如果变量中含有 `&`，`sed` 替换时 `&` 代表“匹配到的原文本”，可能导致意外。

例如：

```bash
VALUE="a&b"
```

复杂场景建议不要用 `sed` 硬替 JSON/YAML。优先使用专用工具：

| 文件类型 | 推荐工具 |
|---|---|
| JSON | `jq` |
| YAML | `yq` |
| env | `source` 或专用 env 管理 |
| Docker 输出 | `docker --format` |

### 8.4 awk 字段默认按空白分隔

```bash
awk '{print $1}' file.txt
```

默认会把连续空格、Tab 当作分隔符。

如果文件是冒号、逗号、等号分隔，要显式指定：

```bash
awk -F: '{print $1}' /etc/passwd
awk -F, '{print $2}' data.csv
awk -F= '{print $2}' .env
```

### 8.5 Docker 很多场景不需要 awk

与其：

```bash
docker ps | awk 'NR > 1 {print $1}'
```

不如：

```bash
docker ps --format '{{.ID}}'
```

与其：

```bash
docker ps | awk 'NR > 1 {print $2}'
```

不如：

```bash
docker ps --format '{{.Image}}'
```

能用命令自带格式化时，优先用自带格式化。

### 8.6 管道中的退出码要注意

如果脚本开启：

```bash
set -euo pipefail
```

管道中任何一段失败都可能让整个管道失败。

例如：

```bash
grep "ERROR" app.log | awk '{print $0}'
```

如果没有匹配到，`grep` 返回 `1`，在 `pipefail` 下可能导致脚本退出。

可按需求处理：

```bash
grep "ERROR" app.log | awk '{print $0}' || true
```

---

## 九、练习路线

### 第 1 阶段：sed 替换够用

练这些：

```bash
sed 's/dev/prod/' file.txt
sed 's/dev/prod/g' file.txt
sed -i.bak 's|8080|9090|g' app.conf
sed -n '/ERROR/p' app.log
sed '/debug/d' app.conf
```

目标：

```text
能看懂部署脚本里的 sed
能安全替换配置
知道 -i 前先预览
```

### 第 2 阶段：awk 取列够用

练这些：

```bash
awk '{print $1}' file.txt
awk '{print $1, $3}' file.txt
awk -F: '{print $1}' /etc/passwd
awk '$3 > 80 {print $0}' data.txt
awk '{sum += $1} END {print sum}' numbers.txt
```

目标：

```text
能从命令输出中取列
能按某列过滤
能做简单计数和求和
```

### 第 3 阶段：CI/CD 实战

练这 5 个任务：

```bash
# 1. 替换 compose.yaml 中的镜像 tag
TAG=abc123
sed -i.bak "s|image: backend:.*|image: backend:$TAG|" compose.yaml
```

```bash
# 2. 找最近 200 行错误日志
tail -n 200 app.log | sed -n '/ERROR/p'
```

```bash
# 3. 统计 ERROR 数量
awk '/ERROR/ {count++} END {print count+0}' app.log
```

```bash
# 4. 找磁盘超过 80% 的行
df -h | awk 'NR > 1 && $5+0 > 80 {print $0}'
```

```bash
# 5. 从 /etc/passwd 取用户名和 shell
awk -F: '{print $1, $7}' /etc/passwd
```

### 第 4 阶段：以后再补

暂时不用急：

```text
sed 高级 hold space
sed 多行处理
awk 自定义函数
awk 多维数组
awk 大型脚本
复杂正则优化
```

这些等你开始处理复杂日志、生成报表、迁移大量配置时再学。

---

## 十、速查表

### 10.1 sed 速查

| 目标 | 命令 |
|---|---|
| 替换每行第一个 | `sed 's/old/new/' file` |
| 替换每行全部 | `sed 's/old/new/g' file` |
| 原地替换 | `sed -i 's/old/new/g' file` |
| 原地替换并备份 | `sed -i.bak 's/old/new/g' file` |
| 使用路径友好分隔符 | `sed 's|/old/path|/new/path|g' file` |
| 删除匹配行 | `sed '/pattern/d' file` |
| 只打印匹配行 | `sed -n '/pattern/p' file` |
| 打印第 10 行 | `sed -n '10p' file` |
| 打印 10 到 20 行 | `sed -n '10,20p' file` |
| 多个命令 | `sed -e 's/a/b/g' -e '/debug/d' file` |

### 10.2 awk 速查

| 目标 | 命令 |
|---|---|
| 打印整行 | `awk '{print $0}' file` |
| 打印第 1 列 | `awk '{print $1}' file` |
| 打印第 1、3 列 | `awk '{print $1, $3}' file` |
| 指定冒号分隔 | `awk -F: '{print $1}' file` |
| 打印行号 | `awk '{print NR, $0}' file` |
| 打印字段数 | `awk '{print NF, $0}' file` |
| 条件过滤 | `awk '$3 > 80 {print $0}' file` |
| 匹配文本 | `awk '/ERROR/ {print $0}' file` |
| 计数 | `awk '/ERROR/ {c++} END {print c+0}' file` |
| 求和 | `awk '{sum += $1} END {print sum}' file` |

---

## 最后总结

对你的 CI/CD 目标来说：

```text
sed：重点掌握替换配置、改镜像 tag、删行、打印匹配行
awk：重点掌握取列、按列过滤、简单统计
```

不要把它们当作当前主线。你的主线仍然是：

```text
Bash 脚本结构
→ SSH
→ Docker Compose
→ GitHub Actions
→ 部署脚本
→ 日志和健康检查
```

`sed` 和 `awk` 是你部署工具箱里的两把小刀。先会用在关键地方，就已经很够用了。
