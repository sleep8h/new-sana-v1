<template>
	<view class="detail-container">
		<!-- 顶部安全区 -->
		<view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
		<!-- 内容视图 -->
		<view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
			<!-- 导航 -->
			<view class="nav-container">
				<navBar :isText="false" themeType="black" :rightLink="true" @onLeftClick="back">
					<template #center>{{$t('title')}}</template>
				</navBar>
			</view>
			<view class="detail">
				<!-- 列表卡片 -->
				<view class="list-detail-more">
					<view class="list-item-more">
						<view class="left-list-detail-more">
							<view class="list-img-more">
								<img :src="detailList.coverPicUrl || '/guildSearch/static/pawa_avatar.png'" alt="" />
							</view>
							<!--  -->
							<view class="list-info-more">
								<view class="list-lable-more">
									{{$t('guildName')}}：<text>{{detailList.guildName || '****'}}</text>
								</view>
								<view class="list-lable-more">
									{{$t('guildId')}}：<text>{{detailList.guildId || '****'}}</text>
								</view>
								<view class="list-lable-more">
									{{$t('presidentNick')}}：<text>{{detailList.founderNick || '****'}}</text>
								</view>
							</view>
						</view>
						<view :class="this.language == 'ar' ? 'left-tag' :'right-tag'">
							<view class="operate-btn-more">
								{{$t('applied')}}
							</view>
						</view>
					</view>
				</view>
				<!-- 列表成员 -->
				<view class="list-brand">
					<view class="list-brand-info">{{$t('guildMemebr')}}:<text>{{detailList.memberCounts || 0}}</text>
					</view>
					<view class="list-brand-info">{{$t('guildMemberIncome')}}:<text>{{detailList.rankNo || 0}}</text>
					</view>
					<view class="list-brand-info list-flex-box" @click="getIncomePage">
						<view class="list-flex-text">{{$t('incomeReward')}}</view>
						<view class="list-flex-img" @click="getIncomePage">
							<img v-if="this.language!='ar'" src="@/static/right@2x.png" alt="" />
							<img v-else src="@/static/left@2x.png" alt="" />
						</view>
						
					</view>
				</view>
				<!--  -->
				<view class="quit-Box" @click="openQuitView">
					{{$t('outBtn')}}
				</view>
			</view>
			<!-- END -->
		</view>
		<!-- 底部安全区 -->
		<view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>
		<!-- 缴纳罚金退出弹窗 -->
		<PopupView01 :showPopup="isQuit" @close="closeQuitView">
			<div class="popup-title">
				{{$t('tips')}}
			</div>
			<div class="popup-text">
				<text class="popup-faqText">{{getWithdrawText(detailList.payGoldBeans)}}</text>
				<view class="radio-color">
					<label class="radio">
						<radio color="#936AFF" :checked="isChecked" @click="radioChange" />
						<text :class="{'agree-text': true, 'checked': isChecked}">{{$t('agreeText')}}</text>
					</label>
				</view>
			</div>
			<div class="popup-buttonBox">
				<button class="cancelBtn" @click="closeQuitView">{{$t('cancelText')}}</button>
				<button class="confirmBtn" :disabled="!isChecked" @click="getOutGuild">{{$t('confirmText')}}</button>
			</div>
		</PopupView01>
		<!-- 免罚金退出 -->
		<PopupView01 :showPopup="isFree" @close="closeFeeView">
			<div class="popup-title">
				{{$t('tips')}}
			</div>
			<div class="popup-text">
				<text class="popup-lightText">{{$t('freeGoldBeans')}}</text>
			</div>
			<div class="popup-buttonBox">
				<button class="cancelBtn" @click="closeFeeView">{{$t('cancelText')}}</button>
				<button class="confirmBtn"  @click="getOutGuild">{{$t('confirmText')}}</button>
			</div>
		</PopupView01>
		
		<!-- 消息提示框 -->
		<Toast :message="toastMessage" :visible="isToastVisible" :icon="iconType" />

	</view>
</template>

<script>
	import {computed} from 'vue'
	import {
		getRequest,
		postUrlEncoded
	} from '../../utils/api.js';
	import navBar from '../../components/navBar/navBar.vue';
	import PopupView01 from '../../components/PopupView01/PopupView01.vue';
	import Toast from '../../components/Toast/Toast.vue'
	export default {
		components: {
			navBar,
			PopupView01,
			Toast
		},
		data() {
			return {
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				detailList: uni.getStorageSync('guildDetail') || [],
				dirChange: uni.getStorageSync('dirChange'),
				guildId: "",
				platform: '',
				isQuit: false,
				isFree:false,
				isChecked: false,
				toastMessage: '',
				isToastVisible: false,
				iconType: 1,
				cost:0

			}
		},
		created() {
			this.checkPlatform();
		},
		mounted() {

			this.$i18n.locale = this.language;

			if (this.language === 'ar') {
				this.dirChange = false;
				document.documentElement.setAttribute('dir', 'rtl');
			} else {
				this.dirChange = true;
				document.documentElement.removeAttribute('dir');
			}

		},
		computed:{
			uid(){
				return this.$store.state.uid
			},
			ticket(){
				return this.$store.state.ticket
			},
			language(){
				return this.$store.state.language
			},
		},
		methods: {
			
			// 返回
			back() {
				// WebdivJavascriptBridge.backToFront(null, null)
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
			// 回退预处理
			checkPlatform() {
				// 获取系统信息
				const systemInfo = uni.getSystemInfoSync();
				this.platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'
				if (process.env.UNI_PLATFORM != 'h5') {
					if (this.platform === 'ios') {
						console.log('ios回退预处理')
						window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);

					}
				}

			},
			// 弹窗-显示Toast信息
			showCustomToast(errorText, iconType, duration) {
				this.iconType = iconType;
				this.toastMessage = errorText;
				this.isToastVisible = true;
				setTimeout(() => {
					this.isToastVisible = false;
				}, duration); // 5秒后自动隐藏
			},
			// 查看是否加入
			getStatus(val) {
				if (val === 0) {
					return this.$t('noApplied')
				} else if (val === 1) {
					return this.$t('applied')
				} else {
					return this.$t('joinded')
				}
			},
			openQuitView() {
				if(this.detailList.needPayExitFee){
					this.isQuit = true;
				}else{
					this.isFree = true
				}
			},
			// 
			closeQuitView() {
				this.isQuit = false;
				this.isChecked = false;
			},
			// 
			radioChange(evt) {
				this.isChecked = !this.isChecked;
				console.log(this.isChecked)
			},
			// 成员退出工会
			getOutGuild() {
				
				if(this.detailList.needPayExitFee){
					if (!this.isChecked) {
						return;
					}
					this.cost = this.detailList.payGoldBeans
				}else{
					this.cost = 0
				}

				// console.log('执行')
				postUrlEncoded('guild/member/quit', {
					uid: this.uid,
					ticket: this.ticket,
					cost: this.cost
				}).then(res => {
					if (res.code == 200) {

						uni.showToast({
							icon: 'success',
							title: res.message,
							duration: 3000
						})
						
						if(this.detailList.needPayExitFee){
							this.isQuit = false;
						}else{
							this.isFree = false
						}

						this.back(); //退回ios端或andriod

					} else {
						this.showCustomToast(res.message, 2, 3000)
					}
				})

			},
			// 文本替换
			getWithdrawText(goldBeans) {
				return this.$t('outTipText', {
					gold: goldBeans
				});
			},
			// 进入收入奖励页面
			getIncomePage(){
				uni.navigateTo({
					url:'/pages/detail/incomeReward/incomeReward'
				})
			},
			// 
			closeFeeView(){
					this.isFree = false
			},

		}
	}
</script>

<style>
	.detail-container {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
		/* position: relative; */

	}

	.nav-container {
		width: 100%;
		height: 3.5rem;
		box-sizing: border-box;
		padding: 0 1rem;
	}

	.safeTop {
		width: 100%;
	}

	.safeBottom {
		width: 100%;
		position: fixed;
		bottom: 0;
		background: #fff;

	}

	.safeContent {
		width: 100%;

	}

	.detail {
		width: 100%;
		height: calc(100% - 3.5rem);
		padding: 1rem;
		box-sizing: border-box;
	}

	.list-item-more {
		width: 100%;
		background: url('../../static/Group 1318.png') no-repeat;
		background-size: 100% 100%;
		margin-bottom: 0.5rem;
		box-sizing: border-box;
		padding: 1rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 1rem;
		position: relative;
		border-radius: 10px;

	}

	.left-list-detail-more {
		width:100%;
		display: flex;
		align-items: center;
	}

	.list-lable-more {
		width: 100%;
		padding-bottom: 0.5rem;
	}

	.list-lable-more text {
		width: 5rem;
		overflow: hidden;
		text-overflow: ellipsis;
		text-wrap: nowrap;
	}

	.list-img-more {
		width: 4rem;
		height: 4rem;
	}

	.list-img-more img {
		width: 100%;
		height: 100%;
	}


	.right-tag {
		display: flex;
		flex-direction: column;
		align-items: center;
		position: absolute;
		top: 35%;
		right: 0.9rem;
	}

	.left-tag {
		display: flex;
		flex-direction: column;
		align-items: center;
		position: absolute;
		top: 35%;
		left: 0.9rem;
	}

	.operate-btn-more {
		padding: 0.4rem 1rem;
		border-radius: 50px;
		background: rgba(231, 231, 235, 0.6);
		color: #fff;
		font-size: 0.9rem;
	}

	.list-info-more {
		width: calc(100% - 4rem);
		padding: 0.5rem 0.25rem;
		font-size: 0.9rem;
		overflow: hidden;
	}

	.list-brand-info {
		font-size: 1rem;
		padding: 1rem 0;
		border-bottom: 1px solid #CFD0D9;
	}

	.list-brand-info text {
		font-weight: 600;
		margin-left: 0.5rem;
	}
	
	.list-flex-box{
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.list-flex-text{
		font-size: 1rem;
	}
	
	.list-flex-img{
		width: 1.5rem;
		height: 1.5rem;
	}
	
	.list-flex-img img{
		width: 100%;
		height: 100%;
	}

	.quit-Box {
		width: 90%;
		height: 3rem;
		line-height: 3rem;
		font-size: 1rem;
		border-radius: 50px;
		text-align: center;
		background: #e6e7eb;
		color: #9FA2B3;
		position: absolute;
		bottom: 5rem;
		box-sizing: border-box;
	}

	/*  */
	.popup-title {
		width: 100%;
		text-align: center;
		font-size: 1rem;
		font-weight: 600;
	}

	.popup-text {
		width: 100%;
		height: auto;
		padding: 1rem 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	.radio-color {
		display: flex;
		margin-top: 1rem;
	}

	.radio-color radio {
		transform: scale(0.7);
		margin-right: 8px;
	}

	.radio {
		display: flex;
		align-items: center;
		margin-right: 8px;
		/* 给radio和text之间增加一些间距 */
	}

	.agree-text {
		transition: transform 0.3s ease, opacity 0.3s ease;
		/* 平滑过渡动画 */
		white-space: nowrap;
	}

	.agree-text.checked {
		animation: moveText 0.6s ease forwards;
		/* 应用动画 */
	}

	@keyframes moveText {
		0% {
			transform: translateX(0);
			/* 初始位置 */
		}

		50% {
			transform: translateX(10px);
			/* 右移 */
		}

		,
		100% {
			transform: translateX(0);
			/* 回到原位置 */
		}
	}

	.popup-faqText {
		text-align: left;
		word-break: break-word;
		font-size: 1rem;
		font-weight: 600;
	}
	
	.popup-lightText {
		text-align: left;
		word-break: break-word;
		font-size: 1rem;
	}

	.popup-buttonBox {
		width: 100%;
		height: 50px;
		display: flex;
		align-items: center;

	}

	.popup-buttonBox uni-button:after {
		border: none;
	}

	.popup-buttonBox uni-button[disabled]:not([type]) {
		background: #e6e7eb;
		color: #9FA2B3;
	}


	.cancelBtn {
		width: 104px;
		height: 40px;
		line-height: 40px;
		background: #e6e7eb;
		color: #9FA2B3;
		border-radius: 20px;
	}

	.confirmBtn {
		width: 104px;
		height: 40px;
		line-height: 40px;
		background: #9469fe;
		color: #fff;
		border-radius: 20px;
		border-radius: 20px;
	}

	.agree-text {
		transition: color 0.3s ease;
	}
</style>