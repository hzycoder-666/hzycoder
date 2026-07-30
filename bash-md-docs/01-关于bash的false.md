# `false` 是什么？

> 来源：`关于bash的false.txt` · 整理序号：01

## 目录

- 在脚本里怎么用？
  - 1. 占位 / 故意让条件失败
  - 2. 初始化一个"失败"标志
  - 3. 配合 `while` 做无限循环
  - 4. 在 `&&` `||` 链中控制流程
  - 5. 在 `set -e` 脚本中故意触发退出
  - 6. 函数返回值
- `true` / `false` / `:` 对比
- 别和这些搞混
- 一句话总结

---

**`false` 是一个命令，它什么都不干，只返回退出码 1（失败）。**

就这么简单。它是 Shell 内置的一个"永远失败"的命令。

```bash
$ false
$ echo $?
1              ← 永远返回 1（失败）

$ true
$ echo $?
0              ← 永远返回 0（成功）
```

> 它不是"布尔值"，它是一个**真实的命令**（`/bin/false` 或 `/usr/bin/false`），只不过唯一的作用就是返回 1。

---

### 在脚本里怎么用？

#### 1. 占位 / 故意让条件失败

```bash
# 临时禁用某段逻辑
if false; then
    echo "这段永远不会执行"
fi

# 相当于注释掉，但语法上更干净（不用注释一大块）
```

#### 2. 初始化一个"失败"标志

```bash
found=false    # 这里只是字符串 "false"，不是命令

for file in /etc/*.conf; do
    if grep -q "target" "$file"; then
        found=true
        break
    fi
done

if [ "$found" = true ]; then
    echo "找到了"
else
    echo "没找到"
fi
```

#### 3. 配合 `while` 做无限循环

```bash
# 方式一：用 true（永远成功 → 永远循环）
while true; do
    echo "跑..."
    sleep 1
done

# 方式二：用 : （冒号，和 true 等价）
while :; do
    echo "跑..."
    sleep 1
done

# 方式三：用 false 做"永不进入"的循环（没意义但语法合法）
while false; do
    echo "永远不会执行"
done
```

#### 4. 在 `&&` `||` 链中控制流程

```bash
# 强制触发 || 后面的错误处理
some_command || false    # 没意义，但说明 false 就是"失败"

# 实际用法：条件不满足时返回失败
[ -f "/etc/nginx/nginx.conf" ] || false
# 文件不存在 → [ ] 返回1 → 执行 false → 整体返回1
# 其实直接 [ -f ... ] 就够了，这里只是演示
```

#### 5. 在 `set -e` 脚本中故意触发退出

```bash
#!/bin/bash
set -e    # 任何命令失败就退出

if [ "$1" != "admin" ]; then
    echo "权限不足"
    false    # 返回1 → set -e 捕获 → 脚本立刻退出
fi

echo "只有 admin 能到这里"
```

等价于：

```bash
if [ "$1" != "admin" ]; then
    echo "权限不足"
    exit 1
fi
```

#### 6. 函数返回值

```bash
check_root() {
    if [ "$(id -u)" -ne 0 ]; then
        return 1    # 或者用 false
    fi
    return 0
}

# 也可以直接：
check_root() {
    [ "$(id -u)" -eq 0 ]    # 是root返回0，不是返回1
}

# 或者更骚的：
is_root() { [ "$(id -u)" -eq 0 ]; }
is_root && echo "是root" || echo "不是root"
```

---

### `true` / `false` / `:` 对比

| 命令 | 退出码 | 作用 |
|------|--------|------|
| `true` | 0 | 什么都不做，返回成功 |
| `false` | 1 | 什么都不做，返回失败 |
| `:` | 0 | 和 `true` 完全等价（更短） |

```bash
$ true; echo $?
0
$ false; echo $?
1
$ :; echo $?
0
```

---

### 别和这些搞混

| 写法 | 是什么 | 值 |
|------|--------|-----|
| `false`（命令） | 一个程序，返回退出码 1 | 退出码 1 |
| `"false"`（字符串） | 就是 5 个字符的字符串 | 非空字符串 → `[ ]` 里算 true！ |
| `false`（Python） | 布尔值 `False` | 不存在，Python 是 `False` |

```bash
# 坑！字符串 "false" 在 [ ] 里是真！
if [ "false" ]; then
    echo "会执行！因为非空字符串就是真"
fi

# 正确判断：
if [ "$var" = "false" ]; then    # 字符串比较
    ...
fi

if false; then                   # 执行 false 命令，退出码1，不进入
    echo "不会执行"
fi
```

---

### 一句话总结

> **`false` 就是一个"永远返回失败（退出码1）"的命令。** 它不输出任何东西，不做任何事，唯一的作用就是返回 1。在脚本里用来：占位禁用代码块、配合 `set -e` 触发退出、做 `while true` 的反面、或者在条件表达式里表示"这里算失败"。和它对应的是 `true`（永远返回 0）。
