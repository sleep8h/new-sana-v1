<template>
	<div v-if="show" class="dropdown-shadowbox">
		<div class="dropdown-overlay" @click="closeDropdown">
			<div class="dropdown" @click.stop>
				<!-- 头部 -->
				<div class="dropdown-header">
					<text class="cancleBtn" @click="cancelSelection">Cancel</text>
					<text class="confrimBtn" @click="confirmSelection">Confirm</text>
				</div>
				<!-- 中部 -->
				<div class="dropdown-options" @scroll="handleScroll">
					<div class="dropdown-option" v-for="(option, index) in options" :key="option.countryAreaCode" :class="{
			                // selected: isSelected(index),
			                active: isActive(index)
			              }" @click="selectOption(option)">
						  <!-- 显示对应的 -->
						{{ option.countryName }}
					</div>
				</div>
	
			</div>
		</div>
	</div>
</template>

<script>
	export default {
		name:"DropdownList",
		props:{
			options:{
				type:Array,
				default:() => ([])
			},
			show:{
				type:Boolean,
				default:false
			}
		},
		data() {
			return {
				selectActive: '', // 用来控制当前选中的项
				activeItem: {},
				scrollPosition: 0,
				itemHeight: 50, // 每个选项的高度
				activeIndex: 0, // 当前选中的索引
				visible: true,
				selectItem:{}
			};
		},
		methods:{
			// 判断是否选中
			isSelected(index) {
				return this.activeIndex === index;
			},
			// 判断是否在中间区域
			isActive(index) {
				const middleIndex = Math.floor(this.scrollPosition / this.itemHeight);
				return middleIndex === index;
			},
			// 处理滚动事件
			handleScroll(event) {
				const scrollTop = event.target.scrollTop;
				this.scrollPosition = scrollTop;
				// 计算当前中间项的索引
				this.activeIndex = Math.floor(scrollTop / this.itemHeight);
			},
			// 选择选项
			selectOption(option) {
				this.selectItem = option;
				this.activeIndex = this.options.findIndex((item) => item == option);
				console.log('selectOption',option,this.activeIndex )
			},
			// 确认选择
			confirmSelection() {
				this.selectOption(this.selectItem)
				this.$emit('confrim',this.selectItem)
			},
			cancelSelection() {

				this.$emit('close')
			},
		}
	}
</script>

<style>
.dropdown-shadowbox {
		width: 100vw;
		height: 100vh;
		background: rgba(0, 0, 0, 0.5);
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1;
	}
	
	.dropdown-overlay {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		justify-content: center;
	}
	
	.dropdown {
		width: 100%;
		background: #fff;
		padding: 1rem;
		border-radius: 8px 8px 0 0;
		box-sizing: border-box;
	}
	
	.dropdown-header {
		display: flex;
		justify-content: space-between;
		padding-bottom: 1rem;
	}
	
	.dropdown-options {
		max-height: 280px;
		overflow-y: auto;
		scroll-snap-type: y mandatory;
		padding: 150px 0;
		box-sizing: border-box;
	}
	
	.dropdown-option {
		height: 50px;
		display: flex;
		align-items: center;
		justify-content: center;
		scroll-snap-align: center;
		transition: all 0.3s ease;
		color: #ccc;
		/* 默认字体颜色 */
	}
	
	.dropdown-option.selected {
		font-weight: bold;
		color: #000;
		/* 选中字体颜色 */
	}
	
	.dropdown-option.active {
		font-weight: bold;
		color: #000;
		/* 中间区域字体颜色 */
	}
	
	.confrimBtn {
		color: #936aff;
	}
	
	.cancleBtn {
		color: rgba(0, 0, 0, 0.6);
	}
</style>