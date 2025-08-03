const fetch = require('node-fetch');

// 测试配置
const TEST_EMAIL = 'test@example.com';
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

async function testAPI() {
    console.log('🧪 开始测试邮件验证码提取API...\n');

    // 测试1: GET请求
    console.log('1. 测试GET请求...');
    try {
        const response = await fetch(`${API_BASE_URL}/api?email=${encodeURIComponent(TEST_EMAIL)}`);
        const data = await response.json();
        
        console.log(`   状态码: ${response.status}`);
        console.log(`   响应:`, JSON.stringify(data, null, 2));
        
        if (response.ok) {
            console.log('   ✅ GET请求成功');
        } else {
            console.log('   ❌ GET请求失败');
        }
    } catch (error) {
        console.log(`   ❌ GET请求错误: ${error.message}`);
    }

    console.log('\n2. 测试POST请求...');
    try {
        const response = await fetch(`${API_BASE_URL}/api`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: TEST_EMAIL })
        });
        const data = await response.json();
        
        console.log(`   状态码: ${response.status}`);
        console.log(`   响应:`, JSON.stringify(data, null, 2));
        
        if (response.ok) {
            console.log('   ✅ POST请求成功');
        } else {
            console.log('   ❌ POST请求失败');
        }
    } catch (error) {
        console.log(`   ❌ POST请求错误: ${error.message}`);
    }

    console.log('\n3. 测试错误处理...');
    try {
        const response = await fetch(`${API_BASE_URL}/api?email=`);
        const data = await response.json();
        
        console.log(`   状态码: ${response.status}`);
        console.log(`   响应:`, JSON.stringify(data, null, 2));
        
        if (response.status === 400) {
            console.log('   ✅ 错误处理正常');
        } else {
            console.log('   ❌ 错误处理异常');
        }
    } catch (error) {
        console.log(`   ❌ 错误处理测试失败: ${error.message}`);
    }

    console.log('\n4. 测试CORS...');
    try {
        const response = await fetch(`${API_BASE_URL}/api`, {
            method: 'OPTIONS',
            headers: {
                'Origin': 'http://localhost:3000',
                'Access-Control-Request-Method': 'GET',
                'Access-Control-Request-Headers': 'Content-Type'
            }
        });
        
        console.log(`   状态码: ${response.status}`);
        console.log(`   CORS头: ${response.headers.get('Access-Control-Allow-Origin')}`);
        
        if (response.status === 200) {
            console.log('   ✅ CORS配置正常');
        } else {
            console.log('   ❌ CORS配置异常');
        }
    } catch (error) {
        console.log(`   ❌ CORS测试失败: ${error.message}`);
    }

    console.log('\n🎉 测试完成！');
}

// 运行测试
if (require.main === module) {
    testAPI().catch(console.error);
}

module.exports = { testAPI }; 