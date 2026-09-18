<template>
	<view class="pageContainer">
		<!--  -->
		<view class="pageContent">
			<view class="title">
				{{$t('title')}}
			</view>
			<!--  -->
			<view class="content">
				<view class="tab">
					<view class="tabContent">
						<text :class="{ tabActive:tabIndex == 0 }" @click="getTabButton(0)">{{$t('tab1')}}</text>
						<!-- <text :class="{ tabActive:tabIndex == 1 }" @click="getTabButton(1)">{{$t('tab2')}}</text> -->
						<!-- <text :class="{ tabActive:tabIndex == 2 }" @click="getTabButton(2)">{{$t('tab3')}}</text> -->
						<text :class="{ tabActive:tabIndex == 1 }" @click="getTabButton(1)">{{$t('tab3')}}</text>
					</view>
				</view>
				<!--  -->
				<view class="swiperPage">
					<swiper class="tabPage" scroll-x :autoplay="false" :loop="false" :indicator-dots="false"
						:current="tabIndex" @change="onTabChange">
						<swiper-item class="tabPage-item">
							<!-- @getReward="getTabStatus" @getContributeReward="getDailyStatus" -->
							<DailyPage :dataList="dayIncomeList" @getReward="getBtnStatus('day')"
								@getContributeReward="getTabStatus('nowDay')" />
						</swiper-item>
						<!-- <swiper-item class="tabPage-item">
							<WeekPage :dataList="weekIncomeList" @getReward="getBtnStatus('week')" />
						</swiper-item> -->
						<swiper-item class="tabPage-item">
							<MonthPage :dataList="monthIncomeList" @getReward="getBtnStatus('month')" />
						</swiper-item>
					</swiper>
				</view>
			</view>
		</view>
		<!--  -->
	</view>
</template>

<script>
	import DailyPage from '../../components/pageView/DailyPage/DailyPage.vue';
	import WeekPage from '../../components/pageView/WeekPage/WeekPage.vue';
	import MonthPage from '../../components/pageView/MonthPage/MonthPage.vue';
	import {
		postUrlEncoded
	} from '../../utils/api.js'

	export default {
		components: {
			DailyPage,
			WeekPage,
			MonthPage
		},
		data() {
			return {
				// 公共数据
				ticket: '', //6282cb7119cae64fc969b9dd4646114f
				uid: '', //9113009
				language: 'en',
				deviceId: '',
				roomId: '10000398502', //
				appVersion: '1.0.1.2', //1.0.1.2
				// 其他数据
				tabIndex: 0,
				dayIncomeList: {},
				weekIncomeList: {},
				monthIncomeList: {}
			}
		},
		created() {
			this.loadData()
		},
		mounted() {
			// this.getRoomData('day')
			// [this.getRoomData('day'), this.getRoomData('week'), this.getRoomData('month')]
			Promise.all([this.getRoomData('day'), this.getRoomData('month')]).then(res => {
				console.log('所有异步任务执行成功')
			}).catch(error => {
				console.log('所有异步任务执行失败', error)
			})
		},
		methods: {
			loadData() {
				const urlParams = new URLSearchParams(window.location.search);
				const hashParams = new URLSearchParams(window.location.hash.substring(2));

				// 获取 ticket 和 uid
				this.ticket = urlParams.get('ticket') || hashParams.get('ticket') || this
				.ticket; //'9ed9e988eb7a402735bdfb54882d566e'
				this.uid = urlParams.get('uid') || hashParams.get('uid') || this.uid; //'9103107'
				this.language = urlParams.get('language') || hashParams.get('language') || this.language; //en
				this.deviceId = urlParams.get('deviceId') || hashParams.get('deviceId') || this.deviceId; //en
				this.roomId = urlParams.get('roomId') || hashParams.get('roomId') || this.roomId; //|| '10000407'
				this.appVersion = urlParams.get('appVersion') || hashParams.get('appVersion') || this
				.appVersion; //|| '1.0.1.2'


				// 国际化
				this.$i18n.locale = this.language;
				uni.setStorageSync('lang', this.language);
				if (this.language === 'ar') {
					document.documentElement.setAttribute('dir', 'rtl');
				} else {
					document.documentElement.removeAttribute('dir');
				}

			},
			// 
			onTabChange(e) {
				this.tabIndex = e.detail.current
				// console.log('tabIndex',e.detail.current)
			},
			// 
			getTabButton(val) {
				this.tabIndex = val;
			},
			// 
			getRoomData(val) {
				postUrlEncoded('roomContributionTask/getTaskInfo', {
					uid: Number(this.uid),
					roomId: Number(this.roomId),
					ticket: this.ticket,
					taskType: val,
					appVersion: this.appVersion
				}).then(res => {
					if (res.code == 200) {
						if (val == 'day') {
							this.dayIncomeList = res.data;
							
							// console.log(this.dayIncomeList)
							// this.dayIncomeList.lastRewardReceiveStatus = 0;//测试
						} else if (val == 'week') {
							this.weekIncomeList = res.data;
							// console.log(this.weekIncomeList)
						} else if (val == 'month') {
							this.monthIncomeList = res.data;
							// console.log(this.monthIncomeList)
						}
					} else {

						uni.showToast({
							icon: 'error',
							title: res.message
						})

					}
				})
			},

			// 
			getTabStatus(val) {
				// console.log('执行')
				this.dayIncomeList.todayRewardReceiveStatus = 2;
				postUrlEncoded('roomContributionTask/receiveReward', {
					uid: Number(this.uid),
					roomId: Number(this.roomId),
					ticket: this.ticket,
					taskType: val,
					appVersion: this.appVersion
				}).then(res => {
					if (res.code == 200) {
						this.dayIncomeList.todayRewardReceiveStatus = 2;
						this.dayIncomeList.lastRewardValue = res.data.lastRewardValue;
					} else {
						uni.showToast({
							icon: 'error',
							title: res.message,
							duration: 3000
						})
					}
				})
			},
			// 
			getBtnStatus(val) {
				// console.log('领取')
				this.dayIncomeList.lastRewardReceiveStatus = 2;
				postUrlEncoded('roomContributionTask/receiveReward', {
					uid: Number(this.uid),
					roomId: Number(this.roomId),
					ticket: this.ticket,
					taskType: val,
					appVersion: this.appVersion
				}).then(res => {
					if (res.code == 200) {
						if (val == 'day') {
							this.dayIncomeList.lastRewardReceiveStatus = 2;
							this.dayIncomeList.lastRewardValue = res.data.lastRewardValue;
						} else if (val == 'week') {
							this.weekIncomeList.lastRewardReceiveStatus = 2;
							this.weekIncomeList.lastRewardValue = res.data.lastRewardValue;
						} else if (val == 'month') {
							this.monthIncomeList.lastRewardReceiveStatus = 2;
							this.monthIncomeList.lastRewardValue = res.data.lastRewardValue;
						}
					} else {
						uni.showToast({
							icon: 'error',
							title: res.message
						})
					}
				})
				console.log(val)

			}

		}
	}
</script>

<style>
	.pageContainer {
		width: 100vw;
		height: 100vh;
	}

	.pageContent {
		width: 100%;
		height: 100%;
	}

	.title {
		width: 100%;
		height: 2rem;
		line-height: 2rem;
		text-align: center;
		padding: 0.5rem 0;
		font-weight: 600;
		font-size: 1rem;
		border-bottom: 1px solid rgba(207, 208, 217, 0.2);
	}

	.content {
		width: 100%;
		height: calc(100% - 3rem);
		overflow-y: scroll;
		overflow-x: hidden;
		/* 平滑滚动，适用于安卓设备 */
		-webkit-overflow-scrolling: touch;
	}

	.tab {
		width: 100%;
		height: 3rem;
		padding: 0.5rem 0 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.tabContent {
		width: 80%;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		place-items: center;
		background: #efefef;
		border-radius: 2rem;
		color: #9FA2B3;
	}

	.tabContent text {
		width: 100%;
		height: 2rem;
		line-height: 2rem;
		text-align: center;
		font-size: 0.8rem;
	}

	.tabActive {
		background: linear-gradient(138deg, #D468FF 0%, #8E51FF 100%);
		color: #fff;
		border-radius: 2rem;
	}

	.swiperPage {
		width: 100%;
		/* height: calc(100% - 5rem); */
		height: 38rem;
		position: relative;
		z-index: 10;
	}

	.tabPage {
		width: 100%;
		height: 100%;
	}

	.tabPage-item {
		width: 100%;
		height: 100%;
		padding: 0 1rem;
		box-sizing: border-box;
	}
</style>