import App from './App'

import { createSSRApp } from 'vue'
import { createI18n } from 'vue-i18n'; // 确保使用 createI18n
import store from './store';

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


export function createApp() {
  const app = createSSRApp(App)
  app.use(i18n); // 将 i18n 注入到 Vue 实例
   app.use(store);//使用vuex
  return {
    app
  }
}
