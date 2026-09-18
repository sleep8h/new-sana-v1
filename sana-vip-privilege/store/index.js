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
		appVersion: '1.0.0.0',
		os: 'android',
		deviceId: '',
		appid: 'xchat',
	},
	mutations: {
		setParams(state, {
			uid,
			ticket,
			language,
			dirChange,
			code,
			appVersion,
			os,
			deviceId,
			appid
		}) {
			state.uid = uid || state.uid;
			state.ticket = ticket || state.ticket;
			state.language = language || state.language;
			state.dirChange = dirChange || state.dirChange;
			state.code = code || state.code;
			state.appVersion = appVersion || state.appVersion;
			state.os = os || state.os;
			state.deviceId = deviceId || state.deviceId;
			state.appid = appid || state.appid;
		}
	}
});