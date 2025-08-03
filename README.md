# Email Verification Code API

这是一个邮件验证码提取API服务，用于从Cloudflare D1数据库中查询邮件并提取验证码。

## 功能特性

- 支持GET和POST请求
- 自动解析邮件内容（HTML和文本格式）
- 智能提取验证码（支持多种格式）
- 时间过滤（只处理10分钟内的邮件）
- 完整的错误处理
- CORS支持

## 部署到Vercel

### 1. 安装依赖

```bash
npm install
```

### 2. 本地开发

```bash
npm run dev
```

### 3. 部署到Vercel

```bash
# 安装Vercel CLI
npm i -g vercel

# 登录Vercel
vercel login

# 部署
vercel --prod
```

## API使用

### 请求格式

**GET请求:**
```
GET /api?email=example@domain.com
```

**POST请求:**
```
POST /api
Content-Type: application/json

{
  "email": "example@domain.com"
}
```

### 响应格式

**成功响应:**
```json
{
  "subject": "邮件主题",
  "body": "邮件内容",
  "verification_code": "123456"
}
```

**错误响应:**
```json
{
  "status": "error",
  "message": "错误信息"
}
```

## 环境变量

确保在Vercel中设置以下环境变量：

- `ACCOUNT_ID`: Cloudflare账户ID
- `DATABASE_ID`: D1数据库ID  
- `API_TOKEN`: Cloudflare API令牌

## 技术栈

- Node.js 18+
- Vercel Functions
- mailparser (邮件解析)
- node-fetch (HTTP请求)

## 许可证

MIT 