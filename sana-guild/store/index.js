// store/index.js
import { createStore } from 'vuex';

export default createStore({
  state: {
    uid: '',
    ticket: '',
    language: 'en',// 默认值
	dirChange:false,
	code:'BR',
	appVersion:'1.0.0.0',
	appid:'xchat',
	deviceId:'',
	os:'android',
	platform:'android'
  },
  mutations: {
    setParams(state, { uid, ticket, language,dirChange,code,os,appVersion,appid,deviceId,platform}) {
      state.uid = uid || state.uid;
      state.ticket = ticket || state.ticket;
      state.language = language || state.language;
	  state.dirChange = dirChange || state.dirChange;
	  state.code = code || state.code;
	  state.os = os || state.os;
	  state.platform = platform || state.platform;
	  state.appVersion = appVersion || state.appVersion;
	  state.appid = appid || state.appid;
	  state.deviceId = deviceId || state.deviceId;
    }
  }
});