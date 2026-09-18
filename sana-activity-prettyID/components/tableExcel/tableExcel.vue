<template>
	<view class="container">
		<view class="table">
			<!-- 表头 -->
			<view class="table-row header">
				<view class="cell" :class="{ 'wealth-cell' : !isChange, 'left-cell' : isChange}">{{$t('column1')}}</view>
				<view class="long-cell">{{$t('column2')}}</view>
			</view>

			<!-- 表格内容 -->
			<view class="table-row" v-for="(row, index) in tableData" :key="index">
				<!-- 财富等级列 -->
				<view class="cell" :class="{ 'wealth-cell' : !isChange, 'left-cell' : isChange}">{{ row.wealthLevel }}</view>

				<!-- Available ID 列 -->
				<view class="long-cell ids-cell">
					<view v-for="(group, groupIndex) in row.ids" :key="groupIndex" class="id-group">
						<!-- 处理单行文本（如 ≥30 的 6-Dight ID） -->
						<text v-if="!Array.isArray(group)" class="dight-text">{{ group }}</text>

						<!-- 处理多行分组（如 ≥50 的分组） -->
						<view v-else class="id-line">
							<text v-for="(id, idIndex) in group" :key="idIndex" class="id-item">
								{{ id }}
							</text>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: "tableExcel",
		props:{
			isChange:{
				type:Boolean,
				default:false
			}
		},
		data() {
			return {
				language:uni.getStorageSync('language'),
				tableData: [{
						wealthLevel: "≥25",
						ids: [this.$t('digit1')]
					},
					{
						wealthLevel: "≥30",
						ids: [this.$t('digit2')]
					},
					{
						wealthLevel: "≥40",
						ids: [
							["ABCDB", "ABCBA", "ABCAB"],
							["AABBCC", "ABAAA", "AAAABC"]
						]
					},
					{
						wealthLevel: "≥50",
						ids: [
							["AABCB", "AABBB", "AABCC"],
							["ABCBBB", "AAAABB", "AAABBB"]
						]
					},
					{
						wealthLevel: "≥60",
						ids: [
							["ABBBC", "ABBCC", "AAABC"],
							["ABCCC", "AABBC", "AAAAAB"],
							["ABBBBB","",""]
						]
					},
					{
						wealthLevel: "≥70",
						ids: [
							["AAAAB", "ABAAA", "AABAA"],
							["AAABA", "AAABB", "AABBB"],
							["ABBBB", "ABBBA",""]
						]
					},
					{
						wealthLevel: "≥80",
						ids: [this.$t('digit3')]
					},
					{
						wealthLevel: "≥100",
						ids: [this.$t('digit4')]
					}
				]
			};
		}
	}
</script>

<style>
	.container {
		width: 100%;
		height: 100%;
	}

	.table {
		border: 1rpx solid #e0e0e0;
	}

	.table-row {
		display: flex;
		border-bottom: 1rpx solid #e0e0e0;
	}

	.table-row.header {
		font-weight: bold;
		font-size: 1rem;
		
	}

	.cell {
		flex: 0.35;
		padding: 5px;
		min-height: 20px;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 0.85rem;
		
	}
	
	.long-cell{
		flex: 0.65;
		padding: 10px;
		min-height: 20px;
		display: flex;
		/* align-items: center; */
		justify-content: center;
		font-size: 0.85rem;
	}

	.wealth-cell {
		border-right: 1rpx solid #e0e0e0;
	}
	
	.left-cell{
		border-left: 1rpx solid #e0e0e0;
	}
	
	.dight-text{
		text-align: center;
	}

	.ids-cell {
		flex-direction: column;
		gap: 5px;
	}

	.id-group {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		justify-content: center;
	}

	.id-line {
		display: flex;
		gap: 10px;
		width: 100%;
	}

	.id-item {
		flex: 1;
		text-align: center;
	}
</style>