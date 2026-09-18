// store/index.js
import {
	createStore
} from 'vuex';

export default createStore({
	state: {
		uid: '',
		ticket: '',
		language: 'en', // 默认值
		dirChange: false,
		code: 'BR',
		platform: 'android',
		os: 'android',
		appVersion: '1.0.0.0'
	},
	mutations: {
		setParams(state, {
			uid,
			ticket,
			language,
			dirChange,
			code,
			platform,
			os,
			appVersion
		}) {
			state.uid = uid || state.uid;
			state.ticket = ticket || state.ticket;
			state.language = language || state.language;
			state.dirChange = dirChange || state.dirChange;
			state.code = code || state.code;
			state.platform = platform || state.platform;
			state.os = os || state.os;
			state.appVersion = appVersion || state.appVersion;
		}
	},
	getters: {
	    // 获取安全区域总高度
	    safeContent: (state) => state.safeTop + state.safeBottom,
	    // 判断版本号是否高于
	    isAppVersionHigher: (state) => {
	      if(state.platform === 'ios'){
	        return true;
	      } else {
	        return false;
	        // if (!state.appVersion || typeof state.appVersion !== 'string') {
	        //   return false;
	        // }
	        // const version = state.appVersion.trim();
	        // const targetVersion = '1.0.3.9';
	        // const versionRegex = /^\d+\.\d+\.\d+\.\d+$/;
	        // if (!versionRegex.test(version)) {
	        //   console.warn('Invalid appVersion format:', version);
	        //   return false;
	        // }
	        // const versionParts = version.split('.').map(Number);
	        // const targetParts = targetVersion.split('.').map(Number);
	        // for (let i = 0; i < Math.max(versionParts.length, targetParts.length); i++) {
	        //   const versionPart = versionParts[i] || 0;
	        //   const targetPart = targetParts[i] || 0;
	        //   if (versionPart > targetPart) {
	        //     return true;
	        //   } else if (versionPart < targetPart) {
	        //     return false;
	        //   }
	        // }
	        // return false;
	      }
	    }
	  }
});