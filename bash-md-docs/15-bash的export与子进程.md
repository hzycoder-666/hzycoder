# 进程结束就没了

> 来源：`bash的export与子进程.txt` · 整理序号：15

## 目录

- 生命周期
- 那怎么"永久生效"？
- 对比
- 一个常见误区
- 一句话总结

---

**`export` 不是永久的。** 它只活在当前 Shell 进程（及其子进程）里，Shell 一关，全没了。

```bash
$ export MY_VAR="hello"
$ echo $MY_VAR
hello

$ bash          # 开子 shell
$ echo $MY_VAR
hello           # 子进程能看到（继承）

$ exit          # 子 shell 退出

$ exit          # 当前 shell 也退出

# 重新打开终端：
$ echo $MY_VAR
                # 空的，没了
```

---

### 生命周期

```
你打开终端 → bash 进程启动
  │
  ├── export A=1      ← A 活在这个 bash 进程的内存里
  ├── export B=2      ← B 也是
  │
  ├── python app.py   ← 子进程继承了 A、B
  │     └── 进程结束，它那份 A、B 释放
  │
  ├── bash script.sh  ← 子进程继承了 A、B
  │     └── 脚本结束，释放
  │
  └── 你关掉终端 / exit
        └── bash 进程死亡，A、B 彻底消失
```

> 环境变量存在**进程内存**里，不是写在磁盘上的。进程死 = 变量死。

---

### 那怎么"永久生效"？

把 `export` 写进**配置文件**，每次开 Shell 自动执行：

| 文件 | 何时执行 | 适合放什么 |
|------|----------|------------|
| `~/.bashrc` | 每次开**交互式非登录** shell（开终端） | 个人常用变量、alias |
| `~/.bash_profile` / `~/.profile` | **登录** shell（SSH 登录、tty） | PATH、JAVA_HOME 等 |
| `/etc/environment` | 所有用户登录时 | 系统级变量 |
| `/etc/profile.d/*.sh` | 所有用户登录时 | 系统级脚本 |

```bash
# 写进 ~/.bashrc，以后每次开终端都自动 export
echo 'export MY_VAR="hello"' >> ~/.bashrc

# 让当前终端立刻生效（不用重开）
source ~/.bashrc
```

---

### 对比

| 方式 | 生效范围 | 持久性 |
|------|----------|--------|
| `export A=1`（命令行敲） | 当前 Shell + 子进程 | **关终端就没了** |
| 写进 `~/.bashrc` | 每次开新终端都有 | "永久"（文件在就在） |
| 写进 `/etc/environment` | 所有用户所有会话 | "永久" |
| `A=1 command`（行前缀） | 只对这一条命令 | 命令跑完就没了 |
| 程序里 `os.environ["A"]="1"` | 只在该进程内 | 进程退出就没了 |

---

### 一个常见误区

```bash
# 在 script.sh 里：
export MY_VAR="hello"

# 执行：
bash script.sh
echo $MY_VAR    # 空！

# 因为 bash script.sh 是子进程，export 只在子进程里生效
# 子进程退出，变量就没了，传不回父 shell

# 想让它影响当前 shell，得用 source：
source script.sh
echo $MY_VAR    # hello ✅（在当前 shell 里执行的）
```

---

### 一句话总结

> **`export` 只是"当前进程活着的时候有效"。** 进程一死，变量就没了。想"永久"，就把 `export` 那行写进 `~/.bashrc` 之类的配置文件里，让每次开 Shell 都重新执行一遍。
