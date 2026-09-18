// utils/globalParams.js
import { reactive } from 'vue'

// 创建响应式全局参数对象
export const globalParams = reactive({
  uid: '',
  ticket: '',
  deviceId: '',
  language: 'en',
  safeTop: 0,
  safeBottom: 0,
  safeContent: 0,
  appVersion: ''
})

// 初始化参数的方法
export const initGlobalParams = () => {
  // 合并 URL 参数（兼容 hash 和 query）
  const getParam = (name) => {
    const urlParams = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.substring(2))
    return urlParams.get(name) || hashParams.get(name)
  }

  // 更新全局参数（带缓存同步）
  const updateParam = (name, value) => {
    globalParams[name] = value || ''
    uni.setStorageSync(name, globalParams[name]) // 自动同步缓存
  }

  updateParam('uid', getParam('uid'))
  updateParam('ticket', getParam('ticket'))
  updateParam('deviceId', getParam('deviceId'))
  updateParam('language', getParam('language'))
  updateParam('safeTop', getParam('safeTop') || '0')
  updateParam('safeBottom', getParam('safeBottom') || '0')
  
  // 计算安全区域
  globalParams.safeContent = Number(globalParams.safeTop) + Number(globalParams.safeBottom)
  
  // 处理 RTL 语言
  if (globalParams.language === 'ar') {
    document.documentElement.setAttribute('dir', 'rtl')
  }
}