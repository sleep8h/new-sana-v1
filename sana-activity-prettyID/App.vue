<script>
	import currentConfig from './config/env.js';
	export default {
		onLaunch: function() {
			console.log('App Launch')
		
			   // 输出当前环境信息
			console.log('Current Environment:', currentConfig.env);
			const systemInfo = uni.getSystemInfoSync();
			const platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'
			uni.setStorageSync('platform', platform)
			// console.log('platform', platform)
		
			// 解析 URL 参数（同时处理 hash 和 search）
			const searchParams = new URLSearchParams(window.location.search);
			const hash = window.location.hash.split('?')[1] || '';
			const hashParams = new URLSearchParams(hash);
			
			// 合并参数（优先级：search > hash）
			const uid = searchParams.get('uid') || hashParams.get('uid');
			const ticket = searchParams.get('ticket') || hashParams.get('ticket');
			const deviceId = searchParams.get('deviceId') || hashParams.get('deviceId')||'';
			const language = searchParams.get('language') || hashParams.get('language')||'en';
			const code = searchParams.get('code') || hashParams.get('code');
			const os = searchParams.get('os') || hashParams.get('os');
			const appVersion = searchParams.get('appVersion') || hashParams.get('appVersion');
			
			// 获取安全区域高度
			const safeTop = searchParams.get('safeTop') || hashParams.get('safeTop') || '0'; //56
			const safeBottom = searchParams.get('safeBottom') || hashParams.get('safeBottom') || '0'; //84
			const safeContent = Number(safeTop) + Number(safeBottom);
			
			this.$i18n.locale = language;
			let dirChange = false;
			if (language === 'ar') {
				document.documentElement.setAttribute('dir', 'rtl');
				dirChange = true;
			} else {
				document.documentElement.removeAttribute('dir');
				dirChange = false;
			}
			
			
			uni.setStorageSync('uid', uid);
			uni.setStorageSync('ticket', ticket);
			uni.setStorageSync('language', language);
			uni.setStorageSync('deviceId', deviceId);
			uni.setStorageSync('code', code);
			uni.setStorageSync('dirChange', dirChange);
			
			uni.setStorageSync('safeTop', safeTop);
			uni.setStorageSync('safeBottom', safeBottom);
			uni.setStorageSync('safeContent', String(safeContent));
			
			
			// 存储到 Vuex
			this.$store.commit('setParams', {
				uid,
				ticket,
				language,
				dirChange,
				code,
				platform,
				os,
				appVersion
			});
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>
