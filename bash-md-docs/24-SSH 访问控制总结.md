# SSH 访问控制总结

> 来源：`SSH 访问控制总结.txt` · 整理序号：24

## 目录

- 一、核心问题
- 二、彻底禁止某用户 SSH 登录（三步）
- 三、更优方案：AllowGroups 白名单
- 四、速查表
- 五、一句话

---

---

### 一、核心问题

> **锁定密码 ≠ 禁止登录**

```bash
sudo passwd -l username   # 只禁了密码登录
```

如果用户之前配过 **SSH 密钥认证**，照样能免密登录，因为密钥登录看的是：

```
/home/username/.ssh/authorized_keys
```

跟密码完全无关。

---

### 二、彻底禁止某用户 SSH 登录（三步）

| 步骤 | 命令 | 作用 |
|------|------|------|
| ① 删密钥 | `sudo mv /home/username/.ssh /home/username/.ssh.bak` | 断掉密钥登录 |
| ② 踢连接 | `w \| grep username` → `sudo pkill -f pts/#` | 踢掉当前在线会话 |
| ③ 锁密码 | `sudo passwd -l username` | 双保险，禁密码登录 |

---

### 三、更优方案：AllowGroups 白名单

**思路**：不是一个个禁人，而是**只允许指定组的人登录**。

```bash
# 1. 建组
sudo groupadd sshlogin

# 2. 加人
sudo adduser alice sshlogin
sudo adduser bob sshlogin

# 3. 改配置
sudo vim /etc/ssh/sshd_config
```

添加：

```
AllowGroups sshlogin
```

```bash
# 4. 重启生效
sudo systemctl restart ssh.service
```

**效果**：不在 `sshlogin` 组的用户，无论有没有密码、有没有密钥，**一律不能 SSH 登录**。

---

### 四、速查表

| 场景 | 做法 |
|------|------|
| 临时禁一个人 | 删 `.ssh/` + 锁密码 + 踢连接 |
| 长期管控谁能登录 | `AllowGroups` 白名单 |
| 只想禁密码登录、保留密钥 | `sshd_config` 里 `PasswordAuthentication no` |
| 只想禁密钥登录、保留密码 | `sshd_config` 里 `PubkeyAuthentication no` |

---

### 五、一句话

> 锁密码只防密码登录，防不了密钥登录。要真正管控 SSH 访问，要么删 `.ssh/authorized_keys`，要么用 **`AllowGroups` 白名单**从根上控制谁能连。
