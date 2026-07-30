# `export` 是什么？

> 来源：`bash的export初识.txt` · 整理序号：14

## 目录

- 先理解：Shell 里两种变量
- 直观演示
- 为什么需要它？
- 常见用法
- 经典场景
- 和 `local` 的对比
- 一句话总结

---

一句话：**把变量从"当前 Shell 私有"变成"子进程也能看到"。**

---

### 先理解：Shell 里两种变量

```bash
A="hello"          # 普通变量（局部/Shell变量）
export B="world"   # 环境变量（导出变量）
```

| | 普通变量 `A` | 环境变量 `export B` |
|--|--|--|
| 当前 Shell 能用 | ✅ | ✅ |
| 子进程（子脚本、子命令）能看到 | ❌ | ✅ |
| `env` 命令能看到 | ❌ | ✅ |
| 子 Shell `( )` 能看到 | ✅（fork复制） | ✅ |

---

### 直观演示

```bash
#!/bin/bash

A="没export"
export B="export了"

# 启动一个子进程（新 bash）
bash -c 'echo "A=[$A]  B=[$B]"'
# 输出：A=[]  B=[export了]
#        ↑ 看不到！    ↑ 看到了！
```

```bash
# 用 env 查看
A="没export"
export B="export了"

env | grep -E "^[AB]="
# B=export了
#（A 根本不在列表里）
```

---

### 为什么需要它？

```
你的 Shell
├── 变量 A="hello"     ← 只有自己能看
├── 变量 B="world"     ← 只有自己能看
│
├── 启动子进程: gcc ...
│     └── 看不到 A、B（除非 export）
│
├── 启动子进程: python script.py
│     └── 看不到 A、B（除非 export）
│
└── export PATH="/usr/bin:..."
      └── 所有子进程都能找到命令 ✅
```

> 你敲的每条命令（`ls`、`python`、`gcc`）都是当前 Shell 的**子进程**。如果不 export，它们根本不知道那些变量的存在。

---

### 常见用法

```bash
# 1. 声明并导出
export PATH="/usr/local/bin:$PATH"
export JAVA_HOME="/usr/lib/jvm/java-17"

# 2. 先赋值，后导出
EDITOR="vim"
export EDITOR

# 3. 只对一条命令临时导出
LANG=C ls -l
# 等价于：
export LANG=C; ls -l; unset LANG   # 但上面那行更干净

# 4. 导出函数（bash 特有）
export -f my_func

# 5. 取消导出
export -n B
```

---

### 经典场景

| 场景 | 例子 |
|------|------|
| 让子程序找到路径 | `export PATH=...` |
| 让子程序知道配置 | `export DATABASE_URL=...` |
| 让 `make` 传递变量 | `export CC=gcc` |
| 让子脚本读到变量 | `export MY_VAR=123; ./child.sh` |
| 临时改 locale | `LC_ALL=C sort file` |

---

### 和 `local` 的对比

```bash
#!/bin/bash

export GLOBAL_VAR="全局+导出"    # 所有子进程可见
LOCAL_VAR="只在当前Shell"        # 子进程看不到

my_func() {
    local FUNC_VAR="只在函数内"  # 函数外都看不到
    echo $GLOBAL_VAR             # ✅
    echo $LOCAL_VAR              # ✅
    echo $FUNC_VAR               # ✅
}

my_func
echo $FUNC_VAR                   # ❌ 空
```

**可见范围从大到小：**

```
export 变量  >  普通变量  >  local 变量
（子进程可见）  （当前Shell）  （当前函数）
```

---

### 一句话总结

> **`export` = 把变量"公布"出去**，让你启动的所有子进程（命令、脚本、程序）都能通过环境变量读到它。不 export 的变量，只是你当前 Shell 的"私人笔记"，别人看不到。
