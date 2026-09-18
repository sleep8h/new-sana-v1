<template>
	<view class="date-totalBox">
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
			
			<view class="last-picker" @click="onLastWeekChange">
				<!-- last week -->
				<view class="last-time-icon">
					
				</view>
			</view>
		</view>
		
	</view>
</template>

<script>
	export default {
		name: "datepickerPlus",
		data() {
			// 指定测试日期（实际使用时去掉此行）
			const today = new Date(); // 实际使用应改为 new Date()
			// 计算当周周一
			const {
				currentWeek,
				lastWeek
			} = this.calculateWeekRanges(today);

			return {
				startDate: currentWeek.start, // 当前周开始 2025-02-17
				endDate: currentWeek.end, // 当前周结束 2025-02-23
				lastWeekStart: lastWeek.start, // 上周开始 2025-02-10
				lastWeekEnd: lastWeek.end, // 上周结束 2025-02-16
				showDropdown: false
			};
		},
		methods: {
			// 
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

			//
			onLastWeekChange() {
				this.startDate = this.lastWeekStart;
				this.endDate = this.lastWeekEnd;
				this.$emit('last-changed', {
					startDate: this.lastWeekStart.replace(/-/g, ''),
					endDate: this.lastWeekEnd.replace(/-/g, '')
				});
			},

			// 触发事件，把格式化后的开始和结束日期传递给父组件
			emitDates() {
				console.log(this.startDate,this.endDate)
				if (this.startDate && this.endDate) {
					this.$emit('date-changed', {
						startDate: this.startDate.replace(/-/g, ''),
						endDate: this.endDate.replace(/-/g, '')
					});
				}
			},

			// 新增周范围计算方法
			calculateWeekRanges(baseDate) {
				// 计算当周
				const monday = this.getMonday(baseDate);

				const sunday = new Date(monday);
				sunday.setDate(monday.getDate() + 6); //时间戳


				// 计算上周
				const lastWeekMonday = new Date(monday);
				lastWeekMonday.setDate(monday.getDate() - 7);
				const lastWeekSunday = new Date(lastWeekMonday);
				lastWeekSunday.setDate(lastWeekMonday.getDate() + 6);


				return {
					currentWeek: {
						start: this.formatDate(monday),
						end: this.formatDate(sunday)
					},
					lastWeek: {
						start: this.formatDate(lastWeekMonday),
						end: this.formatDate(lastWeekSunday)
					}
				}
			},

			// 获取指定日期的周一
			getMonday(date) {
				const dayOfWeek = date.getDay();
				const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
				const monday = new Date(date);
				monday.setDate(date.getDate() + diffToMonday);
				return monday;
			},

			// 保持原有格式化方法
			formatDate(date) {
				const y = date.getFullYear();
				const m = (date.getMonth() + 1).toString().padStart(2, '0');
				const d = date.getDate().toString().padStart(2, '0');
				return `${y}-${m}-${d}`;
			},
			// 
			
		}
	}
</script>

<style>
	
	.date-totalBox{
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: space-between;
	}

	.date-picker {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.picker {
		/* width: 7.5rem; */
		padding: 0 0.5rem;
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
		padding: 0 0.5rem;
		/* margin-right: 0.5rem; */
	}

	.fix-view {
		font-size: 1rem;
		padding: 0 0.5rem;
		color: #fff;
	}

	.arrow-down {
		/* width: 0;
		height: 0;
		border-left: 0.4rem solid transparent;
		border-right: 0.4rem solid transparent;
		border-top: 0.4rem solid #fff; */
		/* 设置箭头的颜色 */
		width: 1rem;
		height: 1rem;
		background: url('../../static/icon/Vector.png') no-repeat;
		background-size: 100% 100%;
	}
	
	.last-picker{
		width:1.5rem;
		height: 1.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.last-time-icon{
		width:1.2rem;
		height: 1.2rem;
		background: url('../../static/icon/lastTime.png') no-repeat;
		background-size: 100% 100%;
	}
</style>