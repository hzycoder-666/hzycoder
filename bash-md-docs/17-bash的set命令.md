# `set -e` 是什么？

> 来源：`bash的set命令.txt` · 整理序号：17

## 目录

- 为什么需要它？
- 基本用法
- 哪些情况会触发停止？
- 哪些情况**不会**触发停止？
- 常见搭配
  - `set -euo pipefail`（生产脚本标配）
- 临时关闭 / 局部豁免
- 实际例子
- 坑和注意事项
- 一句话总结

---

一句话：**脚本里任何一条命令返回非0（失败），整个脚本立刻停止，不往下跑了。**

```bash
#!/bin/bash
set -e

cp /不存在的文件 /tmp/     # 失败！退出码非0
echo "这行不会执行"        # ← 永远到不了这里
echo "这行也不会"
```

```bash
#!/bin/bash
# 不加 set -e 的话：

cp /不存在的文件 /tmp/     # 失败，但脚本继续跑
echo "这行会执行"          # ← 照样执行！
echo "这行也会"            # ← 也执行！
# 脚本"假装"一切正常地跑完了
```

---

### 为什么需要它？

没有 `set -e` 的灾难场景：

```bash
#!/bin/bash
# 部署脚本，没加 set -e

cd /opt/app
git pull                  # 如果失败了呢？
make build                # 继续跑！用旧代码编译
make install              # 继续跑！装了个旧版本
systemctl restart app     # 继续跑！重启了个寂寞
echo "部署成功！"          # 还告诉你成功了！
```

加了 `set -e`：

```bash
#!/bin/bash
set -e

cd /opt/app
git pull                  # 失败 → 脚本立刻死掉
make build                # 不会执行
make install              # 不会执行
systemctl restart app     # 不会执行
echo "部署成功！"          # 不会执行
```

> **一步错，步步停。不会带着错误继续往下跑。**

---

### 基本用法

```bash
#!/bin/bash
set -e          # 开启"遇错即停"

# ... 你的脚本 ...
```

```bash
# 也可以写在 shebang 里：
#!/bin/bash -e

# 或者用长写法：
set -o errexit    # 和 set -e 完全等价
```

---

### 哪些情况会触发停止？

```bash
set -e

# ✅ 会停：普通命令失败
cp /不存在 /tmp/          # 退出码非0 → 脚本终止

# ✅ 会停：函数里的命令失败
my_func() {
    cp /不存在 /tmp/      # 失败 → 脚本终止
}
my_func

# ✅ 会停：子 shell 里失败
(cd /不存在 && ls)        # 失败 → 脚本终止
```

### 哪些情况**不会**触发停止？

```bash
set -e

# ❌ 不会停：在 if 条件里的命令
if grep "xxx" file.txt; then    # grep 没找到返回1，但不会停
    echo "找到了"
fi

# ❌ 不会停：在 while/until 条件里
while read -r line; do          # read 到 EOF 返回1，不会停
    echo "$line"
done < file.txt

# ❌ 不会停：在 && 或 || 链里（除了最后一个）
false && echo "hi"             # false 失败，但不会停（因为是 && 的左边）
echo "继续执行"                 # ← 会执行！

# ❌ 不会停：在 ! 取反里
! false                        # false 返回1，! 取反变0，不会停

# ❌ 不会停：管道里只有最后一个命令的退出码算数
false | true                   # true 返回0 → 不会停
true | false                   # false 返回1 → 会停！
```

> 这就是为什么 `set -e` 有坑——**在 `if`、`&&`、`||` 里的命令失败不会触发退出。**

---

### 常见搭配

#### `set -euo pipefail`（生产脚本标配）

```bash
#!/bin/bash
set -euo pipefail
```

| 选项 | 作用 |
|------|------|
| `-e` | 命令失败 → 立刻退出 |
| `-u` | 使用未定义变量 → 立刻退出（防止打错变量名） |
| `-o pipefail` | 管道里**任何一个**命令失败 → 整个管道算失败 |

```bash
# 没有 pipefail：
set -e
false | true        # 只看最后一个 true → 退出码0 → 不停！（危险）

# 有 pipefail：
set -eo pipefail
false | true        # false 失败了 → 整个管道算失败 → 停！✅
```

```bash
# 没有 -u：
echo $UNDEFINED_VAR    # 输出空，继续跑（可能后面逻辑全错）

# 有 -u：
set -u
echo $UNDEFINED_VAR    # 报错：unbound variable → 脚本停止 ✅
```

---

### 临时关闭 / 局部豁免

```bash
set -e

# 这条命令允许失败，不要停
cp /可能不存在 /tmp/ || true       # 失败了也返回0，不触发 set -e

# 或者：
cp /可能不存在 /tmp/ || echo "没找到，跳过"

# 或者临时关闭：
set +e                # 关闭 set -e
some_risky_command    # 失败了也不停
code=$?
set -e                # 重新开启

if [ $code -ne 0 ]; then
    echo "处理失败情况"
fi
```

---

### 实际例子

```bash
#!/bin/bash
set -euo pipefail

echo "=== 开始部署 ==="

# 任何一步失败，脚本立刻停止，不会带着错误继续
cd /opt/app
git pull origin main
npm install
npm run build
cp -r dist/* /var/www/html/
systemctl restart nginx

echo "=== 部署成功 ==="
# 如果上面任何一步失败，这行永远不会打印
```

---

### 坑和注意事项

```bash
# 坑1：函数在 || 里调用，set -e 失效
set -e
my_func() {
    cp /不存在 /tmp/    # 在 || 右边 → set -e 不生效！
    echo "还会执行！"
}
my_func || echo "失败了"

# 坑2：子 shell
set -e
(
    false              # 子 shell 里 set -e 可能不继承（取决于 bash 版本）
    echo "可能还会跑"
)

# 坑3：命令替换
set -e
result=$(false)        # 会停 ✅
echo $result

# 但：
if result=$(false); then   # 在 if 里 → 不会停
    echo "不执行"
fi
echo "会执行"              # ← 会到这里
```

---

### 一句话总结

> **`set -e` = "一步错，立刻死"。** 脚本里任何命令返回非0，整个脚本马上终止，不带着错误继续跑。生产脚本标配是 `set -euo pipefail`（遇错停 + 未定义变量停 + 管道任何一环失败就停）。注意它在 `if`、`&&`、`||` 条件里不生效，需要豁免时用 `|| true`。
