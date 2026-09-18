<template>
	<div class="record-container">
		<!-- 安全区顶部  -->
		<div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
		<!-- 安全区内容  -->
		<div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
			<!-- 导航栏 -->
			<div class="nav-container">
					<navBar :isText="false" :rightLink="true" @onLeftClick="handleLeftClick">
						<template #center>{{$t('wiRecord')}}</template>
					</navBar>
			</div>
			<div class="record-tips">{{$t('wiRecordTips')}}</div>
			<!--  -->
			<div class="record-scroll-div" @scroll="handleScroll">
				<div class="record-item" v-if="this.dataList.length > 0 && isShow == true" v-for="(items, date) in groupedDataList"
					:key="date">
					<div class="record-time">
						{{date}}
					</div>
					<div class="record-list" v-for="item in items" :key="item.createTime">

						<div class="list-top">
							<div>{{ formatDate(item.createTime, 'HH:mm') }}</div>
							<div :class="item.status == 2 ? 'error-text' : ''">{{showText(item.status)}}</div>
						</div>
						<div class="list-bottom">
							<div class="record-left">
								<div class="left-top-img"></div>
								<div class="left-top-text">
									<div v-if="item.withdrawalType == 2" class="text-item weight-text">{{$t('withdraw')}}</div>
									<div class="text-item light-text">{{$t('userId')}} : {{item.uid || 0}}</div>
									<div class="text-item light-text">{{$t('channel')}} : {{item.channel || '***'}}</div>
								</div>
							</div>
							<div class="record-right">
								<div class="text-item light-text">{{$t('orderId')}} : {{item.orderId || '***'}}</div>
								<div class="text-item weight-text">-{{item.decreaseGoldNum}}</div>
								<div class="text-item weight-text">${{item.cashNum}}</div>
							</div>
						</div>
					</div>

				</div>
				<!--  -->
				<div class="nodata-box" v-else>
					<div class="nodata-img"></div>
					<text>
						{{$t('nodataText')}}
					</text>
				</div>
			</div>

		</div>
		<!-- 安全区底部 -->
		<div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>


	</div>
</template>

<script>
	import {computed} from 'vue'
	import {
		getRequest,
		postUrlEncoded
	} from '../../../utils/api.js'
	export default {
		data() {
			return {
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				decreaseGoldNum: '',
				cashNum: '',
				status: '',
				createTime: '',
				dataList: [],
				groupedDataList: {}, // 按日期分组的数据
				isBottom: false,
				pageNum: 1,
				isShow:false
			}
		},
		computed: {
			// 
			uid() {
				return this.$store.state.uid;
			},
			ticket() {
				return this.$store.state.ticket;
			},
			language() {
				return this.$store.state.language;
			},
			appid(){
				return this.$store.state.appid;
			}
		},
		async mounted() {
			await this.loadData()
			this.isShow = true
			window.addEventListener('scroll', this.handleScroll, {
				passive: true
			});
		},

		beforeDestroy() {
			window.removeEventListener('scroll', this.handleScroll);
		},
		methods: {
			handleLeftClick() {
				uni.navigateBack({
					delta: 1
				})
			},
			// 
			async loadData() {
				await postUrlEncoded('h5/withdrawal/guildCashRecord', {
					uid: this.uid,
					ticket: this.ticket,
					guildId:uni.getStorageSync('list').guildId,
					appid:this.appid,
					pageNum: this.pageNum,
					pageSize: 20
					
				}).then(res => {
					if (res.data && res.data.length) {
						// 合并新数据到已有数据
						this.dataList = this.dataList.concat(res.data);
						// 按日期分组数据
						this.groupedDataList = this.groupDataByDate(this.dataList);
					}
					this.isBottom = true;
				}).catch(err => {
					this.isBottom = true;
				})
			},
			// 根据年月日分组数据
			groupDataByDate(data) {
				const grouped = {};

				// 按照日期分组
				data.forEach(item => {
					const date = this.formatDate(item.createTime, 'YYYY/MM/DD'); // 格式化年月日
					if (!grouped[date]) {
						grouped[date] = [];
					}
					grouped[date].push(item);
				});

				// 按日期排序并返回结果
				return Object.keys(grouped)
					.sort((a, b) => new Date(b) - new Date(a)) // 按日期升序排列
					.reduce((sorted, date) => {
						sorted[date] = grouped[date];
						return sorted;
					}, {});
			},
			// 格式化日期为指定格式
			formatDate(timestamp, format) {
				const date = new Date(timestamp);
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0');
				const day = String(date.getDate()).padStart(2, '0');
				const hours = String(date.getHours()).padStart(2, '0');
				const minutes = String(date.getMinutes()).padStart(2, '0');

				if (format === 'YYYY/MM/DD') {
					return `${year}/${month}/${day}`;
				} else if (format === 'HH:mm') {
					return `${year}/${month}/${day} ${hours}:${minutes}`;
				}
			},
			// 文本渲染
			showText(val) {
				const statusMap = {
					0: this.$t('status0'),
					1: this.$t('status1'),
					2: this.$t('status2')
				};
				return statusMap[val] || this.$t('unknow');
			},
			// 
			handleScroll(event) {
				const {
					scrollTop,
					scrollHeight,
					clientHeight
				} = event.target;

				if (scrollTop + clientHeight >= scrollHeight - 10) {
					// 防止多次触发
					if (this.isBottom) {
						this.pageNum += 1;
						this.isBottom = false;
						// 滚动到底部时加载更多数据
						this.loadData();

					}
				}
			}
		},
	}
</script>

<style>
	.record-container {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
		position: relative;
	}

	.safeTop {
		width: 100%;
		/* background: pink; */
	}

	.safeBottom {
		width: 100%;
		/* background: pink; */
		position: fixed;
		bottom: 0;
		background: #fff;
	}

	.safeContent {
		width: 100%;
		background: #F6F7F9;
	}


	.nav-container {
		width: 100%;
		height: 3rem;
		display: flex;
		align-items: center;
		background: #fff;
		box-sizing: border-box;
		padding: 0 0.8rem;
	}

	.nav-back {
		width: 3rem;
		height: 100%;
		display: flex;
		justify-content: flex-start;
		align-items: center;
		/* background: lightblue; */
	}

	.nav-back img {
		width: 1.5rem;
		height: 1.5rem;
		/* background: pink; */

	}

	.nav-title {
		width: calc(100% - 2rem);
		text-align: center;
		font-size: 1rem;
		font-weight: 600;
	}

	.record-tips {
		height: 1.5rem;
		line-height: 1.5rem;
		box-sizing: border-box;
		padding: 0 1rem;
		background: #936aff;
		color: #fff;
		font-size: 0.8rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.record-scroll-div {
		height: calc(100% - 5rem);
		box-sizing: border-box;
		padding: 0 1rem 2rem;
		overflow-y: auto;
	}

	.record-list {
		width: 100%;
		height: 8rem;
		box-sizing: border-box;
		border-radius: 0.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 1rem;
		background: #fff;
	}

	.list-top {
		width: 100%;
		height: 2.5rem;
		border-bottom: 1px dashed #efefef;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 1rem;
		box-sizing: border-box;
		font-size: 0.85rem;
	}

	.list-bottom {
		width: 100%;
		height: calc(100% - 2.5rem);
		display: flex;
		justify-content: space-around;
		align-items: center;
		padding: 0.5rem 1rem;
		box-sizing: border-box;
	}

	.record-right {
		width: 40%;
		height: 100%;
		font-size: 0.75rem;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		text-align: right;
	}

	.record-item {
		width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	
	.light-text{
		color: #8A8DA0;
		font-size: 0.75rem;
	}
	
	.error-text{
		color: #E44D45;
	}
	
	.weight-text{
		color: #1E2531;
		font-weight: 600;
		font-size: 0.9rem;
	}
	
	.record-left {
		display: flex;
		width: 60%;
		height: 100%;
		justify-content: flex-start;
		align-items: center;
	}

	.left-top-text {
		width: calc(100% - 3rem);
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.left-top-img {
		width: 2rem;
		height: 2rem;
		background: url('@/static/icon/bean2.png') no-repeat;
		background-size: 100% 100%;
		margin: 0 0.5rem;
	}

	.record-time {
		padding: 0.5rem 0;
		font-weight: 600;
	}

	.record-left-bottom {
		font-size: 1rem;
	}
	
	.text-item{
		margin-bottom: 0.5rem;
	}
	
	.text-item:last-child{
		margin-bottom: 0;
	}


	.nodata-box {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

	}

	.nodata-img {
		width: 16rem;
		height: 18rem;
		background: url('@/static/icon/noData.png')no-repeat;
		background-size: 100% 100%;
	}

	.nodata-box text {
		font-size: 1rem;
	}
</style>