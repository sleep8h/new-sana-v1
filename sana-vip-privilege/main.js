import App from './App'

import { createSSRApp } from 'vue'
import { createI18n } from 'vue-i18n'; // 确保使用 createI18n
import store from './store';
import { currentConfig } from './config/env.js';

import './components/vap/vap.js';
import enMessage from './locales/en.json';
import arMessage from './locales/ar.json';
import chMessage from './locales/ch.json';
import ptMessage from './locales/pt.json'

const messages = {
  en: enMessage,
  ar: arMessage,
  ch: chMessage,
  pt:ptMessage
}

// 定义语言包
const i18n = createI18n({
  locale: uni.getStorageSync('lang') || 'en',
  messages
})


// 测试环境启用 vConsole 调试面板（生产环境不加载）
if (typeof window !== 'undefined' && currentConfig.env !== 'production') {
  const script = document.createElement('script')
  // 相对页面路径加载，兼容部署在子目录（如 /p/vipLevel/）的情况
  script.src = new URL('static/common/vconsole.min.js', document.baseURI).href
  script.onload = () => {
    if (window.VConsole) {
      new window.VConsole({ theme: 'dark' })
    }
  }
  script.onerror = () => console.error('vConsole 加载失败:', script.src)
  document.head.appendChild(script)
}

export function createApp() {
  const app = createSSRApp(App)
  app.use(i18n); // 将 i18n 注入到 Vue 实例
   app.use(store);//使用vuex
  return {
    app
  }
}
