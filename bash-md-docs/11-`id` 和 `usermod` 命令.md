# `id` 和 `usermod` 命令

> 来源：``id` 和 `usermod` 命令.txt` · 整理序号：11

## 目录

- 一、`id` — 查看用户/组信息
  - 基本用法
  - 输出解读
  - 常用选项
  - 实际用途
- 二、`usermod` — 修改用户属性
  - 常用操作
    - ① 加入组（最常用！）
    - ② 改用户名
    - ③ 改 home 目录
    - ④ 改默认 shell
    - ⑤ 改 UID
    - ⑥ 锁定 / 解锁账户
    - ⑦ 设置账户过期时间
    - ⑧ 改用户描述/备注
  - 选项速查表
- 三、`id` + `usermod` 配合使用
- 四、相关命令对比

---

---

## 一、`id` — 查看用户/组信息

**`id` = identity，查看"我是谁"或"他是谁"。**

### 基本用法

```bash
# 查看自己
$ id
uid=1000(zhangsan) gid=1000(zhangsan) groups=1000(zhangsan),27(sudo),998(docker)

# 查看别人
$ id deploy
uid=1001(deploy) gid=1001(deploy) groups=1001(deploy),27(sudo)

# 查看 root
$ id root
uid=0(root) gid=0(root) groups=0(root)
```

### 输出解读

```
uid=1000(zhangsan) gid=1000(zhangsan) groups=1000(zhangsan),27(sudo),998(docker)
 │                │                    │
 │                │                    └── 属于哪些组（可多个）
 │                └── 主组（primary group）
 └── 用户ID + 用户名
```

| 字段 | 含义 |
|------|------|
| `uid` | 用户 ID（0 = root） |
| `gid` | 主组 ID |
| `groups` | 所有所属组 |

### 常用选项

```bash
id -u              # 只输出 UID 数字
# 1000

id -un             # 只输出用户名（= whoami）
# zhangsan

id -g              # 只输出主组 GID
# 1000

id -gn             # 只输出主组名
# zhangsan

id -G              # 输出所有组 GID
# 1000 27 998

id -Gn             # 输出所有组名
# zhangsan sudo docker

id -u deploy       # 查别人的 UID
# 1001

id -Z              # SELinux 安全上下文（CentOS/RHEL）
```

### 实际用途

```bash
# 判断是不是 root
if [ $(id -u) -eq 0 ]; then
    echo "你是 root"
fi

# 判断用户是否在某个组
id -Gn zhangsan | grep -q docker && echo "有docker权限"

# 脚本里获取当前用户名
USER=$(id -un)
```

---

## 二、`usermod` — 修改用户属性

**`usermod` = user modify，改已有用户的各种属性。**

> 注意：是改**已有**用户。创建用 `useradd`，删除用 `userdel`。

### 常用操作

#### ① 加入组（最常用！）

```bash
# 把用户加入 docker 组（-aG = append Group，追加）
sudo usermod -aG docker zhangsan

# 加入多个组
sudo usermod -aG docker,sudo,nginx zhangsan

# 验证
id zhangsan
# groups=1000(zhangsan),27(sudo),998(docker)
```

> ⚠️ **`-a` 不能忘！** 没有 `-a` 会**覆盖**所有组，只剩你指定的那个！

```bash
# ❌ 危险！会把 zhangsan 从其他所有组踢出去！
sudo usermod -G docker zhangsan

# ✅ 正确：追加到 docker 组，其他组不动
sudo usermod -aG docker zhangsan
```

#### ② 改用户名

```bash
sudo usermod -l newname oldname
# 把 oldname 改名为 newname（登录名变了）
```

#### ③ 改 home 目录

```bash
sudo usermod -d /home/newdir -m zhangsan
# -d 指定新路径
# -m 把旧 home 的文件搬过去（move）
```

#### ④ 改默认 shell

```bash
sudo usermod -s /bin/zsh zhangsan
# 以后他登录就是 zsh 了

sudo usermod -s /usr/sbin/nologin zhangsan
# 禁止登录（系统服务账户常用）
```

#### ⑤ 改 UID

```bash
sudo usermod -u 2000 zhangsan
# 把 UID 从 1000 改成 2000
```

#### ⑥ 锁定 / 解锁账户

```bash
sudo usermod -L zhangsan    # 锁定（Lock）→ 登不了
sudo usermod -U zhangsan    # 解锁（Unlock）

# 和 passwd -l / -u 效果类似
```

#### ⑦ 设置账户过期时间

```bash
sudo usermod -e 2026-12-31 zhangsan
# 2026年底账户自动失效

sudo usermod -e "" zhangsan
# 取消过期（永不过期）
```

#### ⑧ 改用户描述/备注

```bash
sudo usermod -c "张三 - 运维部" zhangsan
```

---

### 选项速查表

| 选项 | 含义 | 示例 |
|------|------|------|
| `-aG` | 追加到组（append Group） | `usermod -aG docker user` |
| `-G` | 设置附属组（覆盖！） | `usermod -G docker,sudo user` |
| `-l` | 改登录名（login） | `usermod -l new old` |
| `-d` | 改 home 目录 | `usermod -d /home/new user` |
| `-m` | 移动 home 内容（配合 -d） | `usermod -d /home/new -m user` |
| `-s` | 改 shell | `usermod -s /bin/zsh user` |
| `-u` | 改 UID | `usermod -u 2000 user` |
| `-g` | 改主组 | `usermod -g newgroup user` |
| `-L` | 锁定 | `usermod -L user` |
| `-U` | 解锁 | `usermod -U user` |
| `-e` | 过期日期 | `usermod -e 2026-12-31 user` |
| `-c` | 备注（comment） | `usermod -c "张三" user` |

---

## 三、`id` + `usermod` 配合使用

```bash
# 场景：给用户加 docker 权限

# 1. 先看当前状态
id zhangsan
# uid=1000(zhangsan) gid=1000(zhangsan) groups=1000(zhangsan)

# 2. 加入 docker 组
sudo usermod -aG docker zhangsan

# 3. 再看
id zhangsan
# uid=1000(zhangsan) gid=1000(zhangsan) groups=1000(zhangsan),998(docker)  ← 多了

# 4. 用户需要重新登录才生效（或 newgrp docker）
```

```bash
# 场景：员工离职

# 1. 看看他在哪些组
id zhangsan

# 2. 锁定账户
sudo usermod -L zhangsan

# 3. 设过期（双保险）
sudo usermod -e 2026-07-23 zhangsan

# 4. 确认
sudo passwd -S zhangsan
# zhangsan L ...   ← L = Locked ✅
```

---

## 四、相关命令对比

| 命令 | 作用 |
|------|------|
| `useradd` | **创建**用户 |
| `usermod` | **修改**用户 |
| `userdel` | **删除**用户 |
| `id` | **查看**用户/组信息 |
| `groups` | 查看用户属于哪些组（`id -Gn` 的简版） |
| `whoami` | 当前用户名（`id -un` 的简版） |
| `passwd` | 改密码 / 锁定解锁 |
| `groupadd` | 创建组 |
| `groupmod` | 修改组 |
| `groupdel` | 删除组 |

---

## 五、一句话总结

> **`id`** = 查看用户是谁、UID 多少、属于哪些组。只读，不改任何东西。
>
> **`usermod`** = 修改已有用户的属性：加组（`-aG`）、改 shell（`-s`）、改 home（`-d -m`）、锁定（`-L`）、改过期（`-e`）等。
>
> 最高频的组合：`sudo usermod -aG docker zhangsan` 加组，然后 `id zhangsan` 验证。**`-a` 千万别忘，否则覆盖所有组。**
