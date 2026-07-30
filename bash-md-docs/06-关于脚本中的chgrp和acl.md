# 关于脚本中的chgrp和acl

> 来源：`关于脚本中的chgrp和acl.txt` · 整理序号：06

对，这两个是 Linux 权限体系里的“进阶一点”的工具。

你已经知道：

```text
chown 管所有者
chmod 管权限
```

那：

```text
chgrp 管所属组
ACL 管更细粒度的权限
```

---

**chgrp 是啥**

`chgrp` = change group，修改文件或目录的**所属组**。

比如：

```bash
ls -lah app.log
```

看到：

```text
-rw-r--r-- 1 root root 123 app.log
```

这里两个 `root`：

```text
第一个 root：所有者
第二个 root：所属组
```

执行：

```bash
sudo chgrp deploy app.log
```

变成：

```text
-rw-r--r-- 1 root deploy 123 app.log
```

意思是：

```text
文件所有者还是 root
文件所属组变成 deploy
```

其实这个命令：

```bash
sudo chown root:deploy app.log
```

也能做到同样的事。

所以你可以理解：

```text
chgrp 只改组
chown 可以同时改用户和组
```

---

**什么时候用 chgrp**

比如你有一个项目目录，希望多个用户协作：

```text
用户 alice
用户 bob
都在 dev 组
项目目录属于 dev 组
```

可以：

```bash
sudo chgrp -R dev /opt/project
chmod -R g+rw /opt/project
```

意思是：

```text
把项目目录所属组改成 dev
让同组用户可以读写
```

---

**ACL 是啥**

ACL = Access Control List，访问控制列表。

普通 Linux 权限只有三类人：

```text
u 所有者
g 所属组
o 其他人
```

也就是：

```text
一个用户 + 一个组 + 其他人
```

但有时候你想这样：

```text
app.log 属于 root:root
但是额外允许 deploy 用户读取
同时额外允许 tester 用户读写
```

普通 `chmod/chown/chgrp` 不够细，这时候用 ACL。

---

**查看 ACL**

```bash
getfacl app.log
```

**给某个用户额外权限**

```bash
setfacl -m u:deploy:r app.log
```

意思是：

```text
额外允许 deploy 用户读取 app.log
```

**给某个用户读写权限**

```bash
setfacl -m u:deploy:rw app.log
```

**给某个组权限**

```bash
setfacl -m g:dev:rw app.log
```

**删除某个 ACL**

```bash
setfacl -x u:deploy app.log
```

---

你现在可以这样记：

```text
chmod：设置基础三类权限，所有者/组/其他人
chown：改所有者，也可以顺便改组
chgrp：只改所属组
ACL：在基础权限之外，给特定用户或组开小门
```

第一周重点优先级：

```text
必须掌握：chmod、chown
理解即可：chgrp
知道有它：ACL
```

等你后面做部署目录权限、日志读取、CI/CD 用户权限时，ACL 才会真正派上用场。
