const { simpleParser } = require('mailparser');
const fetch = require('node-fetch');

// Cloudflare D1数据库配置
const ACCOUNT_ID = process.env.ACCOUNT_ID || 'ae8d27ea7f41f27c46e01067320b9a6e';
const DATABASE_ID = process.env.DATABASE_ID || '38e0bc2d-0ce8-480a-9f7e-e435918d3e8b';
const API_TOKEN = process.env.API_TOKEN || '5ttxR7QYKyuLukEXItzCBRGaXFUZoxlJd1R04VmT';

// 设置CORS头
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8'
};

// 主处理函数
async function handleRequest(req, res) => {
  // 处理OPTIONS请求（CORS预检）
  if (req.method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end();
    return;
  }

  try {
    let email = '';

    // 根据请求方法获取email参数
    if (req.method === 'GET') {
      email = req.query.email || '';
    } else if (req.method === 'POST') {
      const body = await getRequestBody(req);
      email = body.email || '';
    } else {
      res.writeHead(405, corsHeaders);
      res.end(JSON.stringify({ 
        status: 'error', 
        message: 'Method not allowed' 
      }));
      return;
    }

    // 验证email参数
    if (!email) {
      res.writeHead(400, corsHeaders);
      res.end(JSON.stringify({ 
        status: 'error', 
        message: '缺少 email 参数' 
      }));
      return;
    }

    // URL解码
    email = decodeURIComponent(email);
    
    // 空格替换为+
    email = email.replace(/\s+/g, '+');

    // 验证邮箱格式
    if (!isValidEmail(email)) {
      res.writeHead(400, corsHeaders);
      res.end(JSON.stringify({ 
        status: 'error', 
        message: '无效的邮箱地址' 
      }));
      return;
    }

    // 处理+号后面的部分
    if (email.includes('+')) {
      const emailParts = email.split('+');
      email = emailParts[1]; // 获取+号后面的部分
    }

    // 查询数据库
    const query = "SELECT * FROM raw_mails WHERE raw LIKE ? ORDER BY created_at DESC LIMIT 1";
    const params = [`%${email}%`];
    
    const result = await queryD1Database(query, params);
    
    // 处理查询结果
    let emails = [];
    if (result && result.length > 0) {
      if (result[0].results && result[0].results.length > 0) {
        emails = result[0].results;
      } else if (result.results && result.results.length > 0) {
        emails = result.results;
      } else if (Array.isArray(result) && result.length > 0) {
        emails = result;
      }
    }

    if (emails.length === 0) {
      res.writeHead(404, corsHeaders);
      res.end(JSON.stringify({ 
        status: 'error', 
        message: '未找到该邮箱的邮件' 
      }));
      return;
    }

    // 处理邮件数据
    let bestResult = null;
    let bestWeight = 0;

    for (const emailData of emails) {
      if (!emailData.raw) continue;

      const rawEmail = emailData.raw;
      
      try {
        // 解析邮件
        const parsed = await simpleParser(rawEmail);
        const subject = decodeEmailSubject(parsed.subject || '');
        const body = parsed.html || parsed.text || '';
        const cleanBody = cleanHtml(body);

        // 提取验证码
        const verificationData = extractVerificationCodeWithWeight(subject, cleanBody);

        if (verificationData.code && verificationData.weight > bestWeight) {
          // 检查邮件时间（10分钟内）
          const emailTime = new Date(emailData.created_at);
          const currentTime = new Date();
          const timeDiff = (currentTime.getTime() - emailTime.getTime()) / 1000;

          if (timeDiff <= 600 && timeDiff >= 0) {
            bestWeight = verificationData.weight;
            bestResult = {
              subject: subject,
              body: cleanBody,
              verification_code: verificationData.code
            };
          }
        }
      } catch (parseError) {
        console.error('邮件解析错误:', parseError);
        continue;
      }
    }

    if (bestResult) {
      res.writeHead(200, corsHeaders);
      res.end(JSON.stringify(bestResult));
    } else {
      res.writeHead(404, corsHeaders);
      res.end(JSON.stringify({ 
        status: 'error', 
        message: '未找到10分钟内的验证码邮件' 
      }));
    }

  } catch (error) {
    console.error('服务器错误:', error);
    res.writeHead(500, corsHeaders);
    res.end(JSON.stringify({ 
      status: 'error', 
      message: '500内部错误,请联系管理员' 
    }));
  }
};

// 获取请求体
async function getRequestBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        resolve({});
      }
    });
  });
}

// 查询D1数据库
async function queryD1Database(query, params = []) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      sql: query,
      params: params
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  
  if (!result.success) {
    throw new Error(`D1 query error: ${result.errors?.[0]?.message || 'Unknown error'}`);
  }

  return result.result;
}

// 验证邮箱格式
function isValidEmail(email) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return emailRegex.test(email);
}

// 清理HTML内容
function cleanHtml(html) {
  if (!html) return '';
  
  // 移除style和script标签
  html = html.replace(/<style[^>]*>.*?<\/style>/gis, '');
  html = html.replace(/<script[^>]*>.*?<\/script>/gis, '');
  
  // 移除HTML标签
  html = html.replace(/<[^>]*>/g, '');
  
  // 清理空白字符
  return html.replace(/\s+/g, ' ').trim();
}

// 提取验证码及权重
function extractVerificationCodeWithWeight(subject, body) {
  const patterns = [
    // 高权重：明确的验证码格式
    { pattern: /验证码[：:]\s*(\d{4,6})/i, weight: 15 },
    { pattern: /验证码是\s*(\d{4,6})/i, weight: 15 },
    { pattern: /您的验证码是\s*(\d{4,6})/i, weight: 15 },
    { pattern: /code[：:]\s*(\d{4,6})/i, weight: 14 },
    { pattern: /verification[：:]\s*(\d{4,6})/i, weight: 14 },
    
    // 中等权重：数字格式
    { pattern: /\b(\d{6})\b/, weight: 10 },
    { pattern: /\b(\d{5})\b/, weight: 9 },
    { pattern: /\b(\d{4})\b/, weight: 8 },
    
    // 低权重：字母数字组合
    { pattern: /\b([a-zA-Z0-9]{6})\b/, weight: 6 },
    { pattern: /\b([a-zA-Z0-9]{5})\b/, weight: 5 },
    { pattern: /\b([a-zA-Z0-9]{4})\b/, weight: 4 }
  ];

  let bestMatch = { code: '', weight: 0 };

  for (const content of [subject, body]) {
    for (const { pattern, weight } of patterns) {
      const match = content.match(pattern);
      if (match) {
        const code = match[1] || match[0];
        
        if (isValidVerificationCode(code, content) && weight > bestMatch.weight) {
          bestMatch = { code, weight };
        }
      }
    }
  }

  return bestMatch;
}

// 验证是否为有效的验证码
function isValidVerificationCode(code, context) {
  // 排除常见的非验证码数字
  const excludePatterns = [
    /\b(202[0-9]|20[0-9]{2})\b/, // 年份
    /\b(19[0-9]{2}|20[0-9]{2})\b/, // 年份
    /\b([0-9]{1,2}):([0-9]{2})\b/, // 时间格式
    /\b([0-9]{1,2})\/([0-9]{1,2})\b/, // 日期格式
    /\b([0-9]{1,2})-([0-9]{1,2})\b/ // 日期格式
  ];
  
  for (const pattern of excludePatterns) {
    if (pattern.test(context)) {
      return false;
    }
  }
  
  // 检查验证码相关关键词
  const verificationKeywords = [
    '验证码', 'code', 'verification', 'otp', 'one-time', 'password',
    '确认码', '激活码', '安全码', '动态码', '短信码'
  ];
  
  const hasKeyword = verificationKeywords.some(keyword => 
    context.toLowerCase().includes(keyword.toLowerCase())
  );
  
  return hasKeyword || (code.length >= 4 && code.length <= 6);
}

// 解码邮件主题
function decodeEmailSubject(subject) {
  if (!subject) return subject;
  
  // 处理Base64编码的主题
  const match = subject.match(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/i);
  if (match) {
    const [, charset, encoding, encodedText] = match;
    
    let decoded;
    if (encoding.toUpperCase() === 'B') {
      // Base64解码
      decoded = Buffer.from(encodedText, 'base64').toString();
    } else if (encoding.toUpperCase() === 'Q') {
      // Quoted-Printable解码
      decoded = decodeQuotedPrintable(encodedText);
    } else {
      return subject;
    }
    
    // 字符编码转换
    if (charset.toUpperCase() !== 'UTF-8') {
      try {
        decoded = Buffer.from(decoded, 'latin1').toString('utf8');
      } catch (e) {
        // 如果转换失败，返回原始解码结果
      }
    }
    
    return decoded;
  }
  
  return subject;
}

// 解码Quoted-Printable编码
function decodeQuotedPrintable(text) {
  return text.replace(/=([0-9A-F]{2})/gi, (match, hex) => {
    return String.fromCharCode(parseInt(hex, 16));
  });
}

// 导出Vercel函数
module.exports = handleRequest; 