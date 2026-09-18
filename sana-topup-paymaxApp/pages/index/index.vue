<template>
	<view class="container">
		<view class="payBox">
			<!-- 充值方式 -->
			<view class="way">
				<view class="way-top">
					<!-- 获取国家选项 -->
					<view class="way-top-right">
						<!-- <country-select :codeName="code" @selectCountry="getValue"></country-select> -->
						<view class="select-box">
							<view class="country-label" v-if="countryList" @click="getList">
								<view class="selcect-leftBox">
									<view class="countryImg">
										<img v-if="countryIcon" :src="countryIcon" alt="" />
									</view>
									<view class="countryName">
										{{ countryName || defaultCountryName}}
									</view>
								</view>
								<view class="selcect-rightBox">
									<view class="down-arrow">
									</view>
								</view>
							</view>
						
							<view class="country-list" v-if="isSelectShow">
								<view class="country-item" v-for="(item, index) in countryList" :key="item.code"
									@click="getCountry(item, index)" :class="{ selectedPicker: selectedIndex === index }">
									<view class="iconImg">
										<img :src="item.countryIcon" alt="" />
									</view>
									<text>{{item.country}}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
				<!-- 支付方式列表 -->
				<view class="way-bottom" v-show="isShow">
					<view class="card-item" v-for="(item,index) in payMethods" :key="item.id"
						@click="getPayMethods(item, index)" :class="{ selected: selectedIndex === index }">
						<view class="card-icon" :class="this.language != 'ar' ? 'card-icon-right' : 'card-icon-left'">
							<img :src="item.ico" alt="" />
						</view>
						<view class="card-method">
							{{ item.rname || 'Touchsn Go'}}
						</view>
					</view>
				</view>
				<!--  -->
			</view>
			<!-- 对应金币 -->
			<view class="quantity">
				<!--  -->
				<view class="buy-bottom" v-show="isShow">
					<!-- :class="{ selected: selectedMoneyIndex === index }" -->
					<view class="diamond-item" v-for="(item,index) in quantity" :key="item.goldNum"
						@click="getDiamond(item,index)" >
						
						<view class="diamond-top">
							<view class="diamond-icon" :class="this.language != 'ar' ? 'diamond-icon-right' : 'diamond-icon-left'">
								<img :src="item.goldIcon" alt="" />
							</view>
							<view class="diamond-num">
								{{ item.goldNum }}
							</view>
						</view>
						<view class="diamond-bottom">
							<text>{{unit}} {{getTotalPrice(item.money)}}</text>
						</view>
					</view>
				</view>
				<!--  -->
			</view>
		</view>


		<!-- Mifapay邮箱手机号信息绑定 -->
		<view v-if="showPopup" class="popup-overlay" @click="closePopup">
			<!-- 弹窗内容，阻止点击事件冒泡 -->
			<view class="popup-content" @click.stop>
				<view class="popup-form">
					<InputField :label="$t('bindText1')" v-model="mifaPayAccount.billingFirstName" />
					<InputField :label="$t('bindText2')" v-model="mifaPayAccount.billingLastName"  />
					<InputField :label="$t('bindText3')" type="number" v-model.number="mifaPayAccount.billingPhone"  />
					<InputField :label="$t('bindText4')" v-model="mifaPayAccount.email"  />
				</view>
				<view class="popup-actions">
					<button @click="cancleBind">{{$t('cancelBtn')}}</button>
					<button @click="confirmBind">{{$t('confirmBtn')}}</button>
				</view>
			</view>
		</view>
		<!-- Mifapay支付兑换码  -->
		<view v-if="showCopy" class="popup-overlay" @click="closeCopyPop">
			<!-- 弹窗内容，阻止点击事件冒泡 -->
			<view class="popup-content" @click.stop>
				<div class="popup-title">
					{{$t('hint')}}
				</div>
				<view class="popup-form">
					<text class="popup-tips">{{$t('hintText')}}</text>
					<textarea v-model="payCode" class="paycodeBox"/>
				</view>
				<view class="popup-actions">
					<view class="popup-copy" @click="copyText">
						{{$t('copyBtn')}}
					</view>
				</view>
			</view>
		</view>
		<!-- END -->
	</view>
</template>

<script>
	import sendPaymaxRequest from '../../utils/requestAxios.js'
	import {getRequest,postUrlEncoded} from '../../utils/newapi.js'

	export default {
		data() {
			return {
				language: 'en',
				code: '',
				pawaId:'',
				uid:'',//9000162
				ticket:'',//asd123
				selectedCountry: null,
				selectedIndex: 0,
				selectedMoneyIndex: 0,
				paymaxParam: {
					requestTime: '', //当地时间搓
					outTradeNo: '', //唯一订单号
					subject: '', //标题名称
					totalAmount: '',
					currency: '', //货币单位，USD
					country: '',
					userId: '',
					paymentMethod: '',
					targetOrg: '',
					type: ''
				},
				mifaPayAccount: {
					billingFirstName: '',
					billingLastName: '',
					billingPhone: '',
					email: '',
					hasAccount: false
				},
				countryIcon:'',
				payMethods: [],
				quantity: [],
				chargeProdId: '', //充值项id
				paymentId: '', //支付方式id
				showPopup: false,
				showCopy:false,
				payCode:'1346',
				unit:'USD',
				rate:1,
				// 
				isShow:false,
				countryName: "",
				countryIcon:"",
				isSelectShow: false,
				selectedIndex: 0, // 默认选中第一个国家
				defaultCountryName: 'Brazil', // 默认国家名
				countryList: uni.getStorageSync('countryList') || [],
			}
		},
		created() {
			// 初始化渲染
			this.loadInit();
			
		},
		methods: {
			// 初始化
			async loadInit() {
				const urlParams = new URLSearchParams(window.location.search);
				const hashParams = new URLSearchParams(window.location.hash.substring(2));

				this.uid = urlParams.get('uid') || hashParams.get('uid') || this.uid; //
				this.ticket = urlParams.get('ticket') || hashParams.get('ticket') || this.ticket; //
				this.language = urlParams.get('language') || hashParams.get('language') || this.language ;
				this.code = urlParams.get('code') || hashParams.get('code') || this.code ;
				this.pawaId = urlParams.get('pawaId') || hashParams.get('pawaId') || this.pawaId ;

				// 国际化
				this.$i18n.locale = this.language;
				if (this.language === 'ar') {
					document.documentElement.setAttribute('dir', 'rtl');
				} else {
					document.documentElement.removeAttribute('dir');
				}
				uni.setStorageSync('language', this.language);
				// 缓存参数
				uni.setStorageSync('uid', this.uid);
				uni.setStorageSync('ticket', this.ticket);
				uni.setStorageSync('pawaId', this.pawaId);
				uni.setStorageSync('code', this.code);
				
				// console.log(this.uid,this.ticket,this.code);
				
				if(this.code){
					this.getValue(this.code)
				}
				
				if(this.pawaId){
					this.checkUser(this.pawaId)
				}
				
				this.getCountryList();

			},
			// 
			getList() {
				this.isSelectShow = !this.isSelectShow;
			},
			getCountry(item, index) {
				// console.log(item,index);//Proxy(Object) {country: 'Indonesia', code: 'ID'} 1
				this.countryName = item.country;
				this.countryIcon = item.countryIcon;
				this.selectedIndex = index;
				this.isSelectShow = false;
				// console.log(this.countryName,this.countryIcon,this.selectedIndex)
				// this.$emit('selectCountry', item.code);
				this.getValue(item.code)
			},
			// 获取国家列表
			getCountryList() {
				// console.log('初始化国家列表')
				getRequest('/chargeProd/paymax/country').then(res => {
					if (res.code == 200) {
						this.countryList = res.data;
						uni.setStorageSync('countryList', this.countryList);
						// this.getCountry(this.countryList[0],0)
						const newItem = this.countryList.find(item => item.code == this.code)
						// console.log(newItem);
						this.countryName = newItem.country;
						this.countryIcon = newItem.countryIcon;
					}
				})
			},
			// 检查uid
			async checkUser(pawaId) {
				await getRequest('/user/search/user', {
						erbanNo: Number(pawaId)
					})
					.then(res => {
						if (res.code == 200) {
							this.mifaPayAccount = res.data.mifaPayAccount;
							// console.log('this.mifaPayAccount',this.mifaPayAccount)
						}else{
							uni.showToast({
								title:res.message,
								icon:'error'
							})
						}
					})
			},
			// 获取国家对应信息
			async getValue(val) {
				
				this.code = val;
				
				getRequest('/chargeProd/list/h5/v3', {
					code: this.code
				}).then(res => {
					if (res.code == 200) {
						// console.log(res.data[0])

						this.selectedIndex = 0;
						this.selectedMoneyIndex = 0;
						this.paymaxParam.country = this.code;

						this.quantity = res.data[0].chargeList;
						this.payMethods = res.data[0].payments;


						this.getPayMethods(this.payMethods[0], 0);

						// this.getDiamond(this.quantity[0], 0)
						
						// 
						this.isShow = true;
					}else{
						this.isShow = false;
					}
					
				})

			},
			// 跳转到提示界面
			getTips() {
				uni.navigateTo({
					url: '/pages/tips/tips'
				})
			},
			// 获取银行卡信息
			getPayMethods(item, index) {

				this.selectedIndex = index;
				this.paymaxParam.paymentMethod = item.paymentMethodType;
				this.paymaxParam.targetOrg = item.targetOrg;
				this.paymaxParam.type = item.type;
				this.paymentId = item.id;
				this.rate = item.rate;
				this.unit = item.unit;

				// console.log('支付项'item,index)
				// console.log('支付方式', this.paymentId, this.paymaxParam.type, this.paymaxParam.paymentMethod, this.paymaxParam.targetOrg)
			},
			// 获取不同汇率下的货币价格
			getTotalPrice(price){
				return price * this.rate
			},
			// 获取钻石信息
			getDiamond(item, index) {

				this.selectedMoneyIndex = index;
				this.paymaxParam.totalAmount = String(item.money);
				this.chargeProdId = item.chargeProdId;
				
				this.getRecharge()
				// console.log('充值项目',this.paymaxParam.totalAmount,this.chargeProdId)
			},
			// paymax生成订单编号
			async getOrderId() {
				await getRequest('/google/charge/placeOrderH5', {
					// uid: this.userData.userUid,
					uid:this.uid,
					chargeProdId: this.chargeProdId
				}).then(res => {

					this.paymaxParam.outTradeNo = res.data.payObject.recordId;
					console.log('订单编号', this.paymaxParam.outTradeNo)
				})
			},
			// 发起订单
			async getRecharge() {

				if (this.uid == '') {
					uni.showToast({
						icon: 'error',
						title: this.$t('AlertText1')
					})
					return;
				}

				await this.getOrderId();
				
				console.log('this.paymaxParam.type',this.paymaxParam.type)
				if (this.paymaxParam.type == 'PayerMax') {
					// 判断订单号不为空
					console.log('进入paymax支付渠道')
					if (this.paymaxParam.outTradeNo != '') {
						this.getPayMax();

					}

				} else if (this.paymaxParam.type == 'MifaPay') {
					console.log('进入mipay支付渠道')
					const hasMiAccount = this.mifaPayAccount.hasAccount;
					console.log('hasMiAccount', hasMiAccount)
					if(hasMiAccount){
						uni.showLoading({
							title:'Loading',
						});
						this.getMifaPay();
					}else{
						this.showPopup = true;
					}
				}
			},
			// paymax支付请求服务
			getPayMax() {

				// 获取当前时间的 Date 对象
				const now = new Date();

				// 转换为 ISO 格式字符串（包括时区信息）
				const isoString = now.toISOString();

				// 获取当前时间的时间戳（毫秒）
				const timestamp = now.getTime();

				// 参数
				const paymaxParam = {
					requestTime: isoString,
					outTradeNo: this.paymaxParam.outTradeNo,
					subject: this.paymaxParam.paymentMethod + this.paymaxParam.targetOrg + '支付',
					totalAmount: this.paymaxParam.totalAmount,
					currency: 'USD',
					country: this.paymaxParam.country,
					// userId: this.userData.userUid,
					userId: this.uid,
					paymentMethod: this.paymaxParam.paymentMethod, // 支付方式
					targetOrg: this.paymaxParam.targetOrg, // 目标组织
				};

				// console.log(paymaxParam)

				// 调用发送请求的函数
				sendPaymaxRequest('orderAndPay', paymaxParam)
					.then(response => {
						console.log('paymax请求:', response);

						const redirectUrl = response.data.redirectUrl
						// console.log(redirectUrl);

						// 判断平台进行跳转
						if (process.env.UNI_PLATFORM === 'h5') {
							// 在H5环境下
							window.location.href = redirectUrl;
						} else if (process.env.UNI_PLATFORM === 'app-plus') {
							// 在 App 环境下
							if (typeof plus !== 'undefined' && plus.runtime) {
								plus.runtime.openURL(redirectUrl);
							} else {
								console.warn("当前环境不支持 openURL 跳转");
							}
						} else if (process.env.UNI_PLATFORM === 'mp-weixin') {
							// 在微信小程序环境下，外部链接需要用 web-view 组件打开
							uni.navigateTo({
								url: `/pages/webview/webview?redirectUrl=${encodeURIComponent(redirectUrl)}`
							});
						} else {
							console.error('不支持的运行平台');
						}
					})
					.catch(error => {
						console.error('请求失败:', error);
					});
			},
			// mifaPay账户绑定
			closePopup() {
				this.showPopup = false;
			},
			closeCopyPop(){
				this.showCopy = false;
				this.payCode = ''
			},
			cancleBind(){
				this.closePopup();
				this.mifaPayAccount.billingFirstName='';
				this.mifaPayAccount.billingLastName='';
				this.mifaPayAccount.billingPhone='';
				this.mifaPayAccount.email='';
			},
			// 
			confirmBind(){
				
				// 验证字段是否为空
				      if (!this.mifaPayAccount.billingFirstName) {
				        uni.showToast({
				          icon: 'none',
				          title: this.$t('AlertText2')
				        });
				        return;
				      }
				      if (!this.mifaPayAccount.billingLastName) {
				        uni.showToast({
				          icon: 'none',
				          title:this.$t('AlertText3')
				        });
				        return;
				      }
				      if (!this.mifaPayAccount.billingPhone) {
				        uni.showToast({
				          icon: 'none',
				          title: this.$t('AlertText4')
				        });
				        return;
				      }
				
				      // 验证邮箱格式
				      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
				      if (!emailPattern.test(this.mifaPayAccount.email)) {
				        uni.showToast({
				          icon: 'none',
				          title:this.$t('AlertText5')
				        });
				        return;
				      }
				
				postUrlEncoded('/mifaPay/bindAccount',{
					billingFirstName: this.mifaPayAccount.billingFirstName,
					billingLastName: this.mifaPayAccount.billingLastName,
					billingPhone: this.mifaPayAccount.billingPhone,
					email: this.mifaPayAccount.email,
					uid:this.uid
					// uid:this.userData.userUid
				}).then(res => {
					if(res.code == 200){
						
						
						uni.showToast({
							icon:'success',
							title:res.message
						})
						this.cancleBind();
						this.mifaPayAccount.hasAccount = true;
						this.getMifaPay();
						
					}else{
						uni.showToast({
							icon:'error',
							title:res.message
						})
					}
				})
			},
			// mifaPay支付请求
			getMifaPay() {
				
				postUrlEncoded('/mifaPay/placeOrder', {
					// uid: this.userData.userUid,
					uid:this.uid,
					chargeProdId: this.chargeProdId,
					paymentId: this.paymentId
				}).then(res => {
					
					const redirectUrl = res.data.payUrl
					
					if(this.paymaxParam.targetOrg == 'EG_CASH'){
						this.showCopy = true;
						this.payCode = redirectUrl;
						
					}else{
						console.log('平台跳转')
						// 判断平台进行跳转
						if (process.env.UNI_PLATFORM === 'h5') {
							// 在H5环境下
							window.location.href = redirectUrl;
						} else if (process.env.UNI_PLATFORM === 'app-plus') {
							// 在 App 环境下
							if (typeof plus !== 'undefined' && plus.runtime) {
								plus.runtime.openURL(redirectUrl);
							} else {
								console.warn("当前环境不支持 openURL 跳转");
							}
						} else if (process.env.UNI_PLATFORM === 'mp-weixin') {
							// 在微信小程序环境下，外部链接需要用 web-view 组件打开
							uni.navigateTo({
								url: `/pages/webview/webview?redirectUrl=${encodeURIComponent(redirectUrl)}`
							});
						} else {
							console.error('不支持的运行平台');
						}
					}
					
					uni.hideLoading()
				}).catch(error => {
					console.error('请求失败:', error);
				})
			},
			//粘贴
			async copyText() {
			      try {
			        // 使用 Clipboard API 将文本复制到剪贴板
			        await navigator.clipboard.writeText(this.payCode);
			       uni.showToast({
			       	icon:'success',
					title:this.$t('AlertText')
			       })
			      } catch (error) {
			        // 复制失败的处理
			        uni.showToast({
					icon: 'error',
			          title: this.$t('AlertText7')
			          
			        });
			}
		},
		
		}
		// END

	}
</script>

<style>

		.container {
			width: 100vw;
			height: 100vh;
			display: flex;
			flex-direction: column;
			align-items: center;
			background:#f6f7f9;
		}
		
		.payBox{
			width: 100%;
			height: 100%;
			overflow-y: auto;
			overflow-x: hidden;
			padding: 1rem;
			box-sizing: border-box;
		}

		/*  */
		.way {
			width: 100%;
			background: #fff;
			padding: 1rem;
			box-sizing: border-box;
			border-radius: 10px;
		}

		.way-top {
			display: flex;
			justify-content: space-between;
			align-items: center;
			height: 2.2rem;
		}

		.way-top-right {
			min-width: 8rem;
			height: 2.2rem;
		}

		.select-list {
			width: 100%;
			height: 100%;
		}

		.way-bottom {
			display: flex;
			flex-wrap: wrap;
			padding-top: 1rem;
		}

		.card-item {
			width: auto;
			height: 2.1rem;
			display: flex;
			align-items: center;
			box-sizing: border-box;
			padding: 0.2rem 0.8rem;
			background: #f5f5f6;
			border-radius: 2rem;
			margin-bottom: 0.8rem;
			margin-right: 0.5rem;
			font-size: 0.85rem;
		}


		.card-icon {
			width: 1.5rem;
			height: 1.5rem;
			
			display: flex;
			align-items: center;
		}
		
		.card-icon-right{
			margin-right: 0.5rem;
		}
		
		.card-icon-left{
			margin-left: 0.5rem;
		}

		.card-icon img {
			width: 100%;
			height: 100%;
		}


		.card-method {
			text-wrap: nowrap;
			font-size: 0.75rem;
		}

		/*  */
		.quantity {
			width: 100%;
			margin-top: 1rem;
			border-radius: 10px;
			box-sizing: border-box;
		}

		.buy-bottom {
			width: 100%;
			display: grid;
			grid-template-columns: repeat(2,1fr);
			gap: 10px;
		}

		.diamond-item {
			box-sizing: border-box;
			border-radius: 0.5rem;
			background: #f8f9fa;
			display: flex;
			flex-direction: column;
			align-items: center;
			padding: 0.5rem;
		}

		.diamond-top {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			width: 100%;
			height: 6rem;
			background: #fff;
			border-top-left-radius: 10px;
			border-top-right-radius: 10px;
		}

		.diamond-icon {
			width: 3rem;
			height: 3rem;
			display: flex;
			align-items: center;
		}
		
		
		.diamond-icon-left{
			margin-left: 0.5rem;
		}

		.diamond-icon img {
			width: 100%;
			height: 100%;
		}

		.diamond-num {
			width: 100%;
			text-align: center;
			font-size: 1rem;
			color: #674F9D;
			font-weight: 600;
		}

		.diamond-bottom {
			width: 100%;
			height: 2rem;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 0.85rem;
			background-color: #eeeff4;
			border-bottom-left-radius:10px ;
			border-bottom-right-radius:10px ;
		}

		/*  */
		.buy {
			display: flex;
			flex-direction: column;
			align-items: center;
		}

		.buy-btn {
			width: 100%;
		}

		.buy-btn button {
			display: block;
			width: 16rem;
			height: 3.5rem;
			line-height: 3.5rem;

			color: #fff;
			text-align: center;
			border-radius: 2rem;
		}

		.paymaxColor {
			background: #ff5988;
		}

		.miniPayColor {
			background: #936AFF;
		}

		.buy-line-tips {
			padding: 0.8rem 0;
		}

		.buy-line-tips span {
			border-bottom: 0.1rem solid #333;
		}

		/*  */

		.selected {
			background-color: #e9e1ff;
			border: 0.1rem solid #936AFF;
		}


		.popup-overlay {
			position: fixed;
			top: 0;
			left: 0;
			width: 100vw;
			height: 100vh;
			background-color: rgba(0, 0, 0, 0.5);
			display: flex;
			justify-content: center;
			align-items: center;
			z-index: 999;
		}

		.popup-content {
			width: 80vw;
			max-width: 30rem;
			background-color: white;
			border-radius: 0.75rem;
			padding: 1rem;
			text-align: center;
			box-sizing: border-box;
			box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
		}
		

		.popup-actions {
			display: flex;
			justify-content: space-around;
			margin-top: 1rem;
		}

		.popup-actions button {
			width: 6.25rem;
			height: 2rem;
			line-height: 2rem;
			border-radius: 1.5625rem;
			font-size: 1rem;
			background: rgba(207, 208, 217, 0.5);
			color: #9fa2b3;
		}

		.popup-actions button:last-child {
			background-color: #836cff;
			color: #fff;
		}
		
		.paycodeBox{
			width: 100%;
			background: #efefef;
			text-align: left;
			padding: 0.5rem;
			box-sizing: border-box;
			font-size: 0.8rem;
		}
		
		.popup-copy{
			width: 5rem;
			height: 2rem;
			line-height: 2rem;
			text-align: center;
			background: linear-gradient(292deg, #ff5988, #ff745b);
			color: #fff;
			border-radius: 5px;
			
		}
		
		.popup-tips{
			width: 100%;
			padding: 0.5rem 0;
			box-sizing: border-box;
			text-align: left;
			word-break: break-word;
			font-size: 0.8rem;
			display: flex;
			color: red;
		}
		
		.popup-title{
			font-weight: 600;
		}
		
		/*  */
		.select-box {
			width: 100%;
			height: 100%;
		
		}
		
		
		.country-label {
			width: 100%;
			height: 2rem;
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 0.3rem 0.5rem;
			box-sizing: border-box;
		
			border-radius: 2rem;
			background-color: #e9e1ff;
			border: 0.1rem solid #936AFF;
		}
		
		.country-list {
			width: 8.5rem;
			height: 10rem;
			padding: 0 0.5rem;
			box-sizing: border-box;
			position: absolute;
			z-index: 100;
			background: #fff;
			overflow-y: auto;
		}
		
		.selcect-leftBox {
			display: flex;
			align-items: center;
		}
		
		
		.countryImg {
			width: 1.5rem;
			height: 1.5rem;
			border-radius: 50%;
		}
		
		.countryImg img {
			width: 100%;
			height: 100%;
			border-radius: 50%;
		}
		
		
		
		.countryName {
			text-overflow: ellipsis;
			text-wrap: nowrap;
			overflow: hidden;
			color: #323233;
			font-size: 0.75rem;
			margin: 0 0.5rem;
		}
		
		.selcect-rightBox {
			width: 1rem;
			height: 100%;
			/* background: #fff; */
			display: flex;
			align-items: center;
			justify-content: center;
			position: relative;
		}
		
		.down-arrow {
			width: 0;
			height: 0;
			border-left: 0.3rem solid transparent;
			border-right: 0.3rem solid transparent;
			border-bottom: 0.3rem solid transparent;
			border-top: 0.3rem solid #936AFF;
			position: absolute;
			top: 40%;
		}
		
		/* .down-right{
				right: 1rem;
			}
			
			.down-left{
				left: 1rem;
			} */
		
		
		.country-item {
			width: 100%;
			text-align: left;
			padding: 0.8rem 0.5rem;
			box-sizing: border-box;
			
			font-size: 0.8rem;
			border-bottom: 0.1rem solid #999;
			display: flex;
			align-items: center;
		}
		
		.country-item:last-child {
			border: 0;
		}
		
		.iconImg{
			width: 1.5rem;
			height: 1.5rem;
			border-radius: 50%;
		}
		
		.iconImg img{
			width: 100%;
			height: 100%;
			border-radius: 50%;
		}
		
		.country-item text{
			/* margin: 0 0.2rem; */
			text-wrap: wrap;
		}
		
		.selectedPicker {
			color: #936AFF;
			border-bottom: 1px solid #936AFF;
		
		}
		
		
		
		
</style>