# `source` 是什么？

> 来源：`bash的source命令.txt` · 整理序号：18

## 目录

- 和 `bash script.sh` 的核心区别
- 图示
- 最常见的用途
  - 1. 让配置文件生效（不用重开终端）
  - 2. Python 虚拟环境
  - 3. nvm / conda / rbenv 等版本管理器
  - 4. 加载项目环境变量
- 对比总结
- ⚠️ 一个坑
- 一句话总结

---

一句话：**在当前 Shell 里直接执行那个文件，不开子进程。**

```bash
source script.sh    # 在当前 shell 里逐行执行
. script.sh         # 完全等价（点号是 source 的简写）
```

---

### 和 `bash script.sh` 的核心区别

```bash
# script.sh 内容：
export MY_VAR="hello"
cd /tmp
```

```bash
# 方式一：bash 执行（开子进程）
$ bash script.sh
$ echo $MY_VAR
                  # 空！子进程死了，变量带不回来
$ pwd
/home/user      # 目录没变！子进程里 cd 的

# 方式二：source 执行（当前 shell 直接跑）
$ source script.sh
$ echo $MY_VAR
hello             # ✅ 变量留下了！
$ pwd
/tmp              # ✅ 目录也变了！
```

**本质区别：**

```
bash script.sh     →  fork 一个子进程去跑  →  跑完子进程死了  →  啥也没留下
source script.sh   →  就在当前 shell 里跑  →  改了什么就是什么  →  全部生效
```

---

### 图示

```
bash script.sh:
┌─────────────────────┐
│  当前 Shell          │
│                     │
│  ┌───────────────┐  │
│  │ 子进程(新bash) │  │  ← 在里面执行 script.sh
│  │ MY_VAR=hello  │  │
│  │ cd /tmp       │  │
│  └───────┬───────┘  │
│          │ 进程结束   │
│          ↓ 销毁      │
│  当前 shell 没变化   │
└─────────────────────┘

source script.sh:
┌─────────────────────┐
│  当前 Shell          │
│                     │
│  直接执行:           │  ← 没有子进程！
│  MY_VAR=hello       │     就是在"这里"跑的
│  cd /tmp            │
│                     │
│  当前 shell 被改了   │
└─────────────────────┘
```

---

### 最常见的用途

#### 1. 让配置文件生效（不用重开终端）

```bash
# 改了 ~/.bashrc 之后
source ~/.bashrc

# 改了 ~/.bash_profile 之后
source ~/.bash_profile
```

#### 2. Python 虚拟环境

```bash
source venv/bin/activate
# 之后 python、pip 都指向虚拟环境里的
# 因为 activate 脚本改了当前 shell 的 PATH

deactivate   # 退出虚拟环境
```

> 这就是为什么必须用 `source` 而不能 `bash venv/bin/activate`——后者在子进程里改了 PATH，子进程一死就没了。

#### 3. nvm / conda / rbenv 等版本管理器

```bash
source ~/.nvm/nvm.sh
nvm use 18

source ~/miniconda3/etc/profile.d/conda.sh
conda activate myenv
```

#### 4. 加载项目环境变量

```bash
source .env          # 把 .env 里的变量加载到当前 shell
# 然后运行程序就能读到
python app.py
```

---

### 对比总结

| | `bash script.sh` | `source script.sh` |
|--|--|--|
| 进程 | 开**子进程** | **当前 shell** 执行 |
| 变量修改 | 带不回来 | 直接生效 |
| `cd` | 不影响当前目录 | 当前目录变了 |
| `exit` | 退出子进程 | **退出当前 shell！** ⚠️ |
| 需要执行权限 | 需要 `chmod +x` | **不需要** |
| shebang 行 | 有效（决定用哪个解释器） | **忽略**（用当前 shell 跑） |

---

### ⚠️ 一个坑

```bash
# script.sh 里写了：
exit 0

# 如果你 source 它：
source script.sh
# 你的终端直接关了！！！（因为 exit 在当前 shell 执行）

# 如果 bash 执行：
bash script.sh
# 只是子进程退出，你的终端没事
```

---

### 一句话总结

> **`source` = "别开子进程了，就在我这儿跑"。** 所以脚本里改的变量、目录、环境，全都直接作用在你当前 Shell 上。这就是为什么 `source ~/.bashrc`、`source venv/bin/activate` 必须用 source——你需要那些修改**留在当前 Shell 里**。
