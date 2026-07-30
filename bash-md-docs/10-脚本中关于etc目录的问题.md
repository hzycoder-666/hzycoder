# /etc/passwd 与 /etc/group 总结文档

> 来源：`脚本中关于etc目录的问题.txt` · 整理序号：10

## 目录

- 一、/etc/passwd
  - 1.1 作用
  - 1.2 格式
  - 1.3 字段详解
  - 1.4 特殊用户
  - 1.5 相关命令
- 二、/etc/group
  - 2.1 作用
  - 2.2 格式
  - 2.3 字段详解
  - 2.4 主组 vs 附加组
  - 2.5 相关命令
- 三、两者的关系
- 四、文件权限中的体现
- 五、速查对比表
- 六、用 IFS 读取（实战）

---

---

## 一、/etc/passwd

### 1.1 作用

> 存储系统中**所有用户的基本信息**。
> 注意：名字叫 "passwd"，但**密码并不在这里**（历史遗留命名）。

- 所有用户都能读取（`-rw-r--r--`）
- 密码实际存储在 `/etc/shadow`（仅 root 可读）

### 1.2 格式

每行一个用户，共 **7 个字段**，用 `:` 分隔：

```
用户名:密码占位符:UID:GID:描述:家目录:登录Shell
```

**示例：**

```
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
zhangsan:x:1000:1000:张三:/home/zhangsan:/bin/bash
```

### 1.3 字段详解

| 序号 | 字段 | 示例 | 说明 |
|:---:|------|------|------|
| ① | 用户名 | `zhangsan` | 登录名，唯一 |
| ② | 密码占位符 | `x` | `x` = 密码在 `/etc/shadow`；`*` 或 `!` = 禁止登录 |
| ③ | UID | `1000` | 用户ID。`0`=root，`1~999`=系统用户，`≥1000`=普通用户 |
| ④ | GID | `1000` | 主组ID，对应 `/etc/group` 中的组 |
| ⑤ | 描述 | `张三` | 全名/备注，可为空 |
| ⑥ | 家目录 | `/home/zhangsan` | 登录后默认所在目录 |
| ⑦ | 登录Shell | `/bin/bash` | 登录后启动的程序；`/usr/sbin/nologin` = 禁止交互登录 |

### 1.4 特殊用户

| 用户 | UID | 用途 |
|------|-----|------|
| `root` | 0 | 超级管理员 |
| `daemon`、`nobody` | 1~999 | 系统服务运行用，不可登录 |
| 普通用户 | ≥1000 | 真人使用 |

### 1.5 相关命令

```bash
cat /etc/passwd              # 查看所有用户
getent passwd zhangsan       # 查某个用户
id zhangsan                  # 查看 UID/GID/所属组
cat /etc/shadow              # 查看密码哈希（需 root）
```

---

## 二、/etc/group

### 2.1 作用

> 存储系统中**所有组（group）的信息**。
> 用于管理文件权限中的"组权限"以及用户的组归属关系。

- 所有用户都能读取（`-rw-r--r--`）
- 组密码（极少使用）存储在 `/etc/gshadow`

### 2.2 格式

每行一个组，共 **4 个字段**，用 `:` 分隔：

```
组名:组密码占位符:GID:组成员列表
```

**示例：**

```
root:x:0:
sudo:x:27:zhangsan,lisi
developers:x:1001:zhangsan,wangwu,zhaoliu
docker:x:999:zhangsan
```

### 2.3 字段详解

| 序号 | 字段 | 示例 | 说明 |
|:---:|------|------|------|
| ① | 组名 | `developers` | 组的名称，唯一 |
| ② | 组密码占位符 | `x` | `x` = 密码在 `/etc/gshadow`；通常不使用组密码 |
| ③ | GID | `1001` | 组ID。`0`=root组，`1~999`=系统组，`≥1000`=普通组 |
| ④ | 成员列表 | `zhangsan,wangwu` | 属于该组的用户，逗号分隔，**可为空** |

### 2.4 主组 vs 附加组

```
zhangsan:x:1000:1000:张三:/home/zhangsan:/bin/bash
                         ↑
                    主组 GID=1000（在 /etc/passwd 中指定）
```

```
sudo:x:27:zhangsan,lisi
              ↑
         附加组（在 /etc/group 第4字段中列出）
```

| 类型 | 在哪里定义 | 数量 |
|------|-----------|------|
| **主组** | `/etc/passwd` 第 ④ 字段（GID） | 每用户**只有 1 个** |
| **附加组** | `/etc/group` 第 ④ 字段（成员列表） | 可以有**多个** |

> 创建文件时，文件的组 = 创建者的**主组**。

### 2.5 相关命令

```bash
cat /etc/group               # 查看所有组
getent group developers      # 查某个组
groups zhangsan              # 查看某用户属于哪些组
groupadd developers          # 新建组
usermod -aG docker zhangsan  # 把用户加入附加组
```

---

## 三、两者的关系

```
/etc/passwd（用户）              /etc/group（组）
┌─────────────────────┐        ┌─────────────────────┐
│ zhangsan:x:1000:1000│──GID──→│ zhangsan:x:1000:    │  ← 主组
│                     │        │                     │
│                     │        │ sudo:x:27:zhangsan  │  ← 附加组
│                     │        │ docker:x:999:zhangsan│ ← 附加组
└─────────────────────┘        └─────────────────────┘
```

> - `/etc/passwd` 的 GID 字段 → 指向用户的**主组**
> - `/etc/group` 的成员列表 → 记录用户的**附加组**

---

## 四、文件权限中的体现

```bash
ls -l /etc/passwd
-rw-r--r-- 1 root root 2048 Jul 23 10:00 /etc/passwd
 ↑  ↑   ↑   ↑    ↑
 │  │   │   │    └── 组名（来自 /etc/group）
 │  │   │   └─────── 用户名（来自 /etc/passwd）
 │  │   └─────────── 其他用户权限
 │  └─────────────── 组权限
 └────────────────── 所有者权限
```

> 系统通过 UID/GID（数字）判断权限，显示时再查 `/etc/passwd` 和 `/etc/group` 翻译成名字。

---

## 五、速查对比表

| | /etc/passwd | /etc/group |
|--|-------------|------------|
| **作用** | 用户信息 | 组信息 |
| **字段数** | 7 | 4 |
| **分隔符** | `:` | `:` |
| **密码存储** | `/etc/shadow` | `/etc/gshadow` |
| **关键ID** | UID（第3字段） | GID（第3字段） |
| **权限** | 所有人可读 | 所有人可读 |
| **每行代表** | 一个用户 | 一个组 |

---

## 六、用 IFS 读取（实战）

```bash
# 读取 /etc/passwd
IFS=":"
while read user pass uid gid desc home shell; do
    echo "用户=$user  UID=$uid  Shell=$shell"
done < /etc/passwd

# 读取 /etc/group
IFS=":"
while read group pass gid members; do
    echo "组=$group  GID=$gid  成员=$members"
done < /etc/group
```

---

> 📌 **核心记忆**：`/etc/passwd` 管"人"，`/etc/group` 管"组"，两者通过 **GID** 关联。
