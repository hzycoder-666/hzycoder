# `read` 是什么？

> 来源：`关于bash的read关键字.txt` · 整理序号：02

## 目录

- 基本用法
- 常用选项
- 典型场景
  - 1. 交互确认
  - 2. 读密码
  - 3. 逐行读文件
  - 4. 读命令输出
  - 5. 菜单选择
- 返回值（退出码）
- 常见坑
- 和其他语言对比
- 一句话总结

---

一句话：**从标准输入（键盘）读一行，存进变量里。** 就是 Shell 里的"等待用户输入"。

```bash
read name
# 终端卡住，等你打字...
# 你输入：张三  按回车
# 现在 name 变量的值就是 "张三"

echo "你好，$name"
# 你好，张三
```

---

### 基本用法

```bash
# 1. 读一个变量
read name
echo $name

# 2. 读多个变量（按空格/Tab 分割）
read first last
# 输入：张 三
echo $first    # 张
echo $last     # 三

# 3. 多出来的全给最后一个变量
read a b c
# 输入：1 2 3 4 5
echo $a    # 1
echo $b    # 2
echo $c    # 3 4 5    ← 剩余全归它

# 4. 不指定变量 → 存进默认变量 REPLY
read
# 输入：hello
echo $REPLY    # hello
```

---

### 常用选项

```bash
# -p：显示提示语（最常用）
read -p "请输入你的名字：" name
# 终端显示：请输入你的名字：█

# -t：超时（秒），超时返回非0
read -t 5 -p "5秒内输入：" answer
if [ $? -ne 0 ]; then
    echo "超时了！"
fi

# -s：隐藏输入（输密码用）
read -s -p "请输入密码：" password
echo    # 换行（因为 -s 不回显）

# -n：只读 N 个字符就停（不用按回车）
read -n 1 -p "按任意键继续..."
echo

# -r：原样读取（不让反斜杠 \ 转义）
read -r line
# 输入：C:\Users\test
echo $line    # C:\Users\test（原样保留）
# 不加 -r 的话，\U \t 会被转义

# -a：读进数组
read -a arr
# 输入：apple banana cherry
echo ${arr[0]}    # apple
echo ${arr[1]}    # banana
echo ${arr[@]}    # apple banana cherry
```

---

### 典型场景

#### 1. 交互确认

```bash
read -p "确定要删除吗？(y/n) " confirm
if [ "$confirm" = "y" ]; then
    rm -rf /tmp/old_data
    echo "已删除"
else
    echo "取消"
fi
```

#### 2. 读密码

```bash
read -s -p "Password: " password
echo
# 用 $password 去登录...
```

#### 3. 逐行读文件

```bash
while read -r line; do
    echo "读到：$line"
done < file.txt
```

```bash
# 读 /etc/passwd，按 : 分割
while IFS=: read -r user _ uid gid _ home shell; do
    echo "用户=$user  UID=$uid  HOME=$home"
done < /etc/passwd
```

#### 4. 读命令输出

```bash
echo "hello world" | read -r word1 word2
# 注意：管道会开子 shell，变量可能丢失！

# 正确写法：
read -r word1 word2 <<< "hello world"
echo $word1    # hello
echo $word2    # world
```

#### 5. 菜单选择

```bash
echo "1. 启动服务"
echo "2. 停止服务"
echo "3. 查看状态"
read -p "请选择 [1-3]：" choice

case $choice in
    1) systemctl start nginx ;;
    2) systemctl stop nginx ;;
    3) systemctl status nginx ;;
    *) echo "无效选择" ;;
esac
```

---

### 返回值（退出码）

```bash
read -t 3 -p "快输入：" answer
echo $?
# 0 = 正常读到了
# 非0 = 超时 / 遇到 EOF（文件结尾）

# 所以可以这样判断文件是否读完：
while read -r line; do    # 读到 EOF 时 read 返回非0，循环结束
    echo "$line"
done < file.txt
```

---

### 常见坑

```bash
# 坑1：管道里的 read，变量带不出来
echo "hello" | read -r word
echo $word    # 空！（read 在子 shell 里执行的）

# 正确：用 here-string
read -r word <<< "hello"
echo $word    # hello ✅

# 坑2：不加 -r，反斜杠被吃掉
read line
# 输入：a\nb
echo $line    # a<换行>b（\n 被解释了）

read -r line
# 输入：a\nb
echo $line    # a\nb（原样）✅

# 坑3：行尾空格被吃掉（IFS 的锅）
read -r line
# 输入："hello   "（尾部有空格）
echo "[$line]"    # [hello]  空格没了

IFS= read -r line    # 保留所有空白
echo "[$line]"    # [hello   ] ✅
```

---

### 和其他语言对比

| Shell | Python | C | Java |
|-------|--------|---|------|
| `read name` | `name = input()` | `scanf("%s", name)` | `scanner.nextLine()` |

---

### 一句话总结

> **`read` = Shell 里的 `input()` / `scanf()`。** 从键盘（或文件/管道）读一行输入，按空格分割后存进变量。加 `-p` 显示提示，加 `-s` 隐藏输入，加 `-r` 保留原样，加 `-t` 设超时。逐行读文件用 `while read` 循环。
