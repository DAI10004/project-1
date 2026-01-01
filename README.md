# 留言板项目 - 跨年互动版

## 📝 项目简介

这是一个基于Flask的在线留言板项目，专为跨年互动而设计。包含实时倒计时、烟花特效、祝福留言等功能，让您与朋友们一起迎接新年的到来！

### 🎆 特色功能

- **跨年倒计时** - 实时显示距离2025年的时间
- **烟花特效** - 点击页面触发炫酷烟花动画
- **祝福留言** - 专门的新年祝福板块
- **实时统计** - 显示总留言数、祝福数、访问人数
- **点赞系统** - 为喜欢的留言点赞
- **响应式设计** - 完美适配手机和电脑
- **数据持久化** - 使用SQLite数据库存储

## 🛠️ 技术栈

- **后端**: Flask + Python 3
- **数据库**: SQLite
- **前端**: HTML5 + CSS3 + JavaScript
- **Web服务器**: Gunicorn + Nginx
- **部署**: Systemd服务管理

## 📋 系统要求

### 最低配置
- Ubuntu 18.04+ / CentOS 7+ / Debian 9+
- Python 3.6+
- 1GB RAM
- 1GB 磁盘空间
- 公网IP地址

### 推荐配置
- Ubuntu 20.04+
- Python 3.8+
- 2GB RAM
- 5GB 磁盘空间
- 域名（可选）

## 🚀 快速部署

### 方式一：自动部署（推荐）

1. **上传项目文件到服务器**
```bash
# 将整个项目文件夹上传到服务器
scp -r ./项目一-留言板/ root@your_server_ip:/tmp/
```

2. **运行部署脚本**
```bash
ssh root@your_server_ip
cd /tmp/项目一-留言板/
chmod +x deploy.sh
./deploy.sh
```

3. **配置域名（可选）**
编辑 `/etc/nginx/sites-available/message-board` 文件，将 `your_domain.com` 替换为您的实际域名或IP地址。

### 方式二：手动部署

如果自动部署失败，可以按照以下步骤手动部署：

#### 1. 安装依赖
```bash
# 更新系统
apt update && apt upgrade -y

# 安装Python和工具
apt install -y python3 python3-pip python3-venv nginx

# 创建应用目录
mkdir -p /var/www/message_board
cd /var/www/message_board

# 复制项目文件到此目录
cp /path/to/your/project/files/* /var/www/message_board/
```

#### 2. 配置Python环境
```bash
# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
pip install gunicorn
```

#### 3. 配置数据库
```bash
source venv/bin/activate
python3 app.py
```

#### 4. 配置Systemd服务
创建服务文件 `/etc/systemd/system/message-board.service`：
```ini
[Unit]
Description=Message Board Flask Application
After=network.target

[Service]
Type=notify
User=www-data
Group=www-data
WorkingDirectory=/var/www/message_board
Environment=PATH=/var/www/message_board/venv/bin
ExecStart=/var/www/message_board/venv/bin/gunicorn --config gunicorn_config.py app:app
Restart=always

[Install]
WantedBy=multi-user.target
```

#### 5. 启动服务
```bash
systemctl daemon-reload
systemctl enable message-board
systemctl start message-board
```

#### 6. 配置Nginx
```bash
cp nginx.conf /etc/nginx/sites-available/message-board
ln -s /etc/nginx/sites-available/message-board /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

## 🔧 配置说明

### 端口配置
- **应用端口**: 5000 (Gunicorn)
- **HTTP端口**: 80 (Nginx)
- **HTTPS端口**: 443 (Nginx, 可选)

### 文件结构
```
/var/www/message_board/
├── app.py                 # 主应用文件
├── gunicorn_config.py     # Gunicorn配置
├── nginx.conf            # Nginx配置
├── requirements.txt      # Python依赖
├── deploy.sh            # 自动部署脚本
├── templates/
│   └── index.html       # 主页面模板
├── static/
│   ├── css/
│   │   ├── style.css    # 主样式文件
│   │   └── newyear.css  # 跨年主题样式
│   └── js/
│       └── script.js    # 主JavaScript文件
└── database.db          # SQLite数据库文件
```

### 环境变量
您可以通过环境变量自定义配置：
```bash
# 数据库路径
export DATABASE_PATH="/custom/path/database.db"

# 应用端口
export PORT=5000

# 调试模式
export FLASK_ENV=production
```

## 🔒 SSL证书配置（可选）

### 使用Let's Encrypt免费证书
```bash
# 安装Certbot
apt install -y certbot python3-certbot-nginx

# 获取证书（需要域名）
certbot --nginx -d your_domain.com

# 自动续期
echo "0 12 * * * /usr/bin/certbot renew --quiet" | crontab -
```

### 使用自签名证书（测试用）
```bash
# 生成私钥
openssl genrsa -out private.key 2048

# 生成证书签名请求
openssl req -new -key private.key -out cert.csr

# 生成自签名证书
openssl x509 -req -days 365 -in cert.csr -signkey private.key -out certificate.crt

# 配置Nginx使用证书
# 在nginx.conf中取消HTTPS相关配置的注释
```

## 📊 监控和维护

### 查看服务状态
```bash
# 查看应用状态
systemctl status message-board

# 查看Nginx状态
systemctl status nginx

# 查看实时日志
journalctl -u message-board -f
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### 管理命令
```bash
# 重启服务
systemctl restart message-board

# 停止服务
systemctl stop message-board

# 重新加载配置
systemctl reload message-board

# 查看应用日志
journalctl -u message-board --since "1 hour ago"
```

### 备份数据
```bash
# 备份数据库
cp /var/www/message_board/database.db /backup/message_board_$(date +%Y%m%d_%H%M%S).db

# 备份整个应用
tar -czf /backup/message_board_backup_$(date +%Y%m%d).tar.gz /var/www/message_board/
```

### 更新应用
```bash
# 停止服务
systemctl stop message-board

# 备份当前版本
cp -r /var/www/message_board /var/www/message_board.backup

# 更新代码
# 将新代码复制到 /var/www/message_board/

# 重新安装依赖（如有更新）
source /var/www/message_board/venv/bin/activate
pip install -r requirements.txt

# 重启服务
systemctl start message-board
```

## 🛡️ 安全建议

### 基础安全
1. **防火墙配置**
```bash
ufw allow ssh
ufw allow 'Nginx Full'
ufw enable
```

2. **定期更新系统**
```bash
apt update && apt upgrade -y
```

3. **配置Fail2ban**
```bash
apt install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban
```

### 应用安全
1. **输入验证** - 应用已包含XSS防护
2. **SQL注入防护** - 使用参数化查询
3. **访问限制** - 可配置IP白名单
4. **日志监控** - 定期检查访问日志

## 🔧 故障排除

### 常见问题

**1. 服务无法启动**
```bash
# 检查配置文件语法
python3 -m py_compile app.py
nginx -t

# 查看错误日志
journalctl -u message-board -l
tail -f /var/log/nginx/error.log
```

**2. 数据库错误**
```bash
# 重新初始化数据库
rm -f /var/www/message_board/database.db
source /var/www/message_board/venv/bin/activate
python3 app.py
```

**3. 权限问题**
```bash
# 修复权限
chown -R www-data:www-data /var/www/message_board
chmod -R 755 /var/www/message_board
```

**4. 端口被占用**
```bash
# 查看端口占用
netstat -tlnp | grep :5000
netstat -tlnp | grep :80

# 杀死占用进程
kill -9 <PID>
```

### 性能优化

**1. 数据库优化**
```bash
# 数据库清理
sqlite3 /var/www/message_board/database.db "VACUUM;"

# 定期清理旧数据
sqlite3 /var/www/message_board/database.db "DELETE FROM messages WHERE created_at < date('now', '-30 days');"
```

**2. Nginx优化**
```bash
# 启用Gzip压缩
# 已在nginx.conf中配置

# 配置缓存
# 已在nginx.conf中配置
```

**3. 系统优化**
```bash
# 调整文件描述符限制
echo "* soft nofile 65535" >> /etc/security/limits.conf
echo "* hard nofile 65535" >> /etc/security/limits.conf
```

## 📞 技术支持

### 获取帮助
- **查看日志**: `journalctl -u message-board -f`
- **检查状态**: `systemctl status message-board`
- **测试连接**: `curl http://localhost`

### 联系信息
- 项目地址: [您的项目地址]
- 文档地址: [您的文档地址]
- 问题反馈: [您的反馈地址]

## 📄 许可证

本项目采用 MIT 许可证。详情请参阅 LICENSE 文件。

---

**🎉 祝您使用愉快！让我们一起迎接充满希望的2025年！**