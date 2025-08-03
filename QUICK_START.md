# 🚀 快速开始指南

## 5分钟部署到Vercel

### 1. 安装依赖
```bash
npm install
```

### 2. 安装Vercel CLI
```bash
npm install -g vercel
```

### 3. 登录Vercel
```bash
vercel login
```

### 4. 设置环境变量
在Vercel控制台中设置以下环境变量：
- `ACCOUNT_ID`: Cloudflare账户ID
- `DATABASE_ID`: D1数据库ID  
- `API_TOKEN`: Cloudflare API令牌

### 5. 部署
```bash
vercel --prod
```

## 本地测试

### 启动开发服务器
```bash
npm run dev
```

### 访问测试页面
打开浏览器访问 `http://localhost:3000`

### 运行API测试
```bash
npm test
```

## API使用示例

### GET请求
```bash
curl "https://your-app.vercel.app/api?email=test@example.com"
```

### POST请求
```bash
curl -X POST "https://your-app.vercel.app/api" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

## 项目特性

✅ **完全兼容原PHP版本**  
✅ **支持GET和POST请求**  
✅ **智能验证码提取**  
✅ **CORS支持**  
✅ **错误处理**  
✅ **时间过滤（10分钟内）**  
✅ **邮件解析（HTML/文本）**  
✅ **Base64主题解码**  

## 文件说明

- `api/index.js` - 主要API逻辑
- `public/index.html` - 测试页面
- `test.js` - API测试脚本
- `vercel.json` - Vercel配置
- `package.json` - 项目配置

## 需要帮助？

查看详细文档：
- [README.md](README.md) - 项目说明
- [deploy.md](deploy.md) - 详细部署指南 