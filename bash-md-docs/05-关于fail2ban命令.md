# Fail2ban 详解文档

> 来源：`关于fail2ban命令.txt` · 整理序号：05

## 目录

- 一、Fail2ban 是什么？
- 二、核心工作原理
  - 四大阶段
- 三、核心架构（三大组件）
  - 组件详解
- 四、安装
  - Debian / Ubuntu
  - CentOS / RHEL / Rocky
  - Arch
  - 启动
- 五、配置文件结构
- 六、核心配置详解
  - 6.1 全局默认配置 `[DEFAULT]`
  - 6.2 参数关系图
  - 6.3 常用 Action 类型
- 七、实战配置示例
  - 7.1 保护 SSH（防暴力破解）
  - 7.2 保护 Nginx（防 Web 暴力登录）

---

---

## 一、Fail2ban 是什么？

Fail2ban 是一款 **Linux 下的开源入侵防御工具**（基于 Python），核心功能：

> **实时监控系统日志 → 识别恶意行为 → 自动调用防火墙封禁攻击者 IP**

- GitHub：`https://github.com/fail2ban/fail2ban`
- 协议：GPL v2+
- 不是系统自带的，需要手动安装

---

## 二、核心工作原理

```
┌─────────────────────────────────────────────────────────────┐
│                        Fail2ban 工作流                        │
│                                                             │
│  ① 监控日志          ② 正则匹配          ③ 计数判断          │
│  ┌──────────┐      ┌──────────┐      ┌──────────────┐      │
│  │ auth.log │─────→│ Filter   │─────→│ 同一IP在     │      │
│  │ nginx.log│      │ (正则)   │      │ findtime内   │      │
│  │ ...      │      │          │      │ 失败≥maxretry│      │
│  └──────────┘      └──────────┘      └──────┬───────┘      │
│                                             │ 触发         │
│                                             ▼              │
│                                    ④ 执行动作（Action）      │
│                                    ┌──────────────┐        │
│                                    │ iptables DROP│        │
│                                    │ 或 nftables  │        │
│                                    │ 或 ufw deny  │        │
│                                    └──────────────┘        │
│                                             │              │
│                                             ▼              │
│                                    ⑤ 到期自动解封           │
│                                    （bantime 后移除规则）    │
└─────────────────────────────────────────────────────────────┘
```

### 四大阶段

| 阶段 | 说明 |
|------|------|
| **监控** | 通过 inotify / Gamin 实时跟踪日志文件变化 |
| **匹配** | 用正则表达式提取失败登录、恶意请求等模式 |
| **判定** | 同一 IP 在 `findtime` 内失败次数 ≥ `maxretry` → 触发 |
| **执行** | 调用防火墙封禁 IP，`bantime` 到期后自动解封 |

---

## 三、核心架构（三大组件）

```
Fail2ban
├── Jail（监狱）        ← 一个防护场景 = 一个 Jail
│   ├── Filter（过滤器） ← 定义"什么算恶意"（正则）
│   └── Action（动作）   ← 定义"怎么惩罚"（封IP/发邮件）
│
├── 参数控制
│   ├── maxretry   ← 允许失败几次
│   ├── findtime   ← 在多长时间内计数
│   ├── bantime    ← 封多久
│   └── ignoreip   ← 白名单（永远不封）
│
└── 后端引擎
    ├── inotify（Linux 内核文件监控）
    └── Gamin（备选）
```

### 组件详解

| 组件 | 路径 | 作用 |
|------|------|------|
| **Jail** | `/etc/fail2ban/jail.conf` / `jail.local` | 定义防护场景（SSH、Nginx 等） |
| **Filter** | `/etc/fail2ban/filter.d/*.conf` | 正则规则，匹配日志中的恶意行 |
| **Action** | `/etc/fail2ban/action.d/*.conf` | 封禁/解封/告警的具体命令 |

---

## 四、安装

### Debian / Ubuntu

```bash
sudo apt update
sudo apt install fail2ban -y
```

### CentOS / RHEL / Rocky

```bash
sudo yum install -y epel-release
sudo yum install -y fail2ban
```

### Arch

```bash
sudo pacman -S fail2ban
```

### 启动

```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

## 五、配置文件结构

```
/etc/fail2ban/
├── fail2ban.conf          ← 主配置（日志级别、socket 等，一般不动）
├── fail2ban.local         ← 主配置的本地覆盖
├── jail.conf              ← Jail 定义（默认，不要改！）
├── jail.local             ← Jail 的本地覆盖（你改这个）
├── filter.d/              ← 过滤规则目录
│   ├── sshd.conf
│   ├── nginx-http-auth.conf
│   ├── apache-auth.conf
│   └── ...
├── action.d/              ← 动作定义目录
│   ├── iptables-multiport.conf
│   ├── ufw.conf
│   ├── firewalld.conf
│   ├── sendmail-*.conf
│   └── ...
└── jail.d/                ← 额外的 jail 配置片段
```

> ⚠️ **核心原则**：永远不要改 `.conf`，只改/创建 `.local` 文件。
> 因为软件升级会覆盖 `.conf`，但不会动 `.local`。

---

## 六、核心配置详解

### 6.1 全局默认配置 `[DEFAULT]`

```ini
# /etc/fail2ban/jail.local

[DEFAULT]
# 白名单：这些 IP 永远不会被封（空格分隔）
ignoreip = 127.0.0.1/8 ::1 192.168.1.0/24 10.0.0.5

# 封禁时长（秒），-1 表示永久封禁
bantime  = 600

# 计数窗口（秒）：在这个时间内统计失败次数
findtime = 600

# 最大失败次数：超过就封
maxretry = 5

# 封禁动作（使用 iptables 封所有相关端口）
banaction = iptables-multiport

# 邮件告警（可选）
destemail = admin@example.com
sender    = fail2ban@yourserver.com
mta       = sendmail
action    = %(action_mwl)s    # 封IP + 发邮件 + 附带日志
```

### 6.2 参数关系图

```
时间轴：
|←────────── findtime (600s) ──────────→|
|                                        |
|  失败1  失败2  失败3  失败4  失败5     |
|   ×      ×      ×      ×      ×       |
|                                        |
|              达到 maxretry=5            |
|                    ↓                   |
|              触发封禁！                 |
|              封 bantime=600s            |
|                                        |
|←────────── bantime (600s) ──────────→|
|           该 IP 被 DROP               |
|                                       |
|              到期 → 自动解封            |
```

### 6.3 常用 Action 类型

| action 变量 | 含义 |
|-------------|------|
| `%(action_)s` | 只封 IP |
| `%(action_mw)s` | 封 IP + 发邮件（带 whois 信息） |
| `%(action_mwl)s` | 封 IP + 发邮件 + 附带相关日志行 |

---

## 七、实战配置示例

### 7.1 保护 SSH（防暴力破解）

```ini
# /etc/fail2ban/jail.local

[sshd]
enabled  = true
port     = ssh
filter   = sshd
logpath  = /var/log/auth.log
maxretry = 3
bantime  = 3600
findtime = 600
```

对应的 Filter（系统自带）：

```ini
# /etc/fail2ban/filter.d/sshd.conf

[Definition]
failregex = ^%(__prefix_line)sFailed password for .* from <HOST> port \d+
            ^%(__prefix_line)sInvalid user .* from <HOST>
            ^%(__prefix_line)sConnection closed by authenticating user .* <HOST>
ignoreregex =
```

> `<HOST>` 是 fail2ban 的内置占位符，自动提取 IP。

### 7.2 保护 Nginx（防 Web 暴力登录）

```ini
[nginx-http-auth]
enabled  = true
port     = http,https
filter   = nginx-http-auth
logpath  = /var/log/nginx/error.log
maxretry = 5
bantime  = 1800
```

### 7.3 防 Nginx 恶意扫描（自定义 Filter）

```ini
# /etc/fail2ban/filter.d/nginx-bad-request.conf

[Definition]
failregex = ^<HOST> .* "(GET|POST) .*(\.php|\.asp|\.env|wp-login).*" (404|403|200)
ignoreregex =
```

```ini
# jail.local 中启用
[nginx-bad-request]
enabled  = true
port     = http,https
filter   = nginx-bad-request
logpath  = /var/log/nginx/access.log
maxretry = 10
bantime  = 86400
findtime = 60
```

### 7.4 使用 UFW 作为防火墙（Ubuntu）

```ini
[DEFAULT]
banaction = ufw
```

### 7.5 使用 firewalld（CentOS/RHEL）

```ini
[DEFAULT]
banaction = firewallcmd-rich-rules
```

---

## 八、常用运维命令

```bash
# 查看服务状态
sudo systemctl status fail2ban

# 重启（改配置后）
sudo systemctl restart fail2ban

# 查看所有 jail 状态
sudo fail2ban-client status

# 查看某个 jail 详情
sudo fail2ban-client status sshd

# 手动封禁一个 IP
sudo fail2ban-client set sshd banip 45.33.32.156

# 手动解封一个 IP
sudo fail2ban-client set sshd unbanip 45.33.32.156

# 测试 filter 正则是否能匹配日志
sudo fail2ban-regex /var/log/auth.log /etc/fail2ban/filter.d/sshd.conf

# 查看当前被 ban 的 IP 数量
sudo fail2ban-client get sshd banned

# 查看日志
sudo cat /var/log/fail2ban.log
```

---

## 九、进阶配置

### 9.1 递增封禁（越犯越久）

```ini
[sshd]
enabled  = true
bantime  = 10m
bantime.increment = true
bantime.factor    = 2
bantime.maxtime   = 4w      # 最长封 4 周
```

> 第 1 次封 10 分钟，第 2 次 20 分钟，第 3 次 40 分钟……最长 4 周。

### 9.2 永久封禁 + 持久化

```ini
[sshd]
bantime = -1    # 永久封禁
```

> ⚠️ 重启后规则丢失？配合 `iptables-persistent` 或 fail2ban 的 `dbfile` 持久化：

```ini
[DEFAULT]
dbfile = /var/lib/fail2ban/fail2ban.sqlite3
```

### 9.3 邮件告警

```ini
[DEFAULT]
destemail = you@example.com
sender    = fail2ban@server.com
mta       = sendmail
action    = %(action_mwl)s
```

### 9.4 多端口防护

```ini
[sshd]
port = ssh,2222,22222    # 如果你改了 SSH 端口
```

### 9.5 自定义 Action（调用脚本）

```ini
# /etc/fail2ban/action.d/my-script.conf

[Definition]
actionban   = /usr/local/bin/block-ip.sh <ip>
actionunban = /usr/local/bin/unblock-ip.sh <ip>
```

---

## 十、Fail2ban vs 其他方案

| 方案 | 层级 | 特点 |
|------|------|------|
| **PAM (pam_faillock)** | 系统内核级 | 锁账户，不封 IP |
| **iptables 手动规则** | 网络层 | 静态规则，不能动态响应 |
| **Fail2ban** | 应用层 → 网络层 | 动态、自动、基于日志 |
| **云安全组** | 云平台层 | 在系统外面，管不了登录失败 |
| **WAF / IDS / IPS** | 网络边界 | 企业级，重量级 |
| **CrowdSec** | 新一代 | 社区共享黑名单，fail2ban 的现代替代 |

> Fail2ban 的定位：**单机、轻量、够用、免费**。

---

## 十一、注意事项与最佳实践

### ✅ 该做的

| 项目 | 说明 |
|------|------|
| 白名单一定配 | `ignoreip` 加上你自己的 IP，防止把自己锁外面 |
| 用 `.local` 文件 | 永远不改 `.conf` |
| 改配置后重启 | `systemctl restart fail2ban` |
| 配合密钥登录 | SSH 禁密码 + fail2ban 双保险 |
| 定期看日志 | `/var/log/fail2ban.log` |
| 测试正则 | 用 `fail2ban-regex` 验证 |

### ❌ 不该做的

| 项目 | 说明 |
|------|------|
| 不要 bantime 太短 | 60 秒没意义，攻击者换个 IP 就来了 |
| 不要 maxretry=1 | 正常用户输错一次密码就被封了 |
| 不要只靠 fail2ban | 它是辅助，不是唯一防线 |
| 不要忽略日志轮转 | logrotate 后 fail2ban 要能重新打开文件 |

---

## 十二、Fail2ban 的局限性

| 局限 | 说明 |
|------|------|
| 只防"有日志"的攻击 | 没有日志 = 看不到 = 防不了 |
| 对分布式暴力破解效果有限 | 每个 IP 只试 1 次，不触发阈值 |
| 不能防 0day | 它只认模式，不懂漏洞 |
| 依赖日志格式 | 软件升级改了日志格式，正则就失效了 |
| 单点防护 | 只管本机，不管集群 |

> 所以生产环境通常是：**云安全组 + fail2ban + PAM + 密钥登录 + 日志审计** 组合使用。

---

## 十三、一句话总结

> Fail2ban = **一个 7×24 小时不睡觉的保安**，
> 盯着监控（日志），发现有人连续撬锁（密码错误）超过次数，
> 直接把人拖出去（封 IP），到期再放回来，
> 越犯关越久，不用你操心。
>
> 它不是万能的，但对于单机服务器来说，
> 是**性价比最高的第一道自动化防线**。
