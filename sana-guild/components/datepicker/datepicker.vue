<template>
	<view class="date-picker">
		<!-- 开始时间选择 -->
		<picker mode="date" @change="onStartDateChange">
			<view class="picker">
				<view class="picker-text">
					{{ startDate || $t('starttime') }}
				</view>
				<view class="arrow-down"></view>
			</view>

		</picker>

		<view class="fix-view">to</view>

		<!-- 结束时间选择 -->
		<picker mode="date" @change="onEndDateChange">
			<view class="picker">
				<view class="picker-text">
					{{ endDate || $t('endtime') }}
				</view>
				<view class="arrow-down"></view>
			</view>

		</picker>
	</view>
</template>


<script>
	export default {
		name: "datepicker",
		data() {
			// const today = new Date();
			// const oneWeekAgo = new Date();
			// oneWeekAgo.setDate(today.getDate() - 7); // 设置为一周前的日期
			// console.log(oneWeekAgo)
			
			// return {
			// 	startDate: this.formatDate(oneWeekAgo), // 默认开始时间为一周前
			// 	endDate: this.formatDate(today) // 默认结束时间为今天
			// };
			
			// 指定测试日期（实际使用时去掉此行）
			  const today = new Date(); // 实际使用应改为 new Date()
			  
			  // 计算当周周一
			  const dayOfWeek = today.getDay(); // 获取星期几（0-6）
			  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // 周日特殊处理
			  const monday = new Date(today);
			  monday.setDate(today.getDate() + diffToMonday);
			  
			  // 计算当周周日（周一+6天）
			  const sunday = new Date(monday);
			  sunday.setDate(monday.getDate() + 6);
			
			  return {
			    startDate: this.formatDate(monday), // 2025-02-17
			    endDate: this.formatDate(sunday)    // 2025-02-23
			  };
		},
		methods: {
			// 选择开始时间
			onStartDateChange(event) {
				this.startDate = event.detail.value;
				console.log(this.startDate)
				this.emitDates(); // 更新后立即触发事件
			},

			// 选择结束时间
			onEndDateChange(event) {
				this.endDate = event.detail.value;
				console.log(this.endDate)
				this.emitDates(); // 更新后立即触发事件

			},

			// 触发事件，把格式化后的开始和结束日期传递给父组件
			emitDates() {
				// console.log(this.startDate,this.endDate)
				if (this.startDate && this.endDate) {
					this.$emit('date-changed', {
						startDate: this.startDate.replace(/-/g, ''),
						endDate: this.endDate.replace(/-/g, '')
					});
				}
			},

			// 格式化日期为 YYYYMMDD
			formatDate(date) {
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0');
				const day = String(date.getDate()).padStart(2, '0');
				return `${year}-${month}-${day}`;
			}
		},
	}
</script>

<style>
	.date-picker {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.picker {
		width: 8rem;
		height: 1.5rem;
		line-height: 1.5rem;
		text-align: center;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 15px 15px 15px 15px;
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.picker-text {
		font-size: 0.8rem;
		margin-right: 0.5rem;
	}

	.fix-view {
		font-size: 1rem;
		padding: 0 2rem;
		color: #fff;
	}

	.arrow-down {
		width: 0;
		height: 0;
		border-left: 0.4rem solid transparent;
		border-right: 0.4rem solid transparent;
		border-top: 0.4rem solid #fff;
		/* 设置箭头的颜色 */
	}
</style>