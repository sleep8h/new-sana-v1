import { getUrlParam, getAllUrlParams } from './urlParams'
import { setLanguage } from '../i18n/index'

let cachedParams = null // 缓存，防止多次调用

/**
 * 初始化应用
 * @returns {Object} 初始化参数
 */
export function initApp() {
  if (cachedParams) return cachedParams // 已初始化直接返回

  // 获取所有URL参数
  const urlParams = getAllUrlParams()
  console.log('所有URL参数:', urlParams)
  
  // 处理语言参数
  const language = getUrlParam('language')
  console.log('语言参数:', language)
  if (language) {
    setLanguage(language)
  }

  // 处理用户ID
  const uid = getUrlParam('uid')
  console.log('用户ID:', uid)
  
  // 处理票据
  const ticket = getUrlParam('ticket')
  console.log('票据:', ticket)

  cachedParams = {
    uid,
    ticket,
    language,
    ...urlParams
  }
  // 只在开发环境输出日志
  if (import.meta.env.DEV) {
    console.log('初始化参数:', cachedParams)
  }
  return cachedParams
}