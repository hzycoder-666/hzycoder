# SSH 安全加固完整流程

> 来源：`SSH 安全加固完整流程.txt` · 整理序号：23

## 目录

- ⚠️ 操作前必读
- 第一步：创建普通用户
- 第二步：配置 SSH 密钥登录
  - 在你自己的电脑上（不是服务器！）
  - 把公钥传到服务器
  - 验证密钥登录
- 第三步：修改 SSH 配置
- 第四步：检查配置语法
- 第五步：重启 SSH 服务
- 第六步：测试（关键！）
- 第七步：防火墙放行（如果改了端口）
- 完整配置参考
- 万一把自己锁了怎么办？
- 操作顺序速查
- 一句话总结

---

> 目标：禁用 root 登录 → 禁止密码登录 → 只允许密钥登录 → 创建普通用户

---

### ⚠️ 操作前必读

```
顺序很重要！搞反了会把自己锁在外面！

正确顺序：
  ① 先创建用户 + 配好密钥
  ② 测试新用户能密钥登录
  ③ 再禁 root、禁密码
  ④ 再测试一次

千万别先禁了再配！
```

---

### 第一步：创建普通用户

```bash
# 创建用户（比如叫 deploy）
sudo adduser deploy

# 按提示设置密码（这个密码以后用不到了，但先设一个）
# 设置全名等信息可以直接回车跳过

# 加入 sudo 组（让他能执行管理员命令）
sudo usermod -aG sudo deploy

# 验证
id deploy
# uid=1001(deploy) gid=1001(deploy) groups=1001(deploy),27(sudo)
```

```bash
# 测试 sudo 能用
su - deploy
sudo whoami
# 输出 root → ✅ 没问题
exit
```

---

### 第二步：配置 SSH 密钥登录

#### 在你自己的电脑上（不是服务器！）

```bash
# 生成密钥对（如果还没有的话）
ssh-keygen -t ed25519 -C "my-server-key"

# 一路回车（或设个 passphrase 更安全）
# 生成：
#   ~/.ssh/id_ed25519       ← 私钥（绝对不能给别人）
#   ~/.ssh/id_ed25519.pub   ← 公钥（放到服务器上）
```

#### 把公钥传到服务器

```bash
# 方法一：ssh-copy-id（最简单）
ssh-copy-id deploy@你的服务器IP

# 方法二：手动复制
cat ~/.ssh/id_ed25519.pub | ssh deploy@你的服务器IP "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

#### 验证密钥登录

```bash
# 新开一个终端窗口！！！（别关当前的 root 连接！）
ssh deploy@你的服务器IP

# 能进去 → ✅ 继续下一步
# 进不去 → 别动！先排查问题！
```

---

### 第三步：修改 SSH 配置

```bash
# 用 deploy 用户操作（或继续用 root）
sudo vim /etc/ssh/sshd_config
```

找到并修改这几行：

```bash
# ===== 核心三项 =====

# ① 禁止 root 登录
PermitRootLogin no

# ② 禁止密码登录（只允许密钥）
PasswordAuthentication no

# ③ 禁止空密码
PermitEmptyPasswords no

# ===== 建议加上 =====

# 禁用 PAM 密码认证（双保险）
ChallengeResponseAuthentication no
KbdInteractiveAuthentication no

# 只允许特定用户登录（可选，更严格）
AllowUsers deploy

# 改默认端口（可选，防扫描）
Port 2222

# 限制登录尝试次数
MaxAuthTries 3

# 禁用不用的认证方式
HostbasedAuthentication no
```

> **注意：** 如果文件里这些行前面有 `#`，要去掉 `#` 才生效。

```bash
# 改之前：
#PermitRootLogin prohibit-password     ← 注释状态，用默认值
#PasswordAuthentication yes            ← 注释状态，默认允许密码

# 改之后：
PermitRootLogin no                     ← 去掉 #，改成 no
PasswordAuthentication no              ← 去掉 #，改成 no
```

---

### 第四步：检查配置语法

```bash
sudo sshd -t
# 没输出 → ✅ 语法正确
# 有输出 → ❌ 有错误，改完再试
```

---

### 第五步：重启 SSH 服务

```bash
sudo systemctl restart sshd
# 或者（老系统）：
sudo systemctl restart ssh
```

> ⚠️ **不要关闭当前终端窗口！** 万一改错了还能救回来。

---

### 第六步：测试（关键！）

**新开一个终端窗口：**

```bash
# 测试1：deploy 密钥登录
ssh -p 2222 deploy@你的服务器IP
# 能进去 → ✅

# 测试2：root 应该登不了
ssh -p 2222 root@你的服务器IP
# Permission denied → ✅ 正确！

# 测试3：密码登录应该不行
ssh -p 2222 deploy@你的服务器IP
# 如果弹出输入密码 → ❌ 配置没生效！
# 如果直接 Permission denied → ✅ 正确！
```

**全部通过后再关闭旧的 root 终端！**

---

### 第七步：防火墙放行（如果改了端口）

```bash
# 如果改了端口为 2222：
sudo ufw allow 2222/tcp
sudo ufw reload

# 阿里云/腾讯云：去控制台安全组里放行 2222 端口！
# 这步忘了 = 彻底进不去！
```

---

### 完整配置参考

```bash
# /etc/ssh/sshd_config 关键部分

Port 2222                          # 改端口（可选）
PermitRootLogin no                 # 禁 root
PasswordAuthentication no          # 禁密码
PermitEmptyPasswords no            # 禁空密码
ChallengeResponseAuthentication no # 禁交互式密码
KbdInteractiveAuthentication no    # 禁键盘交互
PubkeyAuthentication yes           # 允许公钥（默认就是yes）
MaxAuthTries 3                     # 最多试3次
AllowUsers deploy                  # 只允许 deploy 登录（可选）
X11Forwarding no                   # 关 X11
ClientAliveInterval 300            # 5分钟无操作发心跳
ClientAliveCountMax 2              # 2次无响应断开
```

---

### 万一把自己锁了怎么办？

| 情况 | 救法 |
|------|------|
| 改了配置但没重启 sshd | 当前连接还在，赶紧改回来 |
| 重启了，新连接进不去 | 阿里云控制台 → **VNC 远程连接** → 改配置 |
| 改了端口，安全组没放行 | 控制台 → 安全组 → 加规则 |
| 彻底进不去 | 控制台 → 重置密码 / 重装系统 |

> **阿里云/腾讯云都有 VNC 控制台（网页版终端），不依赖 SSH，永远能进去。所以别怕。**

---

### 操作顺序速查

```
① adduser deploy && usermod -aG sudo deploy
② 本地 ssh-keygen → ssh-copy-id deploy@IP
③ 新窗口测试 ssh deploy@IP → 能进 ✅
④ sudo vim /etc/ssh/sshd_config → 改三项
⑤ sudo sshd -t → 语法检查
⑥ sudo systemctl restart sshd
⑦ 新窗口再测 → 密钥能进、root进不去、密码进不去 ✅
⑧ 确认没问题 → 关掉旧 root 窗口
```

---

### 一句话总结

> **先建用户配密钥、测通了再禁 root 禁密码。** 核心就改三行：`PermitRootLogin no`、`PasswordAuthentication no`、`PermitEmptyPasswords no`。改之前一定先确认密钥登录能用，改完一定新开窗口测试，旧窗口别关。云服务器有 VNC 兜底，不会真锁死。
