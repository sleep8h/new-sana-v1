<template>
	<!--  -->
	<view class="incomeTitle">
		{{$t('reamrk')}}
	</view>
	<!--  -->
	<!--  -->
	<view class="tableBox">
		<custom-table :columns="columns" :rows="getColumn(this.dataList.taskInfoList)"></custom-table>
	</view>
	<!--  -->
	<view class="IncomeBox">
			<view class="incomeItem">
				<text>{{$t('tab2Now')}}:</text>
				<text class="weightText">{{this.dataList.totalContributionValue || '0'}}</text>
			</view>
			<view class="incomeItem">
				<text>{{$t('tab2Next')}}:</text>
				<text class="weightText">{{this.dataList.estimateRewardValue || '0'}}</text>
			</view>
			<view class="incomeItem">
				<text>{{$t('tabTime')}}:</text>
				<text class="weightText">{{formattedTime || '0H 0M'}}</text>
			</view>
			<view class="incomeItem">
				<text>{{$t('tab2Reward')}}:</text>
				<text class="weightText">{{this.dataList.lastRewardValue || '0'}}</text>
			</view>
			
	</view>
	<!-- 按钮 -->
	<view class="statusBox" v-if="this.dataList.lastRewardReceiveStatus != 0">
		<button :disabled="this.dataList.lastRewardReceiveStatus == 2"
			:class="{'activeBtn': this.dataList.lastRewardReceiveStatus == 1, 'hasBtn':  this.dataList.lastRewardReceiveStatus == 2 }"
			@click="getWeekBtn">
				<text v-if="this.dataList.lastRewardReceiveStatus == 1">{{$t('draw')}}</text>
				<text v-if="this.dataList.lastRewardReceiveStatus == 2">{{$t('hasdraw')}}</text>
		</button>
	</view>


</template>

<script>
	import CustomTable from '../../uniComponet/CustomTable/CustomTable.vue'
	export default {
		name: "WeekPage",
		components: {
			CustomTable
		},
		props:{
			dataList:{
				type:Object,
				default:{}
			}
		},
		emits:['getReward'],
		data() {
			return {
				// 定义列名
				columns: [
					this.$t("tableRow1"), this.$t("table1Row2"), this.$t("table1Row3")
				],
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
		methods:{
			getWeekBtn(){
				this.$emit('getReward')
			},
			getColumn(data) {
			    // 确保data是一个数组
			    const rowData = Array.isArray(data) ? data : [];
			    
			    // 使用 map 方法对数组进行处理
			    const output = rowData.map(item => [
			        item.contributionValue || 'N/A',  // 默认值处理
					item.anchorNum || '0',
			        item.rewardRatio || '0%'          // 默认值处理
			    ]);
				
				// console.log('week',output)
			    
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
			}
		}
	}
</script>

<style scoped>
	.incomeTitle {
		padding-bottom: 0;
		font-size: 0.8rem;
	}

	.tableBox {
		width: 100%;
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
	
	.weightText{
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
		color: #fff;
		border: 0;
	}
	
	.statusBox uni-button:after{
		border: 0;
	}
	
	.activeBtn{
		background: linear-gradient(136deg, #D468FF 0%, #8E51FF 100%);
	}
	
	.hasBtn{
			background: #E9E9EA!important;
		font-weight: 600;
	}
</style>