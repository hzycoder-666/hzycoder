# Bash 脚本函数：现代教学整理版

> 本文基于原“Bash 脚本中的函数”章节整理，保留核心知识点，并按现代 Bash 实践修正旧写法与易误解内容。

---

## 目录

- [一、函数是什么](#一函数是什么)
- [二、定义函数](#二定义函数)
- [三、调用函数](#三调用函数)
- [四、函数的退出状态码](#四函数的退出状态码)
- [五、从函数返回数据](#五从函数返回数据)
- [六、向函数传递参数](#六向函数传递参数)
- [七、函数中的变量作用域](#七函数中的变量作用域)
- [八、函数与数组](#八函数与数组)
- [九、递归函数](#九递归函数)
- [十、函数库与 source](#十函数库与-source)
- [十一、现代 Bash 函数最佳实践](#十一现代-bash-函数最佳实践)
- [十二、完整示例](#十二完整示例)

---

## 一、函数是什么

Bash 函数是一段可以重复调用的命令块。

你可以把函数理解成脚本里的“小工具”：

- 把重复逻辑封装起来。
- 让脚本结构更清晰。
- 通过参数接收输入。
- 通过退出状态码表示成功或失败。
- 通过标准输出返回文本数据。

例如：

```bash
say_hello() {
    echo "hello"
}

say_hello
```

运行结果：

```text
hello
```

---

## 二、定义函数

Bash 中常见的函数定义语法有两种。

### 2.1 推荐写法：`name() { ... }`

现代 Bash 脚本中更推荐这种写法：

```bash
function_name() {
    commands
}
```

示例：

```bash
show_time() {
    date
}
```

### 2.2 兼容写法：`function name { ... }`

Bash 也支持使用 `function` 关键字：

```bash
function function_name {
    commands
}
```

示例：

```bash
function show_time {
    date
}
```

### 2.3 推荐选择

建议日常统一使用：

```bash
name() {
    commands
}
```

原因：

- 可读性好。
- 更接近 POSIX shell 风格。
- 在现代 Bash 脚本中非常常见。

> 注意：函数名在同一个 Shell 环境中不能重复定义为不同含义。重复定义不会报错，后面的定义会覆盖前面的定义。

---

## 三、调用函数

调用函数时，像执行普通命令一样写函数名即可：

```bash
func_name
```

示例：

```bash
#!/usr/bin/env bash

print_message() {
    echo "This is an example of a function"
}

count=1

while [ "$count" -le 5 ]; do
    print_message
    count=$((count + 1))
done

echo "This is the end of the loop"
print_message
echo "Now this is the end of the script"
```

输出：

```text
This is an example of a function
This is an example of a function
This is an example of a function
This is an example of a function
This is an example of a function
This is the end of the loop
This is an example of a function
Now this is the end of the script
```

### 3.1 函数必须先定义，后调用

Bash 是按顺序解释执行脚本的。

如果在函数定义之前调用它，Bash 此时还不知道这个函数存在，就会报错：

```bash
#!/usr/bin/env bash

say_hello

say_hello() {
    echo "hello"
}
```

可能输出：

```text
./script.sh: line 3: say_hello: command not found
```

更安全的组织方式：

```bash
#!/usr/bin/env bash

say_hello() {
    echo "hello"
}

main() {
    say_hello
}

main "$@"
```

这种结构很适合中大型脚本：前面定义函数，最后只调用 `main "$@"`。

### 3.2 重复定义函数会覆盖旧定义

```bash
#!/usr/bin/env bash

func1() {
    echo "first definition"
}

func1

func1() {
    echo "second definition"
}

func1
```

输出：

```text
first definition
second definition
```

Bash 不会提示“重复定义函数”。因此函数名要有语义，避免撞名。

---

## 四、函数的退出状态码

Bash 函数和普通命令一样，执行结束后会产生一个退出状态码。

| 状态码 | 含义 |
|---:|---|
| `0` | 成功 |
| 非 `0` | 失败 |

可以用 `$?` 查看上一个命令或函数的退出状态码：

```bash
my_func
echo "$?"
```

### 4.1 默认退出状态码

默认情况下，函数的退出状态码等于函数中最后一条命令的退出状态码。

```bash
#!/usr/bin/env bash

check_file() {
    echo "trying to display a non-existent file"
    ls -l badfile
}

check_file
echo "exit status: $?"
```

输出类似：

```text
trying to display a non-existent file
ls: cannot access 'badfile': No such file or directory
exit status: 2
```

但这个默认规则有风险：

```bash
#!/usr/bin/env bash

check_file() {
    ls -l badfile
    echo "This was a test of a bad command"
}

check_file
echo "exit status: $?"
```

虽然 `ls` 失败了，但最后一条 `echo` 成功，所以函数最终状态码是 `0`。

这就是为什么不能盲目依赖函数默认退出码。

### 4.2 使用 `return` 明确返回状态码

`return` 用于结束函数，并指定函数的退出状态码：

```bash
check_file() {
    local file="$1"

    if [ -f "$file" ]; then
        return 0
    else
        return 1
    fi
}

if check_file "/etc/passwd"; then
    echo "file exists"
else
    echo "file not found"
fi
```

### 4.3 `return` 不是用来返回业务数据的

`return` 返回的是退出状态码，不是普通函数返回值。

它有两个重要限制：

- 范围通常是 `0` 到 `255`。
- 只适合表达成功或失败，不适合返回字符串、大数字、数组、JSON 等数据。

错误示例：

```bash
double() {
    local value="$1"
    return $((value * 2))
}

double 200
echo "$?"
```

`200 * 2 = 400`，但退出状态码无法正常表达 `400` 这种业务结果。

现代写法应该是：

```bash
double() {
    local value="$1"
    echo $((value * 2))
}

result=$(double 200)
echo "$result"
```

---

## 五、从函数返回数据

Bash 中通常用“标准输出”从函数返回数据。

### 5.1 使用命令替换接收函数输出

```bash
double() {
    local value="$1"
    echo $((value * 2))
}

result=$(double 200)
echo "result=$result"
```

输出：

```text
result=400
```

这种方式可以返回：

- 整数
- 字符串
- 路径
- 多行文本
- 简单数组内容
- JSON 字符串

### 5.2 输出数据与日志要分开

如果函数的输出要被 `$(...)` 捕获，那么函数中所有写到标准输出的内容都会进入变量。

不推荐：

```bash
get_user_id() {
    echo "querying user id..."
    echo 1001
}

id=$(get_user_id)
echo "$id"
```

此时 `id` 会包含两行：

```text
querying user id...
1001
```

推荐：业务结果写到标准输出，提示信息写到标准错误。

```bash
get_user_id() {
    echo "querying user id..." >&2
    echo 1001
}

id=$(get_user_id)
echo "$id"
```

这样变量中只会保存：

```text
1001
```

### 5.3 `read -p` 的提示不会进入标准输出

`read -p` 的提示文本通常写到标准错误或终端提示流，因此常见情况下不会被 `$(...)` 捕获。

不过在教学和实战中，建议把“交互输入”和“可捕获输出”分开设计。函数如果要被脚本自动调用，就尽量不要在内部交互式询问用户。

---

## 六、向函数传递参数

函数参数的传递方式和脚本参数类似。

```bash
add() {
    local a="$1"
    local b="$2"
    echo $((a + b))
}

result=$(add 10 15)
echo "$result"
```

输出：

```text
25
```

### 6.1 函数中的特殊参数

| 写法 | 含义 |
|---|---|
| `$1` | 第 1 个函数参数 |
| `$2` | 第 2 个函数参数 |
| `$#` | 函数参数个数 |
| `$@` | 所有函数参数，推荐配合双引号使用：`"$@"` |
| `$*` | 所有函数参数，通常不如 `"$@"` 安全 |
| `$0` | 脚本名或 Shell 名，不是函数名 |
| `${FUNCNAME[0]}` | 当前函数名，Bash 专有 |

> 原教材中常见说法是“函数名保存在 `$0` 中”。这在 Bash 函数里并不准确。函数内部的 `$0` 仍然通常是脚本名；当前函数名应使用 `${FUNCNAME[0]}`。

### 6.2 参数数量校验

```bash
addem() {
    if [ "$#" -eq 0 ] || [ "$#" -gt 2 ]; then
        echo "-1"
    elif [ "$#" -eq 1 ]; then
        echo $(($1 + $1))
    else
        echo $(($1 + $2))
    fi
}

echo "Adding 10 and 15: $(addem 10 15)"
echo "Adding one number: $(addem 10)"
echo "Adding no numbers: $(addem)"
echo "Adding three numbers: $(addem 10 15 20)"
```

输出：

```text
Adding 10 and 15: 25
Adding one number: 20
Adding no numbers: -1
Adding three numbers: -1
```

更现代的写法是：参数错误时返回非 0 状态码，并把错误信息写到标准错误。

```bash
addem() {
    if [ "$#" -eq 1 ]; then
        echo $(($1 + $1))
    elif [ "$#" -eq 2 ]; then
        echo $(($1 + $2))
    else
        echo "usage: addem <num> [num]" >&2
        return 1
    fi
}

if result=$(addem 10 15); then
    echo "result=$result"
else
    echo "add failed" >&2
fi
```

### 6.3 函数不能自动继承脚本的位置参数

脚本自己的 `$1`、`$2` 和函数调用时的 `$1`、`$2` 不是同一层含义。

如果希望函数处理脚本参数，调用函数时要显式传进去：

```bash
#!/usr/bin/env bash

multiply() {
    local a="$1"
    local b="$2"
    echo $((a * b))
}

if [ "$#" -eq 2 ]; then
    result=$(multiply "$1" "$2")
    echo "result=$result"
else
    echo "usage: $0 <a> <b>" >&2
    exit 1
fi
```

---

## 七、函数中的变量作用域

Bash 变量默认是全局的。

这点和很多编程语言不同，也是 Bash 脚本里很容易出错的地方。

### 7.1 全局变量

```bash
value=6

double_global() {
    value=$((value * 2))
}

double_global
echo "$value"
```

输出：

```text
12
```

函数内部修改了外部变量。

这种写法简单，但在复杂脚本中很危险，因为函数会悄悄改变外部状态。

### 7.2 全局变量污染示例

```bash
#!/usr/bin/env bash

calc() {
    temp=$((value + 5))
    result=$((temp * 2))
}

temp=4
value=6

calc

echo "result=$result"

if [ "$temp" -gt "$value" ]; then
    echo "temp is larger"
else
    echo "temp is smaller"
fi
```

`calc` 函数内部修改了 `temp`，导致外部判断被影响。

### 7.3 使用 `local` 定义局部变量

推荐函数内部变量都用 `local`：

```bash
calc() {
    local temp=$((value + 5))
    result=$((temp * 2))
}
```

更好的写法是连结果也不要污染全局变量：

```bash
calc() {
    local value="$1"
    local temp=$((value + 5))
    echo $((temp * 2))
}

result=$(calc 6)
echo "result=$result"
```

### 7.4 作用域建议

| 场景 | 建议 |
|---|---|
| 函数内部临时变量 | 使用 `local` |
| 函数输入 | 使用参数传入 |
| 函数输出 | 使用 `echo` 输出，再用 `$(...)` 捕获 |
| 成功或失败 | 使用 `return 0` / `return 1` |
| 跨函数共享配置 | 可以使用全局变量，但命名要清晰，例如 `APP_DIR`、`LOG_FILE` |

---

## 八、函数与数组

Bash 数组和函数一起使用时，重点是：传数组时要保留元素边界。

### 8.1 错误传法

```bash
show_array() {
    echo "parameters: $@"
}

myarray=(1 2 3 4 5)
show_array $myarray
```

`$myarray` 只等价于 `${myarray[0]}`，也就是第一个元素。

### 8.2 推荐传法：`"${array[@]}"`

```bash
show_array() {
    local items=("$@")
    printf 'item=%s\n' "${items[@]}"
}

myarray=(1 2 "hello world" 4 5)
show_array "${myarray[@]}"
```

输出：

```text
item=1
item=2
item=hello world
item=4
item=5
```

这里的关键是：

```bash
"${myarray[@]}"
```

它会把数组的每个元素作为单独参数传入，并保留带空格元素的完整性。

### 8.3 在函数中累加数组

```bash
sum_array() {
    local sum=0
    local value

    for value in "$@"; do
        sum=$((sum + value))
    done

    echo "$sum"
}

numbers=(1 2 3 4 5)
result=$(sum_array "${numbers[@]}")
echo "result=$result"
```

输出：

```text
result=15
```

### 8.4 从函数“返回数组”

Bash 函数不能像高级语言那样直接返回数组。常见做法是把数组元素输出到标准输出，再由调用方重新读取。

简单数值数组可以这样：

```bash
double_array() {
    local value

    for value in "$@"; do
        printf '%s\n' "$((value * 2))"
    done
}

numbers=(1 2 3 4 5)
mapfile -t doubled < <(double_array "${numbers[@]}")

printf 'new=%s\n' "${doubled[@]}"
```

输出：

```text
new=2
new=4
new=6
new=8
new=10
```

> `mapfile` 是 Bash 内建命令，适合把多行输出读入数组。比 `array=($(cmd))` 更安全，因为后者会发生单词拆分和通配符展开。

---

## 九、递归函数

递归就是函数调用自己。

递归函数通常必须包含：

- 基准条件：什么时候停止递归。
- 递归步骤：如何向基准条件靠近。

阶乘公式：

```text
5! = 5 * 4 * 3 * 2 * 1 = 120
n! = n * (n - 1)!
```

现代 Bash 写法：

```bash
factorial() {
    local n="$1"

    if (( n <= 1 )); then
        echo 1
    else
        local prev
        prev=$(factorial "$((n - 1))")
        echo "$((n * prev))"
    fi
}

result=$(factorial 5)
echo "$result"
```

输出：

```text
120
```

### 9.1 递归注意事项

Bash 可以写递归，但不适合做大量递归计算。

原因：

- Bash 函数调用开销较高。
- 深递归可能导致性能差或栈层级过深。
- Bash 更适合做流程编排、文件处理、命令调度。

如果是大量计算，建议用 Go、Python、Node.js 等语言。

---

## 十、函数库与 `source`

如果多个脚本需要复用同一批函数，可以把函数写进单独文件，作为函数库。

### 10.1 创建函数库

文件：`myfuncs.sh`

```bash
#!/usr/bin/env bash

addem() {
    echo $(($1 + $2))
}

multem() {
    echo $(($1 * $2))
}

divem() {
    if [ "$2" -ne 0 ]; then
        echo $(($1 / $2))
    else
        echo "division by zero" >&2
        return 1
    fi
}
```

### 10.2 错误使用：直接执行库文件

```bash
./myfuncs.sh
result=$(addem 10 15)
```

这样通常不行。

原因是：直接执行 `./myfuncs.sh` 会启动一个新的 Shell。函数定义只存在于那个新 Shell 中，脚本执行完后，新 Shell 退出，函数也就消失了。

### 10.3 正确使用：`source`

`source` 会在当前 Shell 中执行文件内容，因此函数会定义到当前脚本环境里。

```bash
source ./myfuncs.sh
```

或者使用点号简写：

```bash
. ./myfuncs.sh
```

使用示例：

```bash
#!/usr/bin/env bash
set -euo pipefail

source ./myfuncs.sh

value1=10
value2=5

result1=$(addem "$value1" "$value2")
result2=$(multem "$value1" "$value2")
result3=$(divem "$value1" "$value2")

echo "add: $result1"
echo "multiply: $result2"
echo "divide: $result3"
```

### 10.4 更稳的库文件路径写法

如果脚本不一定从当前目录运行，`source ./myfuncs.sh` 可能找不到文件。

更稳的方式是基于脚本自身所在目录定位库文件：

```bash
#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/myfuncs.sh"
```

---

## 十一、现代 Bash 函数最佳实践

### 11.1 推荐脚本骨架

```bash
#!/usr/bin/env bash
set -euo pipefail

log() {
    printf '[%s] %s\n' "$(date '+%F %T')" "$*" >&2
}

die() {
    printf 'ERROR: %s\n' "$*" >&2
    exit 1
}

main() {
    log "script started"
}

main "$@"
```

### 11.2 编写函数时的规则

| 规则 | 原因 |
|---|---|
| 函数先定义，最后通过 `main "$@"` 入口调用 | 结构清晰，避免调用未定义函数 |
| 函数内部变量尽量用 `local` | 避免污染全局变量 |
| 参数使用双引号：`"$1"`、`"$@"` | 防止空格、通配符和空值导致错误 |
| 用 `return` 表达成功或失败 | 退出状态码语义清晰 |
| 用 `echo` / `printf` 输出业务结果 | 适合被 `$(...)` 捕获 |
| 日志和错误写到 `stderr`：`>&2` | 不污染函数返回数据 |
| 算术使用 `$((...))` | 替代旧写法 `$[...]` |
| 命令替换使用 `$(...)` | 替代反引号，嵌套更清楚 |
| 数组传参使用 `"${array[@]}"` | 保留数组元素边界 |

### 11.3 不推荐的旧写法

| 旧写法 | 问题 | 推荐写法 |
|---|---|---|
| `$[ a + b ]` | 已过时 | `$((a + b))` |
| `` `command` `` | 嵌套难读 | `$(command)` |
| `array=($(cmd))` | 会发生单词拆分和通配符展开 | `mapfile -t array < <(cmd)` |
| `for x in $@` | 参数带空格时会拆坏 | `for x in "$@"` |
| `echo $var` | 可能被单词拆分和通配符展开 | `echo "$var"` 或 `printf '%s\n' "$var"` |

---

## 十二、完整示例

下面是一个更接近真实脚本风格的函数示例：检查文件是否存在，并统计匹配关键字的行数。

```bash
#!/usr/bin/env bash
set -euo pipefail

log() {
    printf '[%s] %s\n' "$(date '+%F %T')" "$*" >&2
}

usage() {
    cat >&2 <<'USAGE'
Usage:
  script.sh <file> <keyword>
USAGE
}

check_file() {
    local file="$1"

    if [ ! -e "$file" ]; then
        echo "file not found: $file" >&2
        return 1
    fi

    if [ ! -r "$file" ]; then
        echo "file not readable: $file" >&2
        return 1
    fi

    return 0
}

count_keyword() {
    local file="$1"
    local keyword="$2"

    grep -c -- "$keyword" "$file" || true
}

main() {
    if [ "$#" -ne 2 ]; then
        usage
        exit 1
    fi

    local file="$1"
    local keyword="$2"
    local count

    check_file "$file"

    count=$(count_keyword "$file" "$keyword")
    log "scan finished"
    echo "$count"
}

main "$@"
```

这个示例体现了现代 Bash 函数的几个重点：

- 使用 `main "$@"` 作为入口。
- 函数内部变量使用 `local`。
- 错误信息写到标准错误。
- 业务结果写到标准输出。
- 使用函数退出状态码表达成功或失败。
- 所有变量引用都尽量加双引号。

---

## 一句话总结

Bash 函数不是高级语言里的“返回任意对象的函数”。更准确地说：

> Bash 函数是一组可复用命令；用退出状态码表达成功或失败，用标准输出传递数据，用 `local` 管理内部变量。

掌握这句话，函数、脚本、CI/CD 部署脚本都会顺很多。
