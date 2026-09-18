<template>
	<view class="income-container">
		<view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
		<!-- 内容视图 -->
		<view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }" v-show="isShow">
			<!-- 导航 -->
			<view class="nav-container">
				<navBar :isText="false"  :rightLink="true" @onLeftClick="back">
					<template #center>{{$t('incomeReward')}}</template>
				</navBar>
			</view>
			<view class="income-detailBox">
				<!-- 表格 -->
				<view class="tableBox">
					<custom-table :columns="columns" :rows="getColumn(this.dataList.taskInfoList)"></custom-table>
				</view>
				<view class="IncomeBox">
					<view class="incomeItem">
						<text>{{$t('inReward')}}</text>
						<text class="weightText">{{thousandsFormat(this.dataList.totalIncomeValue) || 0}} {{$t('bean')}}</text>
					</view>
					<view class="incomeItem">
						<text>{{$t('inActiveDay')}}</text>
						<text class="weightText">{{this.dataList.activeNums || 0}}</text>
					</view>
					<view class="incomeItem">
						<text>{{$t('inLastWeek')}}</text>
						<text class="weightText">{{thousandsFormat(this.dataList.lastTotalIncomeValue) || 0}} {{$t('bean')}}</text>
					</view>
				</view>
				<!-- 按钮 -->
				<view class="statusBox" >
					<view class="lastDiamondText">
						{{$t('inRewardDiamond')}} <text class="numWeight">{{thousandsFormat(this.dataList.lastRewardValue) || 0}}</text> {{$t('diamond')}}
					</view>
					<button :disabled="this.dataList.lastRewardReceiveStatus != 1"
						:class="{'activeBtn': this.dataList.lastRewardReceiveStatus == 1, 'hasBtn':  this.dataList.lastRewardReceiveStatus != 1 }"
						@click="getReward">
						<text>{{getRewardText(dataList.lastRewardReceiveStatus || 0)}}</text>
						</button>
				</view>
				<!-- 描述 -->
				<view class="tip-box">
					<view class="tip-title">
						<text>{{$t('in-tipTitle')}}</text>
					</view>
					<view class="tip-list">
						<text>{{$t('in-tips1')}}</text>
						<text>{{$t('in-tips2')}}</text>
						<text>{{$t('in-tips3')}}</text>
					</view>
				</view>
				
			</view>
		</view>
		<!-- 底部安全区 -->
		<view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>
	</view>
</template>

<script>
	import {computed} from 'vue'
	import CustomTable from '../../../components/CustomTable/CustomTable.vue';
	import { thousandsFormat } from '../../../utils/common.js';
	import {getRequest,postUrlEncoded} from '../../../utils/api.js'
	export default {
		components: {
			CustomTable
		},
		data() {
			return {
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				// 定义列名
				columns: [this.$t("in-column1"), this.$t("in-column2"), this.$t("in-column3")],
				dataList:{},
				isShow:false
			}
		},
		async mounted(){
			try{
				await this.getRewardData()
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
			dirChange(){
				return this.$store.state.dirChange;
			}
			},
		methods: {
			thousandsFormat: thousandsFormat,
			// 回退工会详情页面
			back(){
				uni.navigateBack({delta:1})
			},
			// 上周钻石奖励文本
			getDiamondNum(daimond) {
				return this.$t('in-rewardDiamond', {
					nVal: daimond
				});
			},
			// 
			getColumn(data) {
			    // 确保data是一个数组
			    const rowData = Array.isArray(data) ? data : [];	    
			    // 使用 map 方法对数组进行处理
			    const output = rowData.map((item,index) => [
						index + 1 || '0',  // 默认值处理
						thousandsFormat(item.incomeValue) || '0',
						thousandsFormat(item.rewardValue) || '0'  // 默认值处理
			    ]);
				
			    return output;
			},
			// 按钮领取奖励
			async getRewardData(){
				await postUrlEncoded('anchorIncomeTask/getTaskInfo',{
					uid:this.uid,
					ticket:this.ticket,
					taskType:'week'
				}).then(res => {
					if(res.code == 200){
						this.dataList = res.data
					}else{
						// empty
						uni.showToast({
							icon: 'error',
							title: res.message
						})
					}
				}).catch(err => {
					console.error('获取收入奖励数据异常')
				})
			},
			// 获取奖励数据
			getReward(){
				postUrlEncoded('anchorIncomeTask/receiveReward',{
					uid:this.uid,
					ticket:this.ticket,
					taskType:'week'
				}).then(res => {
					if(res.code == 200){
						this.dataList.lastRewardReceiveStatus = 2;
						this.dataList.lastRewardValue = res.data.lastRewardValue;
					}else{
						uni.showToast({
							icon: 'error',
							title: res.message
						})
					}
				}).catch(err => {
					console.error('领取奖励失败')
				})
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

<style>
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
	
	.nav-container {
		width: 100%;
		height: 3.5rem;
		box-sizing: border-box;
		padding: 0 1rem;
	}
	
	.income-detailBox {
		width: 100%;
		height: calc(100% - 3.5rem);
		padding: 0 1rem 2rem;
		box-sizing: border-box;
	}
	
	.tableBox {
		width: 100%;
		margin: 1rem 0;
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
		font-size: 0.9rem;
	}
	
	.weightText {
		font-size: 0.8rem !important;
		font-weight: 600;
	}
	
	.statusBox {
		width: 100%;
		margin: 2rem 0 1rem;
	}
	
	.statusBox button {
		width: 100%;
		height: 2.5rem;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 0.9rem;
		border-radius: 2rem;
		border: 0;
		letter-spacing: 1px;
	}
	
	.statusBox uni-button:after{
		border: 0;
	}
	
	.activeBtn{
		background: #936AFF;
		color: #fff;
	}
	
	.hasBtn{
		background: #E6E7EB!important;
		color: #9FA2B3;
		font-weight: 600;
	}
	
	.lastDiamondText{
		width: 100%;
		margin: 1rem 0;
		display: flex;
		justify-content: center;
		text-align: center;
		font-size: 0.9rem;
	}
	
	.numWeight{
		font-weight: 600;
		padding: 0 0.5rem;
	}
	
	.tip-box{
		display: flex;
		flex-direction: column;
		padding-bottom: 1rem;
	}
	
	.tip-title{
		font-size: 0.9rem;
		font-weight: 600;
		
	}
	
	.tip-list{
		display: flex;
		flex-direction: column;
	}
	
	.tip-list text{
		margin-top: 0.5rem;
		font-size: 0.85rem;
	}

</style>
