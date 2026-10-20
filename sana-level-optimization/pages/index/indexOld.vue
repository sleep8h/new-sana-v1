<template>
	<view v-if="isLoading" class="loading-container">
        <view class="loading-spinner"></view>
        <view class="loading-text">{{$t('loading')}}</view>
    </view>


	<view class="topclub-container">
		<view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
		<view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
			<view :class="['safe-container', tabIndex == 0 ? 'bg-wealth' : 'bg-charm']">
				<view :class="['card-bg', tabIndex == 0 ? 'card-wealth' : 'card-charm']"></view>
				<view class="card-infoBox">
					<view class="tab-switchBox">
						<view class="nav-back" @click="getBack">
							<img v-if="this.language != 'ar'" src="../../static/left@2x.png" alt="" />
							<img v-else src="../../static/right@2x.png" alt="" />
						</view>
						<view class="tab">
							<view class="tabContent">
								<view class="tab-item" :class="{ active: tabIndex == 0 }" @click="getTabButton(0)">
									{{ $t('wealth') }}</view>
								<view class="tab-item" :class="{ active: tabIndex == 1 }" @click="getTabButton(1)">
									{{ $t('charm') }}</view>
							</view>
						</view>
					</view>

					<swiper class="tabPage" :autoplay="false" :loop="false" :indicator-dots="false" :current="tabIndex"
						@change="onTabChange">
						<swiper-item class="tabPage-item">
							<view class="level-itemBox">
								<view class="card-viewBox">
									<userCard :cardType="0" :data="wealthUserData"></userCard>
								</view>
								<view class="sub-viewBox">
									<subTtitle :cardType="0" :subName="$t('subname1')"></subTtitle>
								</view>
								<tableExcel :columns="headTtile" :rows="wealthTableData" :cardType="0" @getPreviewImage="handleImagePreview"></tableExcel>
								<view class="sub-viewBox">
									<subTtitle :cardType="0" :subName="$t('subname2')"></subTtitle>
								</view>
								<view class="gift-box">
									<view class="gift-item">
										<view class="gift-img gift-wealth"></view>
										<view class="gift-right">
											<text class="weight-text gift-wealthText">{{ $t('wealth1') }}</text>
											<text class="light-text light-wealth">{{ $t('light1') }}</text>
										</view>
									</view>
									<view class="gift-item">
										<view class="gift-img gift-wealth"></view>
										<view class="gift-right">
											<text class="weight-text gift-wealthText">{{ $t('wealth2') }}</text>
											<text class="light-text light-wealth">{{ $t('light2') }}</text>
										</view>
									</view>
								</view>
							</view>
						</swiper-item>
						<swiper-item class="tabPage-item">
								<view class="level-itemBox">
									<view class="card-viewBox">
										<userCard :cardType="1" :data="charmUserData"></userCard>
									</view>
									<view class="sub-viewBox">
										<subTtitle :cardType="1" :subName="$t('subname1')"></subTtitle>
									</view>
									<tableExcel :columns="headTtile2" :rows="charmTableData" :cardType="1" @getPreviewImage="handleImagePreview"></tableExcel>
									<view class="sub-viewBox">
										<subTtitle :cardType="1" :subName="$t('subname2')"></subTtitle>
									</view>
									<view class="gift-box">
										<view class="gift-item">
											<view class="gift-img gift-charm"></view>
											<view class="gift-right ">
												<text class="weight-text gift-charmText">{{ $t('charm1') }}</text>
												<text class="light-text light-charm">{{ $t('light1') }}</text>
											</view>
										</view>
										<view class="gift-item">
											<view class="gift-img gift-charm"></view>
											<view class="gift-right ">
												<text class="weight-text gift-charmText">{{ $t('charm2') }}</text>
												<text class="light-text light-charm">{{ $t('light2') }}</text>
											</view>
										</view>
									</view>

								</view>
						</swiper-item>
					</swiper>
				</view>
			</view>
		</view>
		<view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>
		<!-- END -->
	</view>
	
	<!--  -->
	<ImagePreview  v-model:isShow="showPreview" :imageUrl="previewImage"></ImagePreview>

</template>

<script>
import {
	getRequest,
	postUrlEncoded
} from '../../utils/api.js'
import ImagePreview from '../../components/ImagePreview/ImagePreview.vue'
export default {
	data() {
		return {
			isDataLoaded: false, // 用来控制数据加载状态
			platform: '', //IOS或Andriod平台
			safeTop: uni.getStorageSync('safeTop') || 0, //56
			safeBottom: uni.getStorageSync('safeBottom') || 0, //84
			safeContent: uni.getStorageSync('safeContent') || 0,
			// 倒计时
			tabIndex: 0,
			headTtile: [this.$t('level'), this.$t('label'), this.$t('entry')],
			headTtile2: [this.$t('level'), this.$t('label')],
			wealthUserData: {},
			wealthTableData: [],
			charmUserData: {},
			charmTableData: [],
			showPreview:false,
			previewImage:'',
			isLoading: true,
			expList1:[
				{level:"1-10",exp:"1~1M"},{level:"11-20",exp:"1M~13M"},{level:"21-30",exp:"13M~51M"},
				{level:"31-40",exp:"51M~231M"},{level:"41-50",exp:"231M~696M"},{level:"51-60",exp:"696M~1B"},{level:"61-70",exp:"1B~3B"},
				{level:"71-80",exp:"3B~4B"},{level:"81-90",exp:"4B~6B"},{level:"91-100",exp:"6B~9B"},{level:"101-110",exp:"9B~13B"},
				{level:"111-120",exp:"13B~18B"},{level:"121-130",exp:"18B~26B"},{level:"131-140",exp:"26B~37B"},{level:"141-150",exp:"37B~50B"},
				{level:"151-160",exp:"50B~64B"},{level:"161-170",exp:"64B~79B"},{level:"171-180",exp:"79B~98B"},{level:"181-190",exp:"98B~119B"},
				{level:"191-200",exp:"119B~∞"},
			],
			expList2:[
				{level:"1-9",exp:"1~3M"},{level:"10-19",exp:"3M~25M"},{level:"20-29",exp:"25M~262M"},
				{level:"30-39",exp:"262M~705M"},{level:"40-49",exp:"705M~1B"},{level:"50-59",exp:"1B~3B"},{level:"60-69",exp:"3B~5B"},
				{level:"70-79",exp:"5B~7B"},{level:"80-89",exp:"7B~11B"},{level:"90-99",exp:"11B~21B"},{level:"100",exp:"21B~∞"}
			]

		}
	},
	created() {
		this.checkPlatform();
	},
	async mounted() {
		await Promise.all([
			this.getLevelInfo(1),
			this.getLevelInfo(2)
		])
		this.isLoading = false
	},
	computed: {
		uid() {
			return this.$store.state.uid
		},
		ticket() {
			return this.$store.state.ticket
		},
		language() {
			return this.$store.state.language
		},
		os() {
			return this.$store.state.os
		},
		deviceId() {
			return this.$store.state.deviceId
		},
		appid() {
			return this.$store.state.appid
		},
		appVersion() {
			return this.$store.state.appVersion
		}
	},
	methods: {
		// 
		handleImagePreview(val){
			if (!val) {
					uni.showToast({
						title:'image error',
						icon:'error'
					})
			        return
			    }
			    this.previewImage = val
			    this.showPreview = true
		},
		// 获取榜单数据
		getLevelInfo(val) {
			postUrlEncoded('level/info', {
				uid: this.uid,
				ticket:this.ticket,
				os:this.os,
				deviceId:this.deviceId,
				appid:this.appid,
				language:this.language,
				appVersion:this.appVersion,
				levelType: val
			}).then(res => {
				if (res.code == 200) {
					if (val == 1) {
						this.wealthUserData = res.data.levelVO;
						// this.wealthTableData = this.processTableData(res.data.rewardVoList)
						const processedData = this.processTableData(res.data.rewardVoList)
						// 将processedData内对应的level加入explist1对应level的exp
						this.wealthTableData = processedData.map(item => {
							const expItem = this.expList1.find(exp => exp.level === item.level);
							return {
								...item,
								exp: expItem ? expItem.exp : ''
							};
						});
						// console.log(this.wealthTableData)
					} else {
						this.charmUserData = res.data.levelVO;
						// this.charmTableData = this.processTableDataList(res.data.rewardVoList)
						const processedData2 = this.processTableDataList(res.data.rewardVoList)
						// 将processedData2内对应的level加入explist2对应level的exp
						this.charmTableData = processedData2.map(item => {
							const expItem = this.expList2.find(exp => exp.level === item.level);
							return {
								...item,
								exp: expItem ? expItem.exp : ''
							};
						});
						// console.log(this.charmTableData)
					}
				} else {
					console.log(res.message)
					uni.showToast({
						title: res.message,
						icon: 'error'
					})
				}
			}).catch(err => {
				console.log(err.message)
				uni.showToast({
						title: err.message,
						icon: 'error'
					})
			})
		},
		// 处理财富榜
		processTableData(tableData) {
			return tableData.map(item => ({
				level: item.level,
				iconUrl: item.iconUrl,
				// picUrl: ''
				picUrl: item.picUrl
			}));
		},
		// 处理魅力榜
		processTableDataList(tableData) {
			return tableData.map(item => ({
				level: item.level,
				iconUrl: item.iconUrl
			}));
		},
		// 切换按钮
		getTabButton(val) {
			this.tabIndex = val;
		},
		// 页面切换
		onTabChange(e) {
			this.tabIndex = e.detail.current
		},
		// 回退APP端
		getBack() {
			if (this.platform === 'ios') {
				console.log('执行ios回退')
				// WKWebViewJavascriptBridge.callHandler('backToFront')
				window.webkit.messageHandlers.backToFront.postMessage(null) 
			} else if (this.platform === 'android') {
				console.log('执行andriod回退')
				WebViewJavascriptBridge.backToFront(null, null)
			} else {
				console.log('其他平台:', platform);
			}
		},
		//检查平台
		checkPlatform() {
			// 获取系统信息
			const systemInfo = uni.getSystemInfoSync();
			this.platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'
			uni.setStorageSync('platform', this.platform)
			if (this.platform === 'ios') {
				console.log('ios回退预处理')
				window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
			}
		},
	}
}
</script>

<style>
.topclub-container {
	width: 100vw;
	height: 100vh;
	display: flex;
	flex-direction: column;
	box-sizing: border-box;
}

.safeTop {
	width: 100%;
}

.safeBottom {
	width: 100%;
	position: fixed;
	bottom: 0;
}

.safeContent {
	width: 100%;
}

.safe-container {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	position: relative;
}

.bg-wealth {
	background: linear-gradient(90deg, #110D04 0%, #342812 35%, #342812 56%, #110D04 100%);
}

.bg-charm {
	background: linear-gradient(90deg, #0F0307 0%, #331322 35%, #331322 56%, #0F0307 100%);
}

.card-bg {
	width: 100%;
	height: 15rem;

}

.card-wealth {
	background: url('@/static/bg-wealth@2x.png') no-repeat;
	background-size: 100% 100%;
}

.card-charm {
	background: url('@/static/bg-charm@2x.png') no-repeat;
	background-size: 100% 100%;
}

/* 导航 */

.card-infoBox {
	width: 100%;
	height: 100%;
	position: absolute;
	top: 0;
}

.tab-switchBox {
	height: 3rem;
	display: flex;
	align-items: center;
	box-sizing: border-box;
	padding: 0 0.8rem;
	margin-top:1rem;
}

.nav-back {
	width: 2rem;
	height: 2rem;
}

.nav-back img {
	width: 100%;
	height: 100%;
}


.tab {
	width: calc(100% - 1.5rem);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.tabContent {
	width: 80%;
	height: 3rem;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	place-items: center;
	box-sizing: border-box;
	align-items: end;
}

.tab-item {
	width: 50%;
	height: 100%;
	color: rgba(255, 255, 255, 0.6);
	font-size: 1rem;
	position: relative;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
}


.tab-item.active {
	color: #FFFFFF;
	font-weight: 600;
}

.tab-item.active::after {
	content: '';
	position: absolute;
	bottom: 5px;
	/* 设置下划线距离文字的间距 */
	left: 50%;
	transform: translateX(-50%);
	width: 30%;
	/* 下划线宽度 */
	height: 3px;
	/* 下划线高度 */
	background-color: #FFFFFF;
	/* 下划线颜色 */
	border-radius: 2px;
	/* 圆角效果 */
}

.tabPage {
	width: 100%;
	height: calc(100% - 4rem);
	box-sizing: border-box;
	padding: 1rem 0;
	/* background: pink; */

}

.tabPage-item {
	width: 100%;
	height: 100%;

	display: flex;
	justify-content: center;
	align-items: center;
	overflow-x: hidden;
	overflow-y: auto;
}

.level-itemBox {
	width: 100%;
	height: 100%;
	padding: 0 1rem;
	box-sizing: border-box;
	
}

.card-viewBox {
	margin-top: 1rem;
}

.sub-viewBox {
	margin-top: 1rem;
}

/*  */
.gift-item {
	width: 100%;
	display: flex;
	margin-bottom: 0.5rem;
}

.gift-img {
	width: 3rem;
	height: 3rem;
	/* background: #fff; */
	border-radius: 50%;
}

.gift-wealth {
	background: url('@/static/icon-wealth@2x.png') no-repeat;
	background-size: 100% 100%;
}

.gift-charm {
	background: url('@/static/icon-charm@2x.png') no-repeat;
	background-size: 100% 100%;
}

.gift-right {
	width: calc(100% - 4rem);
	padding: 0 1rem;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.gift-wealthText {
	color: #FFDFA4;
}

.gift-charmText {
	color: #FFA4CD;
}

.weight-text {
	font-weight: 600;
	font-size: 0.95rem;
}

.light-text {
	font-size: 0.8rem;
}

.light-wealth {
	color: #C5AC83;
}

.light-charm {
	color: #C583A1;
}

/* 加载动画样式 */
.loading-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #201b29;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.loading-spinner {
    width: 2rem;
    height: 2rem;
    border: 5px solid #fff;
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

.loading-text {
    font-size: 0.8rem;
    color: #fff;
    margin-top: 1rem;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }
    100% {
        transform: rotate(360deg);
    }
}

/* 添加过渡效果样式 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>