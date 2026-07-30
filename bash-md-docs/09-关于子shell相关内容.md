# 关于子shell相关内容

> 来源：`关于子shell相关内容.txt` · 整理序号：09

## 目录

  - 意思
  - 不加 `local` 会怎样？
  - 规则
- 二、为什么要有子 Shell？
  - 核心原因：**隔离**
  - 其他存在理由
- 三、父子 Shell 的关系（重点）
  - 1. 变量作用域
  - 2. 退出码 / 错误
  - 3. 标准输入/输出/错误
  - 4. 工作目录
  - 5. 信号 / 进程关系
- 四、各种"子 shell"场景对比
- 五、一个综合例子
- 六、一句话总结

---

### 意思

`local` = 声明一个**只在当前函数内存在**的变量，函数结束就销毁。

```bash
#!/bin/bash

name="全局的"

my_func() {
    local name="局部的"    # 这个 name 只活在函数里
    echo "函数内: $name"   # 局部的
}

my_func
echo "函数外: $name"       # 全局的（没被改）
```

### 不加 `local` 会怎样？

```bash
my_func() {
    name="被改了"          # 没写 local，直接改全局变量！
}

my_func
echo "$name"              # 被改了  ← 全局被污染了
```

### 规则

| 规则 | 说明 |
|------|------|
| 只能在**函数内**用 | 脚本顶层写 `local` 会报错 |
| 同名时遮蔽外层 | 函数内 `local x=1`，外面的 `x` 暂时看不见 |
| 函数返回即销毁 | 出了函数，局部变量不存在了 |
| 可以声明多个 | `local a=1 b=2 c=3` |

---

## 二、为什么要有子 Shell？

### 核心原因：**隔离**

Shell 脚本是**单进程顺序执行**的，变量改了就是改了，没有"撤销"。子 Shell 给你一个**沙盒**：

> "我想临时改一堆东西，但不想影响外面的环境。"

```bash
cd /tmp          # 改了工作目录，后面全乱了
IFS=":"          # 改了分隔符，后面全乱了
export FOO=bar   # 导出了变量，后面全看见了
```

子 Shell 解决这些问题：

```bash
(
    cd /tmp
    IFS=":"
    export FOO=bar
    # 在这里面随便折腾
)
# 出来后：目录没变、IFS没变、FOO不存在
```

### 其他存在理由

| 用途 | 例子 |
|------|------|
| 管道天然产生子 shell | `cmd1 | cmd2`，cmd2 在子 shell 跑 |
| 后台任务 | `cmd &` 在子 shell 跑 |
| 命令替换 | `result=$(cmd)` 在子 shell 跑 |
| 进程替换 | `diff <(cmd1) <(cmd2)` |
| 显式隔离 | `( ... )` 手动开一个 |

---

## 三、父子 Shell 的关系（重点）

### 1. 变量作用域

```bash
#!/bin/bash

A="父变量"

(
    echo "子能看到父: $A"     # ✅ 能看到（继承）
    B="子变量"
    A="被子改了"
    echo "子内部 A: $A"       # 被子改了
)

echo "父看到 A: $A"           # 父变量（没变！）
echo "父看到 B: $B"           # 空（子的变量传不回来）
```

**规则：**

```
父 → 子：单向继承（子能看到父的变量）
子 → 父：完全隔离（子改的/新建的，父看不到）
```

> 注意：只有 **export 的变量**才能被子 shell 继承。普通变量（未 export）在 `( )` 子 shell 中**也能看到**（因为是 fork 复制），但在 `bash script.sh` 这种新进程中看不到。

```bash
A="没export"
export B="export了"

bash -c 'echo $A'    # 空（新进程，没export看不到）
bash -c 'echo $B'    # export了

( echo $A )          # 没export（fork子shell，内存复制，能看到）
( echo $B )          # export了
```

### 2. 退出码 / 错误

```bash
(
    exit 42
)
echo $?    # 42（子 shell 的退出码传给父）

(
    false
)
echo $?    # 1

(
    echo "出错" >&2
    exit 1
) || echo "父捕获到子失败了"
```

**规则：**
- 子 shell 的 `exit N` → 父通过 `$?` 拿到 N
- 子 shell 里 `exit` 只退出子 shell，**不会退出父脚本**
- 子 shell 里 `set -e` 出错退出，父可以判断 `$?`

```bash
set -e   # 父开了 errexit

(
    false    # 子 shell 出错退出
)
# 父脚本也会退出！（因为 $? != 0 且 set -e 生效）

# 想隔离错误：
(
    false
) || true    # 吞掉错误，父不退出
```

### 3. 标准输入/输出/错误

```bash
# 子 shell 继承父的 stdin/stdout/stderr
(
    echo "这行输出到父的 stdout"
    echo "这行输出到父的 stderr" >&2
)

# 可以单独重定向子 shell
(
    echo "写到文件"
    echo "也是"
) > output.txt

# 管道中的子 shell
echo "hello" | (
    read word
    echo "子读到: $word"
)
```

**规则：**

| 项目 | 行为 |
|------|------|
| stdin/stdout/stderr | 默认**继承**父的 |
| 可以单独重定向 | `( ... ) > file 2> err.log` |
| 管道 | `cmd1 | cmd2` 中 cmd2 的 stdin 接 cmd1 的 stdout |
| 子 shell 里 `exec` 重定向 | 只影响子 shell 自己 |

### 4. 工作目录

```bash
(
    cd /tmp
    pwd    # /tmp
)
pwd        # 还是原来的目录
```

### 5. 信号 / 进程关系

```bash
(
    sleep 100
) &
# 子 shell 是父 shell 的子进程（fork 出来的）
# 父死了，子变孤儿（被 init/systemd 收养）
# Ctrl+C 发 SIGINT 给整个前台进程组，父子都会收到
```

---

## 四、各种"子 shell"场景对比

| 语法 | 是否子 shell | 变量隔离 | 典型用途 |
|------|:---:|:---:|------|
| `( ... )` | ✅ | ✅ | 显式隔离 |
| `cmd1 \| cmd2` | ✅（cmd2） | ✅ | 管道 |
| `$( ... )` | ✅ | ✅ | 命令替换取输出 |
| `cmd &` | ✅ | ✅ | 后台执行 |
| `{ ...; }` | ❌ | ❌ | 分组命令（不隔离） |
| `bash script.sh` | ✅（新进程） | ✅（需export） | 执行脚本 |
| `source script.sh` | ❌ | ❌ | 在当前 shell 执行 |

---

## 五、一个综合例子

```bash
#!/bin/bash

DATA="root:x:0:0:root:/root:/bin/bash"
count=0

# 子 shell 里解析，不污染外面
result=$(
    IFS=":"
    set -- $DATA
    echo "用户=$1, UID=$3, Shell=$7"
)

echo "$result"       # 用户=root, UID=0, Shell=/bin/bash
echo "IFS没变: [$IFS]"
echo "count还是: $count"
```

---

## 六、一句话总结

> - **`local`**：函数内的"一次性变量"，出了函数就没了。
> - **子 Shell**：fork 一个自己的副本去干活，干完就死，**所有修改（变量、目录、IFS）都带不回来**，天然隔离。
> - 父子关系：**单向继承、完全隔离、退出码可传、IO 默认共享**。
