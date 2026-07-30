# Bash 参数展开与通配符（Glob）技术文档

> 来源：`Bash 参数展开与通配符（Glob）技术文档.txt` · 整理序号：13

## 目录

- 1. 概述
  - 1.1 执行流程
  - 1.2 验证方法
- 2. 路径名展开（通配符 / Globbing）
  - 2.1 定义
  - 2.2 通配符一览
  - 2.3 使用示例
  - 2.4 重要规则
  - 2.5 无匹配时的行为
  - 2.6 扩展通配符（extglob）
- 3. 花括号展开（Brace Expansion）
  - 3.1 定义
  - 3.2 语法
  - 3.3 示例
  - 3.4 与通配符的区别
- 4. 波浪号展开（Tilde Expansion）
  - 4.1 语法
  - 4.2 示例

---

---

## 1. 概述

当用户在 Bash 中输入一条命令并按下回车后，Bash **不会**将原始字符串直接传递给目标程序。在命令实际执行之前，Bash 会对命令行进行一系列**展开（Expansion）** 处理，将特殊语法替换为最终的字面值，然后再将处理后的参数列表传递给目标命令。

### 1.1 执行流程

```
用户输入
  │
  ▼
┌────────────────────────────────┐
│  Bash 解析与展开（按顺序执行）    │
│                                │
│  ① 花括号展开  Brace Expansion │
│  ② 波浪号展开  Tilde Expansion │
│  ③ 参数/变量展开 Parameter Exp. │
│  ④ 命令替换   Command Subst.   │
│  ⑤ 算术展开   Arithmetic Exp.  │
│  ⑥ 单词拆分   Word Splitting   │
│  ⑦ 路径名展开（通配符）Pathname │
│  ⑧ 引号移除   Quote Removal    │
└────────────────────────────────┘
  │
  ▼
目标命令接收最终参数列表
```

> **核心原则：** 命令（如 `mv`、`rm`、`cp`、`ls`）接收到的永远是展开**之后**的纯文本参数。命令本身不知道、也不处理 `*`、`~`、`$VAR` 等语法。这些全部由 Bash 在调用命令之前完成。

### 1.2 验证方法

使用 `echo` 命令观察 Bash 展开后的实际结果：

```bash
$ echo *.txt
a.txt b.txt c.txt          # Bash 展开后传给 echo 的内容

$ echo ~
/home/username             # 波浪号已被展开

$ echo $HOME
/home/username             # 变量已被展开
```

---

## 2. 路径名展开（通配符 / Globbing）

### 2.1 定义

路径名展开（Pathname Expansion），又称 **Globbing**，是 Bash 将包含通配符的字符串匹配为**当前文件系统中实际存在的文件/目录名列表**的过程。

### 2.2 通配符一览

| 通配符 | 名称 | 匹配规则 | 示例 | 匹配结果 |
|:---:|------|------|------|------|
| `*` | 星号 | 匹配**零个或多个**任意字符（不含 `/`） | `*.txt` | 当前目录下所有 `.txt` 文件 |
| `?` | 问号 | 匹配**恰好一个**任意字符 | `file?.log` | `file1.log`、`fileA.log`（不匹配 `file10.log`） |
| `[...]` | 字符类 | 匹配括号内**任意一个**字符 | `file[123].txt` | `file1.txt`、`file2.txt`、`file3.txt` |
| `[a-z]` | 范围 | 匹配指定**范围内**的一个字符 | `file[1-5].log` | `file1.log` 至 `file5.log` |
| `[!...]` 或 `[^...]` | 取反 | 匹配**不在**括号内的一个字符 | `file[!1].txt` | 除 `file1.txt` 外的 `fileX.txt` |

### 2.3 使用示例

```bash
# 星号：匹配所有 .conf 文件
ls /etc/*.conf

# 问号：匹配恰好一个字符的差异
rm file?.tmp              # 匹配 file1.tmp、fileA.tmp，不匹配 file10.tmp

# 字符类：匹配指定集合
cp data[ABC].csv backup/  # 复制 dataA.csv、dataB.csv、dataC.csv

# 范围：匹配数字 1-9
mv log[1-9].txt archive/

# 取反：匹配非数字开头的文件
ls [!0-9]*.txt

# 组合使用
rm -f /tmp/build_[a-z][0-9]?.log
```

### 2.4 重要规则

| 规则 | 说明 |
|------|------|
| **必须匹配到实际文件** | 若 `*.xyz` 无匹配文件，Bash 默认将 `*.xyz` **原样传递**（不展开） |
| **不匹配隐藏文件** | `*` 默认不匹配以 `.` 开头的文件（如 `.bashrc`），需显式写 `.*` |
| **不跨越 `/`** | `*` 不匹配路径分隔符，`/tmp/*.txt` 不会递归进入子目录 |
| **与命令无关** | 通配符由 Bash 处理，`ls`、`rm`、`mv`、`cp`、`cat` 等任何命令均可使用 |

### 2.5 无匹配时的行为

```bash
$ echo *.nonexistent
*.nonexistent              # 无匹配 → 原样传递（Bash 默认行为）
```

可通过 `shopt` 修改此行为：

```bash
shopt -s failglob    # 无匹配时报错，命令不执行
shopt -s nullglob    # 无匹配时展开为空（即删除该参数）
```

### 2.6 扩展通配符（extglob）

需先启用：`shopt -s extglob`

| 模式 | 含义 | 等价正则 |
|------|------|------|
| `?(pattern)` | 零次或一次 | `pattern?` |
| `*(pattern)` | 零次或多次 | `pattern*` |
| `+(pattern)` | 一次或多次 | `pattern+` |
| `@(p1\|p2)` | 恰好一次（p1 或 p2） | `(p1\|p2)` |
| `!(pattern)` | 不匹配 pattern | 取反 |

```bash
shopt -s extglob
rm !(*.txt)              # 删除除 .txt 以外的所有文件
ls @(*.jpg|*.png)        # 列出所有 jpg 和 png
```

---

## 3. 花括号展开（Brace Expansion）

### 3.1 定义

花括号展开由 Bash 生成**任意字符串组合**，**不要求文件系统中存在对应文件**。

### 3.2 语法

| 语法 | 展开结果 | 说明 |
|------|------|------|
| `{a,b,c}` | `a b c` | 逗号分隔的列表 |
| `{1..5}` | `1 2 3 4 5` | 数字序列 |
| `{a..f}` | `a b c d e f` | 字母序列 |
| `{1..10..2}` | `1 3 5 7 9` | 带步长的序列 |
| `pre{a,b}post` | `preapost prebpost` | 前缀 + 花括号 + 后缀 |

### 3.3 示例

```bash
# 批量创建目录
mkdir project/{src,docs,test,build}

# 备份文件
cp config.yaml config.{yaml,bak}
# 等价于：cp config.yaml config.yaml.bak  ← 注意这里实际是 cp config.yaml config.bak

# 批量重命名后缀
mv file.{txt,md}
# 等价于：mv file.txt file.md

# 数字序列
echo {1..10}
# 输出：1 2 3 4 5 6 7 8 9 10

# 嵌套
echo {a,b}{1,2}
# 输出：a1 a2 b1 b2
```

### 3.4 与通配符的区别

| 特性 | 花括号 `{a,b}` | 通配符 `*` `?` `[...]` |
|------|------|------|
| 是否要求文件存在 | **否**，纯字符串生成 | **是**，必须匹配实际文件 |
| 展开阶段 | 第 ① 步（最先） | 第 ⑦ 步（最后） |
| 用途 | 生成任意字符串组合 | 匹配已有文件名 |

---

## 4. 波浪号展开（Tilde Expansion）

### 4.1 语法

| 写法 | 展开为 | 说明 |
|------|------|------|
| `~` | `$HOME`（当前用户家目录） | 如 `/home/username` |
| `~username` | 指定用户的家目录 | 如 `~root` → `/root` |
| `~+` | `$PWD`（当前工作目录） | |
| `~-` | `$OLDPWD`（上一个工作目录） | |

### 4.2 示例

```bash
cd ~                  # 回到家目录
ls ~/Documents        # 列出家目录下 Documents 内容
cp file.txt ~backup/  # 复制到 backup 用户的家目录（若存在）
```

### 4.3 注意

- 波浪号**仅在单词开头**时展开：`~/docs` ✅，`/tmp/~` ❌（不展开）
- 在**双引号内不展开**：`"~/docs"` 保持原样

---

## 5. 参数/变量展开（Parameter Expansion）

### 5.1 基本语法

| 写法 | 说明 |
|------|------|
| `$VAR` 或 `${VAR}` | 展开为变量 `VAR` 的值 |
| `${VAR:-default}` | 若 `VAR` 未设置或为空，使用 `default` |
| `${VAR:=default}` | 若 `VAR` 未设置或为空，赋值为 `default` 并展开 |
| `${#VAR}` | 展开为 `VAR` 值的**字符长度** |
| `${VAR%suffix}` | 删除最短匹配的后缀 |
| `${VAR%%suffix}` | 删除最长匹配的后缀 |
| `${VAR#prefix}` | 删除最短匹配的前缀 |
| `${VAR##prefix}` | 删除最长匹配的前缀 |

### 5.2 示例

```bash
echo $HOME              # /home/username
echo ${PATH}            # /usr/bin:/bin:...

FILE="report.2026.tar.gz"
echo ${FILE%.gz}        # report.2026.tar     （去掉 .gz）
echo ${FILE%%.*}        # report              （去掉第一个 . 及之后所有）
echo ${FILE#*.}         # 2026.tar.gz         （去掉第一个 . 及之前）
echo ${FILE##*.}        # gz                  （只留最后扩展名）
```

---

## 6. 命令替换（Command Substitution）

### 6.1 语法

| 写法 | 说明 |
|------|------|
| `$(命令)` | 执行命令，将其**标准输出**替换到此处（推荐） |
| `` `命令` `` | 旧式写法，功能相同，但不支持嵌套 |

### 6.2 示例

```bash
# 将文件移动到以今天日期命名的目录
mv *.log $(date +%F)/
# 展开后：mv *.log 2026-07-23/

# 获取文件数量
echo "共有 $(ls *.txt | wc -l) 个文本文件"

# 嵌套（仅 $() 支持）
echo $(dirname $(pwd))
```

---

## 7. 算术展开（Arithmetic Expansion）

### 7.1 语法

```bash
$(( 表达式 ))
```

### 7.2 示例

```bash
echo $(( 2 + 3 * 4 ))       # 14
echo $(( 1024 * 1024 ))     # 1048576
echo $(( 2 ** 10 ))         # 1024（幂运算）
echo $(( 17 % 5 ))          # 2（取余）

SIZE=$(( $(du -s file | cut -f1) * 1024 ))
```

---

## 8. 引号与展开抑制

### 8.1 引号类型对比

| 引号 | 通配符 `*` `?` | 变量 `$VAR` | 命令替换 `$(...)` | 波浪号 `~` | 花括号 `{a,b}` |
|------|:---:|:---:|:---:|:---:|:---:|
| **无引号** | ✅ 展开 | ✅ 展开 | ✅ 展开 | ✅ 展开 | ✅ 展开 |
| **双引号** `"..."` | ❌ 不展开 | ✅ 展开 | ✅ 展开 | ❌ 不展开 | ❌ 不展开 |
| **单引号** `'...'` | ❌ 不展开 | ❌ 不展开 | ❌ 不展开 | ❌ 不展开 | ❌ 不展开 |

### 8.2 示例

```bash
echo *.txt          # a.txt b.txt c.txt   （展开）
echo "*.txt"        # *.txt               （不展开）
echo '*.txt'        # *.txt               （不展开）

echo "$HOME"        # /home/user          （变量仍展开）
echo '$HOME'        # $HOME               （原样输出）

echo "$(date)"      # 2026年 07月 23日...  （命令仍执行）
echo '$(date)'      # $(date)             （原样输出）
```

### 8.3 转义字符

反斜杠 `\` 可转义单个字符，阻止其被展开：

```bash
echo \*.txt         # *.txt（星号被转义，不展开）
echo \$HOME         # $HOME（美元符号被转义）
```

---

## 9. 展开顺序（完整）

Bash 按以下**固定顺序**依次执行展开：

| 顺序 | 展开类型 | 说明 |
|:---:|------|------|
| 1 | 花括号展开 `{a,b}` | 生成字符串组合 |
| 2 | 波浪号展开 `~` | 替换为家目录路径 |
| 3 | 参数/变量展开 `$VAR` | 替换为变量值 |
| 4 | 命令替换 `$(cmd)` | 替换为命令输出 |
| 5 | 算术展开 `$((...))` | 替换为计算结果 |
| 6 | 单词拆分（Word Splitting） | 按 `$IFS` 拆分为多个单词 |
| 7 | **路径名展开（通配符）** `*` `?` `[...]` | 匹配文件名列表 |
| 8 | 引号移除 | 去掉剩余引号字符 |

> 注意：花括号展开在最前，通配符展开在最后。因此 `{a,b}*.txt` 会先展开花括号得到 `a*.txt b*.txt`，再分别进行通配符匹配。

---

## 10. 综合示例

```bash
# 通配符 + 波浪号
mv *.conf ~/backup/

# 通配符 + 变量
rm -f ${LOG_DIR}/*.log

# 通配符 + 命令替换
mv *.txt $(date +%Y%m%d)/

# 花括号 + 通配符
cp src/{*.c,*.h} build/

# 变量 + 通配符 + 命令替换
find ${PROJECT_ROOT} -name "*.py" -newer $(cat last_build.txt)

# 引号抑制通配符（传给 find 而非 Bash 展开）
find . -name "*.tmp" -delete
# 此处 "*.tmp" 加引号，由 find 自己解释通配符，而非 Bash 展开
```

---

## 11. 常见陷阱与注意事项

| 陷阱 | 说明 | 正确做法 |
|------|------|------|
| `rm *.txt` 无匹配时 | 默认原样传递 `*.txt` 给 `rm`，报错 "No such file" | 使用 `shopt -s nullglob` 或先 `ls` 确认 |
| 文件名含空格 | `rm my file.txt` 被拆为两个参数 | 加引号：`rm "my file.txt"` |
| `find -name *.txt` | `*` 被 Bash 提前展开 | 加引号：`find . -name "*.txt"` |
| 花括号内不能有空格 | `{a, b}` ≠ `{a,b}` | 逗号后**不加空格** |
| `~` 在引号内不展开 | `"~/docs"` 保持原样 | 不加引号或用 `$HOME` |
| 通配符不递归 | `*.txt` 不匹配子目录中的文件 | 使用 `shopt -s globstar` 后用 `**/*.txt` |

---

## 12. 参考

- Bash 官方手册：[Bash Reference Manual - Shell Expansions](https://www.gnu.org/software/bash/manual/html_node/Shell-Expansions.html)
- `man bash` → 搜索 `EXPANSION` 章节
- `man 7 glob` → 通配符匹配规则

---

*文档版本：v1.0 ｜ 适用：Bash 4.x / 5.x ｜ 编写日期：2026-07-23*
