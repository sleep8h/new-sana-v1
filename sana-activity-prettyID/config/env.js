// 获取环境变量
let env = 'development';
let baseApi = 'http://apitest.sanalive.online';

// 尝试从不同来源获取环境变量
try {
    // 尝试从 import.meta.env 获取
    if (import.meta.env && import.meta.env.UNI_NODE_ENV) {
        env = import.meta.env.UNI_NODE_ENV;
        baseApi = import.meta.env.UNI_VITE_API_BASE || 'http://apitest.sanalive.online';
    }
    // 尝试从 process.env 获取
    else if (process.env && process.env.UNI_NODE_ENV) {
        env = process.env.UNI_NODE_ENV;
        baseApi = process.env.UNI_VITE_API_BASE || 'http://apitest.sanalive.online';
    }
    // 尝试从 window 对象获取
    else if (window && window.__UNI_ENV__) {
        env = window.__UNI_ENV__;
        baseApi = window.__UNI_API_URL__ || 'http://apitest.sanalive.online';
    }
    
} catch (e) {
    console.error('获取环境变量失败:', e);
}

// 输出当前环境信息，方便调试
console.log('当前环境变量来源:', {
    importMetaEnv: import.meta.env ? import.meta.env.UNI_NODE_ENV : '不可用',
    processEnv: process.env ? process.env.UNI_NODE_ENV : '不可用',
    windowUniEnv: window && window.__UNI_ENV__ ? window.__UNI_ENV__ : '不可用',
    finalEnv: env
});

// 配置不同环境的API地址
const envConfig = {
    development: {
        env: 'development',
        baseApi: 'http://apitest.sanalive.online/'
    },
    production: {
        env: 'production',
        baseApi: 'https://www.rokalive.online/'
    }
}

// 创建当前环境的配置对象
const currentConfig = {
    env: env,
    baseApi: envConfig[env] ? envConfig[env].baseApi : envConfig.development.baseApi
}

// 导出当前环境的配置
export { currentConfig }

// 导出环境配置对象
export { envConfig }

// 默认导出当前环境的配置
export default currentConfig