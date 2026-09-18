// 获取环境变量
const env = import.meta.env.VITE_APP_ENV || 'development'
const baseApi = import.meta.env.VITE_API_URL || 'http://apitest.sanalive.online'

// 配置不同环境的API地址
const envConfig = {
    development: {
        baseApi: 'http://apitest.sanalive.online/'
    },
    production: {
        baseApi: 'https://www.rokalive.online/'
    }
}

// 创建当前环境的配置对象
const currentConfig = {
    env: env,
    baseApi: envConfig[env].baseApi || envConfig.development.baseApi
}

// 导出当前环境的配置
export { currentConfig }

// 导出环境配置对象
export { envConfig }

// 默认导出当前环境的配置
export default currentConfig