# `set` 是什么？

> 来源：`关于bash的set是什么.txt` · 整理序号：03

## 目录

- 一、改 Shell 行为（最常用）
  - 短选项
  - 长选项（`-o`）
  - 关闭（把 `-` 换成 `+`）
  - 查看当前所有设置
- 二、设置位置参数（`$1 $2 $3 ...`）
- 三、调试神器 `set -x`
- 四、常用组合
- 五、`set` vs `export` vs `env`
- 六、`set` 在不同上下文
- 一句话总结

---

**`set` 是 Shell 的内置命令，用来：① 修改 Shell 的行为（开关各种选项）② 设置位置参数。**

你可以把它理解成：**Shell 的"设置面板"。**

```bash
set -e      # 打开某个设置
set +e      # 关闭某个设置
set -o xxx  # 用长名字打开
set +o xxx  # 用长名字关闭
```

> `set` 本身不"做事"，它只是**改 Shell 的运行规则**。

---

### 一、改 Shell 行为（最常用）

#### 短选项

```bash
set -e      # 遇错即停（errexit）
set -u      # 未定义变量报错（nounset）
set -x      # 打印每条执行的命令（调试用）
set -f      # 禁止通配符展开（globbing）
set -n      # 只检查语法，不执行（语法检查）
set -v      # 打印读到的每一行（类似 -x 但更原始）
set -h      # 记住命令路径（hash，默认开启）
set -b      # 后台任务完成立刻通知
```

#### 长选项（`-o`）

```bash
set -o errexit      # = set -e
set -o nounset      # = set -u
set -o pipefail     # 管道任一环节失败 → 整体失败
set -o xtrace       # = set -x
set -o noclobber    # 禁止 > 覆盖已有文件
set -o vi           # 命令行编辑用 vi 模式
set -o emacs        # 命令行编辑用 emacs 模式（默认）
```

#### 关闭（把 `-` 换成 `+`）

```bash
set +e      # 关闭"遇错即停"
set +x      # 关闭调试输出
set +u      # 允许未定义变量
```

#### 查看当前所有设置

```bash
set -o      # 列出所有选项及开关状态
```

输出类似：

```
allexport       off
braceexpand     on
emacs           on
errexit         off      ← set -e 后变 on
hashall         on
nounset         off      ← set -u 后变 on
pipefail        off      ← set -o pipefail 后变 on
xtrace          off      ← set -x 后变 on
...
```

---

### 二、设置位置参数（`$1 $2 $3 ...`）

```bash
set -- apple banana cherry

echo $1    # apple
echo $2    # banana
echo $3    # cherry
echo $#    # 3
echo $@    # apple banana cherry
```

```bash
# 实际用途：把变量变成参数来处理
files="a.txt b.txt c.txt"
set -- $files
echo $#    # 3（变成了3个参数）

# 或者处理命令输出
set -- $(ls *.txt)
echo "有 $# 个txt文件"
```

> `--` 表示"后面的都是参数"，防止以 `-` 开头的值被当成选项。

---

### 三、调试神器 `set -x`

```bash
#!/bin/bash
set -x    # 开启调试

name="张三"
echo "你好，$name"
```

输出：

```
+ name=张三
+ echo '你好，张三'
你好，张三
```

每行命令执行前，先打印 `+ 命令原文`（变量已展开）。

```bash
# 局部调试：
set -x
some_tricky_command    # 这段会打印执行过程
set +x
```

---

### 四、常用组合

```bash
#!/bin/bash
set -euo pipefail    # 生产脚本标配（三合一）
```

| 组合 | 含义 |
|------|------|
| `set -e` | 命令失败 → 退出 |
| `set -u` | 用了没定义的变量 → 退出 |
| `set -o pipefail` | 管道任何一环失败 → 整体失败 |
| `set -x` | 调试：打印每条命令 |
| `set -euo pipefail` | 以上前三个合体 |

---

### 五、`set` vs `export` vs `env`

| 命令 | 作用 |
|------|------|
| `set` | 改 **Shell 自身行为**（选项/参数） |
| `export` | 把变量**传给子进程**（环境变量） |
| `env` | 在**新环境**里运行命令 |

```bash
set -e              # 改 Shell 行为
export PATH=/x:$PATH   # 改环境变量（子进程可见）
env VAR=1 ./script.sh  # 临时给一个命令设环境变量
```

---

### 六、`set` 在不同上下文

| 场景 | 含义 |
|------|------|
| Bash `set -e` | 改 Shell 选项 |
| Bash `set -- a b c` | 设位置参数 |
| Python `set()` | 集合数据类型（完全无关） |
| C `set` 系列函数 | 设置值（`setsockopt` 等） |
| SQL `SET` | 设置变量/配置 |

---

### 一句话总结

> **`set` = Shell 的"设置"命令。** 它不执行任何业务逻辑，只改 Shell 自身的运行规则：`set -e` 遇错停、`set -u` 未定义变量停、`set -x` 打印调试、`set -- a b c` 设位置参数。`-` 是开，`+` 是关，`set -o` 看全部状态。它就是一个开关面板。
