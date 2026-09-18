<template>
	<div class="container">
		<div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
		<div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }" v-show="isShow">
			<!-- 导航 -->
			<div class="nav-div">
				<navBar :isText="false" :rightLink="true" @onLeftClick="back">
					<template #center>{{$t('mbincomTitle')}}</template>
				</navBar>
			</div>

			<!-- 成员总额 + 时间筛选 -->
			<div class="info-div">
				<div class="bean-text">{{$t('totalBean')}}</div>
				<!-- totalGemIncome -->
				<div class="bean-num">{{thousandsFormat(memberGemIncome) || 0}}</div>

				<div class="date-div">
					<datepickerPlus @last-changed="getMemberList" @date-changed="getMemberList"></datepickerPlus>
				</div>

			</div>
			<!-- 间隔 -->
			<div class="hr-div"></div>
			<!-- 成员列表-触底滚动  -->
			<div class="member-div" @scroll="handleScroll">
				<!-- member-div  -->
				<div class="member-list" v-if="this.memberList && this.memberList.length != 0">
					<!-- member-list -->
					<div v-for="(item,index) in memberList" :key="index" class="member-item-in">
						<div class="left-mb">
							<div class="rd">{{ index + 1 }}</div>
							<div class="user-image">
								<img :src="item.memberAvatar"></img>
							</div>
							<div class="user-info">
								<view class="user-nick">{{item.memberNick || '***'}}</view>
								<view class="user-id">ID:{{item.memberErbanNo || '******'}}</view>
								<view class="user-remark">My duration:
									{{ formatDuration(item.micBroadcastDuration) }}
								</view>
							</div>
						</div>
						<div class="right-mb">
							{{thousandsFormat(item.diamondNum)}}
						</div>
					</div>

				</div>

				<div class="member-nodata" v-else>
					<div class="no-data-img">
					</div>
					<div class="no-data-text">
						{{$t('noData')}}
					</div>
				</div>
				<!-- member-list -->
				<div class="bottom-remark" v-show="isBottom && this.memberList.length > 10">{{$t('bottomText')}}
				</div>

			</div>
			<!-- member-div  -->


		</div>
		<div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>
	</div>
</template>

<script>
	import datepicker from '../../../components/datepicker/datepicker.vue';
	import language from '../../../components/language/language.vue';
	import { thousandsFormat } from '../../../utils/common.js';
	import {
		postUrlEncoded,
		getRequest
	} from '../../../utils/api.js'

	export default {
		data() {
			return {
				startDate: '',
				endDate: '',
				memberList: [],
				memberGemIncome: '',
				whetherLastPage: false,
				pageNum: 1,
				isBottom: false,
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				isShow:false
			}
		},
		async mounted() {
			try{
				await this.initLoad();
				this.isShow = true
			}catch{
				this.isShow = true
			}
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
			thousandsFormat: thousandsFormat,
			// 返回-公会系统界面
			back() {

				// uni.redirectTo({
				// 	url: '/pages/agency/agency'
				// })
				uni.navigateBack({delta:1})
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
						this.getMemberList({
							startDate: this.startDate,
							endDate: this.endDate
						});
					}
				}
			},
			// 日期获取
			getMemberList(dates) {

				const {
					startDate,
					endDate
				} = dates;

				// 确保 startDate 小于 endDate
				if (parseInt(startDate, 10) >= parseInt(endDate, 10)) {
					const alertText = this.$t('timeAlert');

					uni.showToast({
						icon: 'error',
						title: alertText
					});
					return; // 不执行请求
				}

				if (this.startDate != startDate || this.endDate != endDate) {
					this.memberList = [];
					this.pageNum = 1;
					this.whetherLastPage = false;
				}

				this.getData(startDate, endDate)
			},
			// 获取工会数据
			async getData(startDate, endDate) {

				this.startDate = startDate;
				this.endDate = endDate;

				await postUrlEncoded('guild/member/data', {
					uid: this.uid,
					ticket: this.ticket,
					language: 'en',
					startTimeInt: startDate,
					endTimeInt: endDate,
					pageNum: this.pageNum,
					pageSize: 10
				}).then(res => {

					if (res.code == 200) {

						// 添加对 data 的校验
						if (!res.data) {
							console.error("接口返回的 data 为空");
							return;
						}

						// 安全访问 memberSummaryData（使用可选链操作符 ?. 和空值合并 ??）
						this.memberGemIncome = res.data.memberSummaryData?.totalGemNum ?? 0;

						// 安全访问 pageResult.list（若不存在则用空数组兜底）
						const newItem = res.data.pageResult?.list ?? [];

						// 排序前确保 memberList 是数组
						this.memberList = (this.memberList || [])
							.concat(newItem)
							.sort((a, b) => (b.diamondNum || 0) - (a.diamondNum || 0));

						// 安全访问 whetherLastPage
						this.whetherLastPage = res.data.pageResult?.whetherLastPage ?? false;
						this.isBottom = true;



					} else {
						uni.showToast({
							icon: 'error',
							title: res.message
						});
					}
				})
			},
			// 计算一周时间范围
			getOneWeekRange() {
				const today = new Date();
				const dayOfWeek = today.getDay(); // 获取星期几（0-6）
				const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // 周日特殊处理
				const monday = new Date(today);
				monday.setDate(today.getDate() + diffToMonday);

				// 计算当周周日（周一+6天）
				const sunday = new Date(monday);
				sunday.setDate(monday.getDate() + 6);


				return {
					startDate: this.formatDate(monday), // 2025-02-17
					endDate: this.formatDate(sunday) // 2025-02-23
				};
			},
			// 
			formatDate(date) {
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0');
				const day = String(date.getDate()).padStart(2, '0');
				return `${year}${month}${day}`;
			},
			// 初始化执行
			async initLoad() {

				const {
					startDate,
					endDate
				} = this.getOneWeekRange();

				// 初始化 startDate 和 endDate
				this.startDate = startDate;
				this.endDate = endDate;

				await this.getData(startDate, endDate);

			},
			// 定义转换分钟为 "xHxM" 格式的函数
			formatDuration(minutes) {
				const hours = Math.floor(minutes / 60);
				const mins = minutes % 60;
				return `${hours}H${mins}M`;
			}

		}
	}
</script>

<style>
	.container {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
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

	.info-div {
		padding: 0.5rem;
		height: 10rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		box-sizing: border-box;
		background: linear-gradient(134deg, #936AFF 0%, #B69AFF 100%);

	}

	.bean-text {
		font-size: 0.8rem;
		color: #fff;
		height: 2rem;
		padding: 0.5rem 0;
	}

	.bean-num {
		font-size: 1.2rem;
		color: #fff;
		font-weight: 600;
		height: 2rem;
		line-height: 2rem;
	}

	.date-div {
		width: 100%;
		height: 4rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		padding: 0 1rem;
		box-sizing: border-box;

	}

	.hr-div {
		height: 0.3rem;
		background: #efefef;
	}

	/*  */
	.member-div {
		height: calc(100% - 13.3rem);
		overflow-y: auto;
		background: #efefef;
	}

	.member-list {
		display: flex;
		flex-direction: column;
	}

	.member-item-in {
		display: flex;
		justify-content: space-around;
		align-items: center;
		padding: 0.3rem 1rem;
		background: #fff;
		margin-bottom: 0.125rem;
		box-sizing: border-box;
	}

	.left-mb {
		width: calc(100% - 6rem);
		display: flex;
		align-items: center;
	}

	.rd {
		width: 1.2rem;
		height: 1.2rem;
		line-height: 1.2rem;
		background: #936bf9;
		color: #fff;
		text-align: center;
		border-radius: 50%;
		font-size: 0.8rem;
		font-weight: 600;
	}

	.user-image {
		width: 2.6rem;
		height: 2.6rem;
		border-radius: 50%;
		margin: 0 0.6rem;
		box-sizing: border-box;
		border: 1px solid #e1e1e1;
	}

	.user-image img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.user-info {
		width: calc(100% - 4rem);
		display: flex;
		flex-direction: column;
	}

	.user-nick {
		width: 100%;
		height: 1.5rem;
		line-height: 1.5rem;
		font-size: 0.85rem;
		font-weight: 600;
		box-sizing: border-box;
		/* background: pink; */
		/* white-space: nowrap; */
		/* 不换行 */
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 1;
		/* 限制显示1行 */
	}

	.user-id {
		font-size: 0.7rem;
		letter-spacing: 0.03rem;
		color: #9FA2B3;
		padding: 0.08rem 0;
		box-sizing: border-box;
	}


	.user-remark {
		font-size: 0.8rem;
	}

	.right-mb {
		width: 6rem;
		display: flex;
		justify-content: flex-end;
		color: #936bf9;
		font-size: 1rem;
		font-weight: 600;
	}

	.bottom-remark {
		width: 100%;
		font-size: 0.8rem;
		text-align: center;
		color: #cfcbcb;
	}

	.member-nodata {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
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

	.safeTop {
		width: 100%;
	}

	.safeBottom {
		width: 100%;
		position: fixed;
		bottom: 0;
		background: #efefef;
	}

	.safeContent {
		width: 100%;
	}
</style>