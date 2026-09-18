/**
 * 获取URL参数（支持hash参数）
 * @param {string} name - 参数名
 * @returns {string|null} 参数值
 */
export function getUrlParam(name) {
  // 获取hash部分
  const hash = window.location.hash
  if (hash) {
    // 移除#号和可能的路径，只保留参数部分
    const paramsStr = hash.split('?')[1] || hash.split('/')[1] || hash.substring(1)
    // 分割参数
    const params = paramsStr.split('&')
    for (const param of params) {
      const [key, value] = param.split('=')
      if (key === name) {
        return value
      }
    }
  }
  return null
}

/**
 * 获取所有URL参数（支持hash参数）
 * @returns {Object} 参数对象
 */
export function getAllUrlParams() {
    const defaultParams = {
        uid: '0',
        ticket: '0',
        appVersion:'1.0.1.0',
        language:'en',
        os:'android',
        deviceId:'',
        appid:'xchat'
    }

    // 获取hash部分
    const hash = window.location.hash
    if (!hash || hash === '#/') {
        return defaultParams
    }

    const params = {}
    // 移除#号和可能的路径，只保留参数部分
    const paramsStr = hash.split('?')[1] || hash.split('/')[1] || hash.substring(1)
    
    // 如果参数部分为空，返回默认值
    if (!paramsStr) {
        return defaultParams
    }

    // 分割参数
    const paramPairs = paramsStr.split('&')
    for (const pair of paramPairs) {
        const [key, value] = pair.split('=')
        if (key && value) {
            params[key] = value
        }
    }

    // 合并默认值和实际参数
    return {
        ...defaultParams,
        ...params
    }
}

/**
 * 设置URL参数（支持hash参数）
 * @param {string} name - 参数名
 * @param {string} value - 参数值
 */
export function setUrlParam(name, value) {
  const params = getAllUrlParams()
  params[name] = value
  
  // 构建新的hash字符串
  const newHash = Object.entries(params)
    .map(([key, val]) => `${key}=${val}`)
    .join('&')
  
  window.location.hash = newHash
}

/**
 * 移除URL参数（支持hash参数）
 * @param {string} name - 参数名
 */
export function removeUrlParam(name) {
  const params = getAllUrlParams()
  delete params[name]
  
  // 构建新的hash字符串
  const newHash = Object.entries(params)
    .map(([key, val]) => `${key}=${val}`)
    .join('&')
  
  window.location.hash = newHash
} 