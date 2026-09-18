<template>
	<div class="apply-container">
		<div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
		<div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
			<!-- 导航栏 -->
			<div class="nav-div">
				<navBar :isText="false"  :rightLink="true" @onLeftClick="back">
					<template #center>{{$t('Manger')}}</template>
				</navBar>
			</div>
			<!-- 申请列表 -->
			<div class="searchDetail-container">
				<div class="scroll-container">
					<!-- 加入待通过 -->
					<div class="list-detail" v-if="this.applyList && this.applyList.length > 0">
						<div class="list-item" v-for="item in applyList" :key="item.applyId">
							<div class="left-list-detail">
								<div class="list-img">
									<img :src="item.avatar" alt="" />
								</div>
								<!--  -->
								<div class="list-info">
									<div class="list-lable">{{$t('inviteNickname')}}：<text>{{item.nick}}</text></div>
									<div class="list-lable">ID：<text>{{item.pawaId}}</text></div>
								</div>
							</div>
							<div class="right-list-detail">
								<div class="operate-btn agreeBtn" @click="getAgree(item)">
									{{$t('agreeBtn')}}
								</div>
								<div class="operate-btn cancelBtn" @click="getRefuse(item)">
									{{$t('refuseBtn')}}
								</div>
								<!-- item.applyTime -->
								<div class="down-time">
									<!-- //1732641786000 时间搓处理成分秒形式倒计时-->
									{{formatCountdown(item.seconds)}}
								</div>
							</div>
						</div>
					</div>
					<!--  -->
					<div class="no-list-box" v-else>
						<div class="no-data-img">
						</div>
						<div class="no-data-text">
							{{$t('noData')}}
						</div>
					</div>
				</div>
			</div>
		</div>
		<div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>
	</div>
</template>

<script>
	import {
		postUrlEncoded,
		getRequest
	} from '../../../utils/api.js'
	export default {
		data() {
			return {
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				dirChange: uni.getStorageSync('dirChange'),
				applyList: [],
				pageNum: 1,
				whetherLastPage: true,
				countdownInterval: null, // 定时器
				isCheck: false
			}
		},
		mounted() {
			this.getApplyList();
			// 启动倒计时定时器
			this.startCountdown();
		},
		beforeDestroy() {
			// 页面离开时销毁定时器
			this.clearCountdown();
		},
		computed:{
			uid() {
				return this.$store.state.uid;
			},
			ticket() {
				return this.$store.state.ticket;
			},
			language() {
				return this.$store.state.language;
			},
		},
		methods: {
			// 服务：公会成员申请审核
			getIsAgree(applyId, auditStatus) {

				postUrlEncoded('guild/member/apply/audit', {
					uid: this.uid,
					ticket: this.ticket,
					applyId: applyId, //审核id
					auditStatus: auditStatus
				}).then(res => {
					if (res.code == 200) {
						uni.showToast({
							icon: 'success',
							title: res.message,
							duration: 3000
						})

						this.isCheck = true;

						if (this.isCheck) {
							this.applyList = [];
							this.getApplyList();
						}


					} else {
						uni.showToast({
							icon: 'error',
							title: res.message,
							duration: 3000
						})

						this.isCheck = false;
					}
				})
			},
			// 服务：公会申请成员列表
			getApplyList() {
				getRequest('guild/member/apply/list', {
					uid: this.uid,
					ticket: this.ticket,
					pageNum: this.pageNum,
					pageSize: 20
				}).then(res => {
					if (res.code == 200) {

						const newItem = res.data.list;

						if (newItem) {
							this.applyList = this.applyList
								.concat(newItem)
								.sort((a, b) => b.applyTime - a.applyTime);

						} else {
							this.applyList = []
						}

						this.whetherLastPage = res.data.whetherLastPage;
						this.isBottom = true;
					} else {


						uni.showToast({
							icon: 'error',
							title: res.message
						});
					}
				})
			},
			// 触底加载
			handleScroll(event) {
				const {
					scrollTop,
					scrollHeight,
					clientHeight
				} = event.target;

				if (scrollTop + clientHeight >= scrollHeight - 10 && !this.whetherLastPage) {

					if (this.isBottom) {
						this.pageNum += 1;
						this.isBottom = false;
						this.getApplyList();
					}
				}
			},
			// 返回首页
			back() {
				// uni.redirectTo({
				// 	url: '/pages/agency/agency'
				// })
				uni.navigateBack({delta:1})
			},
			// 同意
			getAgree(item) {
				this.getIsAgree(item.applyId, 1)

			},
			// 拒绝
			getRefuse(item) {
				this.getIsAgree(item.applyId, 2)

			},
			// 启动倒计时
			startCountdown() {
				this.$nextTick(() => {
				  this.countdownInterval = setInterval(() => {
				    this.applyList.forEach(item => {
				      // 如果 `seconds` 大于 0，进行倒计时
				      if (item.seconds > 0) {
				        item.seconds--;
				      } else if (item.seconds === 0) {
				        // 如果倒计时结束，清除间隔
				        clearInterval(this.countdownInterval);
				      }
				    });
				  }, 1000); // 每秒减少
				});

			},
			// 清除定时器
			clearCountdown() {
				if (this.countdownInterval) {
					clearInterval(this.countdownInterval);
					this.countdownInterval = null;
				}
			},
			// 格式化倒计时
			formatCountdown(seconds) {
				// console.log(seconds)
				const hours = Math.floor(seconds / 3600);  // 获取小时
				const minutes = Math.floor((seconds % 3600) / 60);  // 获取分钟
				
				const formattedTime = `${this.padZero(hours)}:${this.padZero(minutes)}`; 
				
				return formattedTime;
			},
			// 补零函数，确保小时和分钟都是两位数
			padZero(number) {
			      return number < 10 ? `0${number}` : number;
			},
			// END
		}
	}
</script>

<style>
	.apply-container {
		/* width: 100%; */
		height: 100vh;
		display: flex;
		flex-direction: column;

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

	.nav-div {
		height: 3rem;
		display: flex;
		align-items: center;
		background: #fff;
		box-sizing: border-box;
		padding: 0 0.8rem;
	}

	.order-back {
		width: 1.5rem;
		height: 1.5rem;
	}

	.order-back img {
		width: 100%;
		height: 100%;
	}

	.nav-div-title {
		width: calc(100vw - 1.5rem);
		text-align: center;
		font-size: 1rem;
		font-weight: 600;
	}

	/* 列表 */
	.searchDetail-container {
		width: 100%;
		height: calc(100% - 3rem);
		/* background:#efefef; */
	}

	.scroll-container {
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		padding: 1rem;
		overflow: hidden;
		overflow-y: auto;
	}

	.list-item {
		width: 100%;
		background: #fff;
		margin-bottom: 0.8rem;
		box-sizing: border-box;
		padding: 1rem;
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		background: url('../../../static/icon/Group 1318.png') no-repeat;
		background-size: 100% 100%;
		border-radius: 10px;
	}

	.left-list-detail {
		display: flex;
		align-items: flex-start;
		font-size: 0.9rem;
	}

	.list-info {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
	}

	.list-lable {
		padding-bottom: 0.5rem;
		display: flex;
		align-items: flex-end;
	}

	.list-lable text {
		width: 5rem;
		overflow: hidden;
		text-overflow: ellipsis;
		text-wrap: nowrap;
	}

	.list-img {
		width: 5rem;
		height: 5rem;
		margin-right: 0.5rem;
	}

	.list-img img {
		width: 100%;
		height: 100%;
	}

	.right-list-detail {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.operate-btn {
		min-width: 4rem;
		width: auto;
		height: 1.5rem;
		line-height: 1.5rem;
		border-radius: 50px;
		text-align: center;
		margin-bottom: 0.5rem;
		font-size: 1rem;
		padding: 0 0.2rem;
	}

	.agreeBtn {
		background: linear-gradient(138deg, #D468FF 0%, #8E51FF 100%);
		color: #fff;
	}

	.cancelBtn {
		background: #E44D45;
		color: #fff;
	}

	.down-time {
		width: 4rem;
		height: 1rem;
		line-height: 1rem;
		text-align: center;
		font-size: 1rem;
	}

	.no-list-box {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.no-data-img {
		width: 200px;
		height: 200px;
		background: url('../../../static/icon/noData.png') no-repeat;
		background-size: 100% 100%;
	}

	.no-data-text {
		text-align: center;
	}
</style>