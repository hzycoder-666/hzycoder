# `passwd` 是什么？

> 来源：`bash的passwd命令.txt` · 整理序号：16

## 目录

- 基本用法
- 常用选项
- `passwd -S` 看状态
- 它改的是哪个文件？
- 别和 `/etc/passwd` 文件搞混
- 实际场景
- 一句话总结

---

**`passwd` = password 的缩写，就是"改密码"的命令。**

```bash
$ passwd
更改用户 user 的密码。
当前密码：          ← 输入旧密码
新的密码：          ← 输入新密码
重新输入新的密码：   ← 再输一次
passwd：密码已成功更新
```

就这么简单。**改密码用的。**

---

### 基本用法

```bash
# 改自己的密码
passwd

# 改别人的密码（需要 root）
sudo passwd zhangsan

# 改 root 自己的密码
sudo passwd root
```

---

### 常用选项

```bash
passwd -l zhangsan     # 锁定账户（lock）→ 登不了
passwd -u zhangsan     # 解锁账户（unlock）
passwd -d zhangsan     # 删除密码（delete）→ 空密码登录！
passwd -S zhangsan     # 查看密码状态（status）
passwd -e zhangsan     # 强制过期（expire）→ 下次登录必须改
passwd -n 7 zhangsan   # 最少 7 天才能改密码（min）
passwd -x 90 zhangsan  # 最多 90 天必须改密码（max）
passwd -w 7 zhangsan   # 过期前 7 天提醒（warn）
```

---

### `passwd -S` 看状态

```bash
$ sudo passwd -S root
root P 07/23/2026 0 99999 7 -1
#    ↑
#    P = 有密码（Password）
#    L = 锁定（Locked）
#    NP = 没密码（No Password）
```

```bash
$ sudo passwd -S zhangsan
zhangsan L 07/01/2026 0 99999 7 -1
#        ↑
#        L = 锁定了，登不了
```

---

### 它改的是哪个文件？

```bash
/etc/shadow    ← 密码（加密后的）存在这里
/etc/passwd    ← 用户基本信息（名字、UID、shell等）
```

```bash
$ sudo cat /etc/shadow
root:$6$xYz...加密串...:19744:0:99999:7:::
zhangsan:!:19744:0:99999:7:::
#        ↑
#        ! 或 * 或 !! = 锁定/无密码
```

> 密码不是明文存的，是 **SHA-512 哈希**（`$6$` 开头）。

---

### 别和 `/etc/passwd` 文件搞混

| 东西 | 是什么 |
|------|--------|
| `passwd`（命令） | 改密码的程序 |
| `/etc/passwd`（文件） | 存用户信息的文件（名字、UID、home目录、shell） |
| `/etc/shadow`（文件） | 存密码哈希的文件（只有 root 能看） |

```bash
$ cat /etc/passwd
root:x:0:0:root:/root:/bin/bash
zhangsan:x:1000:1000::/home/zhangsan:/bin/bash
#       ↑
#       x 表示"密码在 shadow 文件里"（早期Unix密码直接存这里）
```

> 历史原因：最早密码就存在 `/etc/passwd` 里，后来觉得不安全（所有人能读），就把密码挪到了 `/etc/shadow`（只有 root 能读）。但文件名 `passwd` 留下来了。

---

### 实际场景

```bash
# 新买的服务器，给 root 设个密码
sudo passwd root

# 创建用户后设密码
sudo useradd zhangsan
sudo passwd zhangsan

# 员工离职，锁掉他的账户
sudo passwd -l zhangsan

# 忘了密码？进单用户模式 / 恢复模式重置
# （云服务器直接在控制台"重置密码"）

# 强制用户下次登录改密码
sudo passwd -e zhangsan
```

---

### 一句话总结

> **`passwd` 就是改密码的命令。** 改自己的直接 `passwd`，改别人的 `sudo passwd 用户名`。还能锁定（`-l`）、解锁（`-u`）、查状态（`-S`）。密码加密后存在 `/etc/shadow` 里，不是明文。别和 `/etc/passwd` 文件搞混——那个是存用户信息的，名字是历史遗留。
