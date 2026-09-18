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
		deviceId: '',
		appid: 'xchat',
		os: 'andriod',
		appVersion: '1.0.1.2'
	},
	mutations: {
		setParams(state, {
			uid,
			ticket,
			language,
			dirChange,
			code,
			os,
			deviceId,
			appVersion,
			appid
		}) {
			state.uid = uid || state.uid;
			state.ticket = ticket || state.ticket;
			state.language = language || state.language;
			state.dirChange = dirChange || state.dirChange;
			state.code = code || state.code;
			state.os = os || state.os;
			state.deviceId = deviceId || state.deviceId;
			state.appVersion = appVersion || state.appVersion;
			state.appid = appid || state.appid;

		}
	}
});