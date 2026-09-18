<template>
	<!--  -->
	<view class="incomeTitle">
		{{$t('reamrk')}}
	</view>
	<!--  -->
	<view class="beanContent">
		<!--  -->
		<view class="leftBeanContent">
			<view class="beanIcon"></view>
			<view class="beanNum">
				<text class="ratioNum">{{ this.dataList.totalContributionValue || '0'}} /
					{{this.dataList.todayTaskInfo?.contributionValue || '0'}}</text>
				<view class="progressList">
					<view class="progress-active" :style="{ width: this.dataList.todayTaskRatio || '0' + '%' }"></view>
				</view>
			</view>
		</view>
		<!--  -->
		<view class="rightBeanContent" v-if="this.dataList.todayRewardReceiveStatus != 0">
			<button class="getBeanBtn" :class="{'noActiveBean':this.dataList.todayRewardReceiveStatus == 1,'hasActiveBean':this.dataList.todayRewardReceiveStatus == 2}":disabled="this.dataList.todayRewardReceiveStatus == 2" @click="getContributeReward">
				<view class="dayContent" v-if="this.dataList.todayRewardReceiveStatus == 1">
					<view class="getBeanIcon"></view>{{this.dataList.todayTaskInfo?.rewardRatio}}
				</view>
				<view class="dayContent" v-if="this.dataList.todayRewardReceiveStatus == 2">
					{{$t('hasdraw')}}
				</view>
			</button>
		</view>
		<!--  -->
	</view>
	<!--  -->
	<view class="tableBox">
		<custom-table :columns="columns" :rows="getColumn(this.dataList.taskInfoList)"></custom-table>
	</view>
	<!--  -->
	<view class="IncomeBox">
		<view class="incomeItem">
			<text>{{$t('tab1Now')}}:</text>
			<text class="weightText">{{this.dataList.totalContributionValue || '0'}}</text>
		</view>
		<view class="incomeItem">
			<text>{{$t('tab1Next')}}:</text>
			<text class="weightText">{{this.dataList.estimateRewardValue || '0'}}</text>
		</view>
		<view class="incomeItem">
			<text>{{$t('tabTime')}}:</text>
			<!-- this.dataList.endTime :43095-->
			<text class="weightText">{{formattedTime || '0'}}</text>
		</view>
		<view class="incomeItem">
			<text>{{$t('tab1Reward')}}:</text>
			<text class="weightText">{{this.dataList.lastRewardValue || '0'}}</text>
		</view>
		<view class="incomeItem">
			<text>{{$t('lastDailyReward')}}:</text>
			<text class="weightText">{{this.dataList.lastTotalContributionValue || '0'}}</text>
		</view>

	</view>

	<!-- 按钮 -->
	<view class="statusBox">
		<button  :disabled="this.dataList.lastRewardReceiveStatus != 1"
			:class="{'activeBtn': this.dataList.lastRewardReceiveStatus == 1, 'hasBtn':  this.dataList.lastRewardReceiveStatus != 1 }"
			@click="getReward">
				<text>{{getRewardText(dataList.lastRewardReceiveStatus || 0)}}</text>
			</button>
	</view>
	
	
</template>

<script>
	import CustomTable from '../../uniComponet/CustomTable/CustomTable.vue';
	export default {
		name: "DailyPage",
		components: {
			CustomTable
		},
		props: {
			dataList: {
				type: Object,
				default:{}
			}
		},
		emits: ['getReward', 'getContributeReward'],
		data() {
			return {
				// 定义列名
				columns: [this.$t('tableRow1'), this.$t('tableRow2')],
				// 定义行数据
				rows: [],
				countdown: null,
				formattedTime: '0H 0M'
			};
		},
		watch: {
			// 监听 dataList.endTime 的变化，确保倒计时每次都更新
			'dataList.endTime': function(newTime) {
				if (newTime) {
					this.startCountdown(newTime);
				}
			}
		},
		mounted() {
			// 初始化倒计时
			if (this.dataList.endTime) {
				this.startCountdown(this.dataList.endTime);
			}
		},
		beforeDestroy() {
			// 清理倒计时定时器
			this.clearCountdown();
		},
		methods: {
			getReward() {
				this.$emit('getReward')
			},
			getContributeReward() {
				this.$emit('getContributeReward')
			},
			// 行数便利
			getColumn(data) {
				// 确保data是一个数组
				const rowData = Array.isArray(data) ? data : [];

				// 使用 map 方法对数组进行处理
				const output = rowData.map(item => [
					item.contributionValue || 'N/A', // 默认值处理
					item.rewardRatio || '0%' // 默认值处理
				]);

				// console.log('daily', output)

				return output;
			},
			// 倒计时
			startCountdown(seconds) {
				this.clearCountdown();
				this.formatTime(seconds);
				this.countdown = setInterval(() => {
					if (seconds > 0) {
						seconds -= 1;
						this.formatTime(seconds);
					} else {
						this.clearCountdown(); // 倒计时结束时停止计时器
					}
				}, 1000);
			},
			// 清理定时器
			clearCountdown() {
				if (this.countdown) {
					clearInterval(this.countdown);
					this.countdown = null;
				}
			},
			// 时间格式
			formatTime(seconds) {
			    const hours = Math.floor(seconds / 3600);
			    const minutes = Math.floor((seconds % 3600) / 60);
			    const remainingSeconds = seconds % 60;
			
			    // 确保秒数总是两位数显示
			    const formattedSeconds = String(remainingSeconds).padStart(2, '0');
			
			    this.formattedTime = `${hours}H ${minutes}M`;
			},
			// 按钮文本
			getRewardText(val){
				if(val == 0){
					return this.$t('nodraw')
				}else if(val == 1){
					return this.$t('draw')
				}else if(val == 2){
					return this.$t('hasdraw')
				}else{
					return this.$t('nodraw')
				}
			}

		}
	}
</script>

<style scoped>
	.incomeTitle {
		padding-bottom: 1rem;
		font-size: 0.8rem;
	}

	.beanContent {
		width: 100%;
		height: 4rem;
		background: #F8F8F8;
		display: flex;
		align-items: center;
		padding: 0.5rem;
		box-sizing: border-box;
		border-radius: 5px;
	}


	.leftBeanContent {
		width: calc(100% - 5rem);
		height: 100%;
		display: flex;
		align-items: center;
	}
	

	.beanNum {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: space-evenly;
		padding: 0 1rem;
	}

	.ratioNum {
		font-size: 0.8rem;
		font-weight: 600;
		font-family: PingFang SC, PingFang SC;
	}

	.beanIcon {
		width: 3.5rem;
		height: 2.5rem;
		background: url('../../../static/bean@2x.png')no-repeat;
		background-size: 100% 100%;
	}


	.progressList {
		width: 100%;
		height: 0.6rem;
		background: #EBEBEB;
		border-radius: 1.25rem;
		position: relative;

	}

	.progress-active {
		position: absolute;
		height: 0.6rem;
		background: linear-gradient(90deg, #FF9429 0%, #FFCF4D 100%);
		border-radius: 1.25rem;
	}

	.rightBeanContent {
		width: 5.5rem;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;

	}

	.getBeanBtn {
		width: 100%;
		height: 2rem;
		line-height: 2rem;
		background: #F8F8F8;
		border-radius: 1rem;
		color: #fff;
	}

	.rightBeanContent uni-button:after {
		border: 0;
	}


	.noActiveBean {
		background: url('../../../static/tabbutton.png')no-repeat;
		background-size: 100% 100%;
	}

	.hasActiveBean {
		background: #efefef !important;
		color: #9FA2B3 !important;

	}

	.dayContent {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.8rem;

	}

	.getBeanIcon {
		width: 1rem;
		height: 1rem;
		background: url('../../../static/diamond@2x.png')no-repeat;
		background-size: 100% 100%;
		margin-right: 2px;
	}

	/* 表格 */

	.tableBox {
		width: 100%;
		/* height: 14rem; */
		overflow-y: auto;
		overflow-x: hidden;
		margin: 1rem 0;
	}

	.IncomeBox {
		width: 100%;
		display: flex;
		flex-direction: column;
	}


	.incomeItem {
		padding: 0.5rem 0 0.5rem;
		display: flex;
		justify-content: space-between;
	}

	.incomeItem text {
		font-size: 0.8rem;
	}

	.weightText {
		font-size: 0.7rem !important;
		font-weight: 600;
	}

	.statusBox {
		width: 100%;
		height: 2.5rem;
		margin: 1rem 0;
	}

	.statusBox button {
		width: 100%;
		height: 100%;
		line-height: 2.5rem;
		font-size: 0.8rem;
		display: block;
		border-radius: 2rem;
	}

	.statusBox uni-button:after {
		border: 0;
		
	}

	.activeBtn {
		background: linear-gradient(136deg, #D468FF 0%, #8E51FF 100%);
		color:#fff
	}

	.hasBtn {
		background: #E6E7EB!important;
		color: #9FA2B3;
		font-weight: 600;
	}
</style>