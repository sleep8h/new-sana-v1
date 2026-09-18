import { defineStore } from 'pinia'

export const useInitParamsStore = defineStore('initParams', {
  state: () => ({
    uid: null,
    ticket: null,
    language: 'en',
    safeTop: 0,
    safeBottom: 0,
    platform: '',
    appVersion:'1.0.1',
    os:'android',
    deviceId:'',
    appid:'xchat',
    simCountryCode:true
  }),
  actions: {
    setParams(params) {
      // 需要转成数字
      this.safeTop = Number(params.safeTop) || 0
      this.safeBottom = Number(params.safeBottom) || 0
      this.uid = params.uid || 0
      this.ticket = params.ticket || 'ticket'
      this.language = params.language || 'en'
      this.platform = params.platform || 'android'
      this.appVersion = params.appVersion || '1.0.1.0'
      this.os = params.os || 'android'
      this.deviceId = params.deviceId || ''
      this.appid = params.appid || 'xchat'
      this.simCountryCode = params.simCountryCode || true
    },
  },
  getters: {
    safeContent: (state) => state.safeTop + state.safeBottom
  }
})