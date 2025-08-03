# 部署到Vercel详细指南

## 准备工作

### 1. 安装Node.js
确保你的系统已安装Node.js 18或更高版本：
```bash
node --version
```

### 2. 安装Vercel CLI
```bash
npm install -g vercel
```

## 部署步骤

### 1. 安装项目依赖
```bash
npm install
```

### 2. 登录Vercel
```bash
vercel login
```

### 3. 配置环境变量
在Vercel控制台中设置以下环境变量：

- `ACCOUNT_ID`: Cloudflare账户ID
- `DATABASE_ID`: D1数据库ID  
- `API_TOKEN`: Cloudflare API令牌

### 4. 部署项目
```bash
vercel --prod
```

## 本地开发

### 1. 启动开发服务器
```bash
npm run dev
```

### 2. 访问测试页面
打开浏览器访问 `http://localhost:3000`

## 项目结构

```
├── api/
│   └── index.js          # 主要API文件
├── public/
│   └── index.html        # 测试页面
├── package.json          # 项目配置
├── vercel.json          # Vercel配置
├── README.md            # 项目说明
└── deploy.md            # 部署指南
```

## API端点

- **GET** `/api?email=example@domain.com`
- **POST** `/api` (JSON body with email)

## 故障排除

### 常见问题

1. **依赖安装失败**
   ```bash
   npm cache clean --force
   npm install
   ```

2. **环境变量未设置**
   - 检查Vercel控制台中的环境变量设置
   - 确保变量名和值正确

3. **API调用失败**
   - 检查Cloudflare API令牌是否有效
   - 确认数据库ID和账户ID正确

### 调试技巧

1. 查看Vercel函数日志：
   ```bash
   vercel logs
   ```

2. 本地测试API：
   ```bash
   curl "http://localhost:3000/api?email=test@example.com"
   ```

## 性能优化

1. **启用缓存**：在Vercel控制台中配置缓存策略
2. **CDN优化**：Vercel自动提供全球CDN
3. **函数优化**：确保代码高效，避免不必要的计算

## 安全注意事项

1. **API令牌安全**：不要在代码中硬编码API令牌
2. **输入验证**：所有用户输入都经过验证
3. **错误处理**：避免暴露敏感信息

## 监控和维护

1. **设置监控**：在Vercel控制台中启用监控
2. **日志分析**：定期检查函数日志
3. **性能监控**：关注响应时间和错误率 