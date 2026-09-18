<template>
	<div class="apply-container">
		<div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
		<div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
			<!-- 导航栏 -->
			<div class="nav-div">
				<navBar :isText="false" :rightLink="true" @onLeftClick="back">
					<template #center>{{$t('pageTitle1')}}</template>
				</navBar>
			</div>
			<!-- 申请列表 -->
			<div class="cycleDetail-container" v-show="isLoading">
				<div class="cycleScroll-container" @scroll="handleScroll">
					<!-- 表格 -->
					<div class="rewardTable">
						<custom-table :columns="columns" :rows="getColumn(list.taskInfoList)"></custom-table>
					</div>
					<!--  -->
					<div class="rewardDetail">
						<div class="rewardItem">
							<text>{{$t('tableSummary1')}}</text>
							<text class="weight">{{thousandsFormat(list.totalContributionValue) || '0'}}</text>
						</div>
						<div class="rewardItem">
							<text>{{$t('tableSummary2')}}</text>
							<text class="weight">{{list.activeAnchorNum || '0'}}</text>
						</div>
						<div class="rewardItem">
							<text>{{$t('tableSummary3')}}</text>
							<text class="weight">{{thousandsFormat(list.estimateRewardValue) || '0'}} diamonds</text>
						</div>
						<div class="rewardItem">
							<text>{{$t('tableSummary4')}}</text>
							<text class="weight">{{thousandsFormat(list.lastRewardValue) || '0'}} diamonds</text>
						</div>
					</div>
					<!--  -->
					<div class="rewardDesc">
						<text class="descTitle">{{$t('trTipTitle')}}</text>
						<text>{{$t('trTip1')}}</text>
						<text>{{$t('trTip2')}}</text>
						<text>{{$t('trTip3')}}</text>
						<text>{{$t('trTip4')}}</text>
					</div>
				</div>
			</div>

		</div>
		<div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>
	</div>
	<!--  -->
</template>

<script>
	import {
		reactive
	} from 'vue'
	import {
		getRequest,
		postUrlEncoded
	} from '../../../utils/api';
	import { thousandsFormat } from '../../../utils/common.js';
	import CustomTable from '../../../components/CustomTable/CustomTable.vue';
	export default {
		components: {
			CustomTable
		},
		data() {
			return {
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				guildId:uni.getStorageSync('list').guildId || 0,
				deviceId: uni.getStorageSync('deviceId') || 0,
				isLoading:true,
				list:{},
				// 定义列名
				columns: [this.$t('row1'), this.$t('row2'), this.$t('row3')],
				// 定义行数据
				rows: [
					[25000000, 10, 400000],
					[40000000, 10, 600000],
					[60000000, 8, 400000],
					[200000000, 8, 600000],
					[200000000, 7, 400000],
					[300000000, 7, 600000],
					[500000000, 6, 400000],
					[70000000, 6, 600000],
					[9000000000, 6, 400000]
				],

			}
		},
		mounted() {
			this.isLoading = false;
			this.getWeekReward();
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
			dirChange(){
				return this.$store.state.dirChange;
			}
		},
		methods: {
			thousandsFormat: thousandsFormat,
			// 返回首页
			back() {
				uni.navigateBack({delta:1})
			},
			// 行数便利
			getColumn(data) {
				// 确保data是一个数组
				const rowData = Array.isArray(data) ? data : [];
			
				// 使用 map 方法对数组进行处理
				const output = rowData.map(item => [
					thousandsFormat(item.contributionValue) || 'N/A', // 默认值处理
					item.anchorNum || 'N/A', // 默认值处理
					thousandsFormat(item.rewardRatio) || '0%' // 默认值处理
				]);
			
				// console.log('daily', output)
			
				return output;
			},
			// 
			getWeekReward(){
				postUrlEncoded('guildContributionTask/getTaskInfo',{
					uid:this.uid,
					ticket:this.ticket,
					guildId:this.guildId,
					taskType:'week',
					appVersion:uni.getStorageSync('appVersion')
					
				}).then(res => {
					this.list = res.data || {};
					this.isLoading = true;
				})
			}
		}

	}
</script>

<style>
	.apply-container {
		width: 100vw;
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


	/* 列表 */
	.cycleDetail-container {
		width: 100%;
		height: calc(100% - 3rem);
		overflow: hidden;
		overflow-y: auto;
	}

	.cycleScroll-container {
		width: 100%;
		height: 100%;
		
		box-sizing: border-box;
		padding: 1rem;
	}
	
	.rewardTable{
		margin-bottom: 1rem;
	}
	
	.rewardDetail{
		margin-bottom: 1rem;
	}
	
	.rewardItem{
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.rewardItem text{
		font-size: 0.85rem;
		padding-bottom: 0.5rem;
		color: #1E2531;
	}
	
	.weight{
		font-size: 0.8rem !important;
		font-weight: 600;
		background: ;
	}
	
	.rewardDesc{
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
	}
	
	.rewardDesc text{
		margin-bottom: 0.5rem;
		font-size:0.8rem;
	}
	
	.descTitle{
		font-weight: 600;
		font-size: 1rem;
	}
	</style>