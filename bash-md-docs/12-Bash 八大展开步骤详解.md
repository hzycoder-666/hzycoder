# Bash 八大展开步骤详解

> 来源：`Bash 八大展开步骤详解.txt` · 整理序号：12

**文档版本：** v1.0
**适用环境：** Bash 4.x / 5.x
**编写日期：** 2026-07-23

---

## 目录

1. [概述](#1-概述)
2. [① 花括号展开（Brace Expansion）](#2--花括号展开brace-expansion)
3. [② 波浪号展开（Tilde Expansion）](#3--波浪号展开tilde-expansion)
4. [③ 参数/变量展开（Parameter Expansion）](#4--参数变量展开parameter-expansion)
5. [④ 命令替换（Command Substitution）](#5--命令替换command-substitution)
6. [⑤ 算术展开（Arithmetic Expansion）](#6--算术展开arithmetic-expansion)
7. [⑥ 单词拆分（Word Splitting）](#7--单词拆分word-splitting)
8. [⑦ 路径名展开 / 通配符（Pathname Expansion / Globbing）](#8--路径名展开--通配符pathname-expansion--globbing)
9. [⑧ 引号移除（Quote Removal）](#9--引号移除quote-removal)
10. [完整流程演示](#10-完整流程演示)
11. [速查表](#11-速查表)

---

## 1. 概述

当用户在 Bash 中输入一条命令并按下回车后，Bash **不会**将原始字符串直接传递给目标程序。在命令实际执行之前，Bash 会按照**固定顺序**对命令行进行八步展开处理，将特殊语法替换为最终的字面值，然后再将处理后的参数列表传递给目标命令。

### 执行流程

```
用户输入
  │
  ▼
┌─────────────────────────────────────┐
│  Bash 解析与展开（严格按顺序执行）     │
│                                     │
│  ① 花括号展开  Brace Expansion      │
│  ② 波浪号展开  Tilde Expansion      │
│  ③ 参数/变量展开 Parameter Exp.      │
│  ④ 命令替换   Command Subst.        │
│  ⑤ 算术展开   Arithmetic Exp.       │
│  ⑥ 单词拆分   Word Splitting        │
│  ⑦ 路径名展开（通配符）Pathname Exp. │
│  ⑧ 引号移除   Quote Removal         │
└─────────────────────────────────────┘
  │
  ▼
目标命令接收最终参数列表
```

> **核心原则：** 命令（如 `mv`、`rm`、`cp`、`ls`）接收到的永远是展开**之后**的纯文本参数。命令本身不知道、也不处理 `*`、`~`、`$VAR` 等语法。这些全部由 Bash 在调用命令之前完成。

---

## 2. ① 花括号展开（Brace Expansion）

### 作用

把 `{...}` 里的内容**排列组合**成多个字符串。**不需要文件存在。**

### 语法

| 语法 | 展开结果 | 说明 |
|------|------|------|
| `{a,b,c}` | `a b c` | 逗号分隔的列表 |
| `{1..5}` | `1 2 3 4 5` | 数字序列 |
| `{a..f}` | `a b c d e f` | 字母序列 |
| `{1..10..2}` | `1 3 5 7 9` | 带步长的序列 |
| `pre{a,b}post` | `preapost prebpost` | 前缀 + 花括号 + 后缀 |
| `{a,b}{1,2}` | `a1 a2 b1 b2` | 笛卡尔积 |

### 示例

```bash
echo {a,b,c}
# → a b c

echo file{1,2,3}.txt
# → file1.txt file2.txt file3.txt

echo {1..5}
# → 1 2 3 4 5

echo {a..f}
# → a b c d e f

echo {1..10..3}
# → 1 4 7 10

echo {a,b}{1,2}
# → a1 a2 b1 b2        ← 笛卡尔积

mkdir project/{src,docs,test}
# → mkdir project/src project/docs project/test
```

### 关键点

- 纯文本生成，跟文件系统**无关**
- 逗号后**不能有空格**：`{a, b}` ≠ `{a,b}`
- 展开顺序**最靠前**（第 ① 步）

---

## 3. ② 波浪号展开（Tilde Expansion）

### 作用

把 `~` 替换为**家目录路径**。

### 语法

| 写法 | 展开为 | 说明 |
|------|------|------|
| `~` | `$HOME`（当前用户家目录） | 如 `/home/username` |
| `~username` | 指定用户的家目录 | 如 `~root` → `/root` |
| `~+` | `$PWD`（当前工作目录） | |
| `~-` | `$OLDPWD`（上一个工作目录） | |

### 示例

```bash
echo ~
# → /home/username

echo ~/Documents
# → /home/username/Documents

echo ~root
# → /root              ← 指定用户的家目录

echo ~+
# → /home/username/project   ← 当前目录（$PWD）

echo ~-
# → /home/username           ← 上一个目录（$OLDPWD）
```

### 关键点

- 只在**单词开头**生效：`~/docs` ✅，`/tmp/~` ❌（不展开）
- 在**双引号内不展开**：`"~/docs"` 保持原样

---

## 4. ③ 参数/变量展开（Parameter Expansion）

### 作用

把 `$VAR` 或 `${VAR}` 替换为**变量的值**。

### 语法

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

### 示例

```bash
NAME="world"
echo $NAME
# → world

echo ${NAME}
# → world

echo ${#NAME}
# → 5                  ← 字符串长度

FILE="report.2026.tar.gz"
echo ${FILE%.gz}
# → report.2026.tar    ← 去掉最短后缀

echo ${FILE##*.}
# → gz                 ← 只留最后一个扩展名

echo ${FILE%%.*}
# → report             ← 去掉第一个点及之后所有

echo ${FILE#*.}
# → 2026.tar.gz        ← 去掉第一个点及之前

echo ${UNSET_VAR:-默认值}
# → 默认值             ← 变量未设置时的兜底
```

### 关键点

- `$VAR` 和 `${VAR}` 等价，复杂操作必须用 `${...}`
- 未加引号时，展开结果会进入第 ⑥ 步单词拆分

---

## 5. ④ 命令替换（Command Substitution）

### 作用

执行 `$(...)` 里的命令，把**标准输出**填回原处。

### 语法

| 写法 | 说明 |
|------|------|
| `$(命令)` | 执行命令，将其标准输出替换到此处（**推荐**） |
| `` `命令` `` | 旧式写法，功能相同，但**不支持嵌套** |

### 示例

```bash
echo $(date +%F)
# → 2026-07-23         ← date 命令的输出替换进来

echo "当前目录有 $(ls | wc -l) 个条目"
# → 当前目录有 42 个条目

TODAY=$(date +%Y%m%d)
mv *.log /backup/${TODAY}/
# → mv *.log /backup/20260723/

# 嵌套（只有 $() 支持，反引号不行）
echo $(dirname $(pwd))
# → /home/username
```

### 关键点

- **先执行命令，拿输出，再拼回命令行**
- 推荐使用 `$()`，支持嵌套，可读性好
- 命令的**标准错误**不会被替换进来（只取 stdout）

---

## 6. ⑤ 算术展开（Arithmetic Expansion）

### 作用

计算 `$((...))` 里的**数学表达式**，替换为结果。

### 语法

```bash
$(( 表达式 ))
```

### 支持的运算符

| 运算符 | 说明 | 示例 |
|------|------|------|
| `+` `-` `*` `/` | 四则运算 | `$(( 2 + 3 * 4 ))` → `14` |
| `%` | 取余 | `$(( 17 % 5 ))` → `2` |
| `**` | 幂 | `$(( 2 ** 10 ))` → `1024` |
| `0x` 前缀 | 十六进制 | `$(( 0xFF ))` → `255` |
| `0` 前缀 | 八进制 | `$(( 017 ))` → `15` |

### 示例

```bash
echo $(( 2 + 3 ))
# → 5

echo $(( 2 ** 10 ))
# → 1024               ← 幂

echo $(( 17 % 5 ))
# → 2                  ← 取余

echo $(( 0xFF ))
# → 255                ← 十六进制

SIZE=1024
echo $(( SIZE * 1024 ))
# → 1048576

# 结合命令替换
echo $(( $(du -s file.txt | cut -f1) * 1024 ))
# → 文件字节数
```

### 关键点

- 只支持**整数**运算，小数用 `bc` 或 `awk`
- 变量名在 `$((...))` 内**不需要** `$` 前缀：`$(( SIZE * 2 ))` ✅

---

## 7. ⑥ 单词拆分（Word Splitting）

### 作用

把前面展开的结果，按 `$IFS`（默认是**空格、Tab、换行**）拆成**多个独立参数**。

### 示例

```bash
# 默认 IFS = 空格 + Tab + 换行
VAR="hello   world"
echo $VAR
# → hello world        ← 多个空格被拆成参数分隔符，echo 收到两个参数

echo "$VAR"
# → hello   world      ← 加引号，不拆分，原样保留空格

# 实际影响
FILES="a.txt b.txt c.txt"
rm $FILES              # ← 拆成 3 个参数：rm a.txt b.txt c.txt ✅
rm "$FILES"            # ← 不拆，变成 1 个参数：rm "a.txt b.txt c.txt" ❌ 报错

# 修改 IFS
IFS=":"
echo $PATH
# /usr/bin /bin /usr/local/bin   ← 冒号变成拆分符
```

### 关键点

- 这就是为什么**变量要加双引号** `"$VAR"` —— 防止意外拆分
- 只对**未加引号**的展开结果生效
- 花括号展开、波浪号展开、路径名展开的结果**不受**单词拆分影响

---

## 8. ⑦ 路径名展开 / 通配符（Pathname Expansion / Globbing）

### 作用

把 `*`、`?`、`[...]` 匹配为**实际存在的文件名列表**。

### 通配符一览

| 通配符 | 匹配规则 | 示例 | 匹配结果 |
|:---:|------|------|------|
| `*` | 零个或多个任意字符（不含 `/`） | `*.txt` | 所有 `.txt` 文件 |
| `?` | 恰好一个任意字符 | `file?.log` | `file1.log`、`fileA.log` |
| `[...]` | 括号内任意一个字符 | `file[123].txt` | `file1.txt`、`file2.txt`、`file3.txt` |
| `[a-z]` | 范围内一个字符 | `file[1-5].log` | `file1.log` 至 `file5.log` |
| `[!...]` | 不在括号内的一个字符 | `file[!1].txt` | 除 `file1.txt` 外 |

### 示例

```bash
echo *.txt
# → a.txt b.txt c.txt     ← 匹配当前目录所有 .txt

echo file?.log
# → file1.log fileA.log   ← ? 匹配恰好一个字符

echo data[1-3].csv
# → data1.csv data2.csv data3.csv

echo [!0-9]*.txt
# → abc.txt hello.txt     ← 不以数字开头的 .txt

# 无匹配时：原样传递
echo *.xyz
# → *.xyz                 ← 没有 .xyz 文件，原样输出

# 不匹配隐藏文件
echo *
# → a.txt b.txt           ← 没有 .bashrc、.profile
echo .*
# → . .. .bashrc .profile ← 要显式写 .*
```

### 关键点

- 必须匹配到**真实存在的文件**，否则原样传递
- `*` **不跨越** `/`，不递归子目录
- 默认**不匹配**隐藏文件（`.` 开头）
- 可通过 `shopt -s nullglob` 改为无匹配时展开为空
- 可通过 `shopt -s globstar` 启用 `**` 递归匹配

---

## 9. ⑧ 引号移除（Quote Removal）

### 作用

前面所有展开都做完后，把**剩余的引号字符本身删掉**，不传给命令。

### 示例

```bash
echo "hello world"
# → hello world          ← 引号被移除，命令收到：hello world（一个参数）

echo 'hello world'
# → hello world          ← 同上

echo "hello"world
# → helloworld           ← 引号移除后拼接成一个词

# 引号在展开阶段的作用（保护内容不被展开）
echo "*.txt"
# → *.txt                ← 引号保护了 *，第⑦步不展开，第⑧步移除引号

echo '$HOME'
# → $HOME                ← 单引号保护了 $，第③步不展开，第⑧步移除引号
```

### 引号保护能力对比

| 引号 | 通配符 `*` | 变量 `$VAR` | 命令替换 `$(...)` | 波浪号 `~` | 花括号 `{a,b}` |
|------|:---:|:---:|:---:|:---:|:---:|
| **无引号** | ✅ 展开 | ✅ 展开 | ✅ 展开 | ✅ 展开 | ✅ 展开 |
| **双引号** `"..."` | ❌ 不展开 | ✅ 展开 | ✅ 展开 | ❌ 不展开 | ❌ 不展开 |
| **单引号** `'...'` | ❌ 不展开 | ❌ 不展开 | ❌ 不展开 | ❌ 不展开 | ❌ 不展开 |

### 关键点

- 引号是**给 Bash 看的指令**（"这部分别展开"）
- 命令本身**永远看不到引号**
- 反斜杠 `\` 可转义单个字符：`\*.txt` → `*.txt`

---

## 10. 完整流程演示

一条命令走完全部 8 步：

```bash
cp ~/docs/{a,b}.txt $(date +%F)/file_*.bak
```

| 步骤 | 处理 | 结果 |
|:---:|------|------|
| ① 花括号 | `{a,b}` → `a b` | `cp ~/docs/a.txt ~/docs/b.txt $(date +%F)/file_*.bak` |
| ② 波浪号 | `~` → `/home/user` | `cp /home/user/docs/a.txt /home/user/docs/b.txt $(date +%F)/file_*.bak` |
| ③ 变量 | 无 `$VAR` | 不变 |
| ④ 命令替换 | `$(date +%F)` → `2026-07-23` | `cp /home/user/docs/a.txt /home/user/docs/b.txt 2026-07-23/file_*.bak` |
| ⑤ 算术 | 无 `$((...))` | 不变 |
| ⑥ 单词拆分 | 按空格拆成参数 | `cp` `/home/user/docs/a.txt` `/home/user/docs/b.txt` `2026-07-23/file_*.bak` |
| ⑦ 通配符 | `file_*.bak` → 匹配文件 | `... 2026-07-23/file_001.bak 2026-07-23/file_002.bak` |
| ⑧ 引号移除 | 无引号 | 不变 |

**最终 `cp` 收到的参数：**

```
cp /home/user/docs/a.txt /home/user/docs/b.txt 2026-07-23/file_001.bak 2026-07-23/file_002.bak
```

---

## 11. 速查表

| 步骤 | 名称 | 一句话 | 触发符号 |
|:---:|------|------|:---:|
| ① | 花括号展开 | **排列组合**，不需要文件存在 | `{a,b}` `{1..5}` |
| ② | 波浪号展开 | `~` → **家目录** | `~` |
| ③ | 变量展开 | `$VAR` → **变量的值** | `$` `${}` |
| ④ | 命令替换 | `$(cmd)` → **命令的输出** | `$(...)` |
| ⑤ | 算术展开 | `$((...))` → **计算结果** | `$((...))` |
| ⑥ | 单词拆分 | 按空格/Tab **切成多个参数** | `$IFS` |
| ⑦ | 通配符 | `*` `?` `[...]` → **匹配真实文件名** | `*` `?` `[...]` |
| ⑧ | 引号移除 | 删掉引号，**命令看不到引号** | `"` `'` `\` |

---

## 参考

- Bash 官方手册：[Shell Expansions](https://www.gnu.org/software/bash/manual/html_node/Shell-Expansions.html)
- `man bash` → 搜索 `EXPANSION` 章节
- `man 7 glob` → 通配符匹配规则

---

*文档版本：v1.0 ｜ 适用：Bash 4.x / 5.x ｜ 编写日期：2026-07-23*
