<template>
	<div class="areaBox">
		<div class="selector" v-if="selectType == 1" @click="this.showDropdown = true;">
			<div :class="{'select-weight':this.selectedText != '','select-normal':this.selectedText == ''}">
				{{selectedText || $t('selectText')}}</div>
			<div class="select-icon"><img src="@/static/drop@2x.png" alt="" /></div>
		</div>

		<!--  -->
		<div class="selector2" v-if="selectType == 2" @click="this.showDropdown1 = true;">
			<div :class="{'select-weight':this.selectedText1 != '','select-normal-code':this.selectedText1 == ''}">
				{{ selectedText1 ? '+' + selectedText1 : 'AreaCode'}}</div>
			<div class="code-select-icon"><img src="@/static/drop@2x.png" alt="" /></div>
		</div>


		<div v-if="showDropdown" class="dropdown-shadowbox">
			<div class="dropdown-overlay" @click="closeDropdown">
				<div class="dropdown" @click.stop>
					<!-- 头部 -->
					<div class="dropdown-header">
						<text class="cancleBtn" @click="cancelSelection">{{$t('cancelText')}}</text>
						<text class="confrimBtn" @click="confirmSelection">{{$t('confirmText')}}</text>
					</div>
					<!-- 中部 -->
					<div class="dropdown-options" @scroll="handleScroll">
						<div class="dropdown-option" v-for="(option, index) in options" :key="option.countryAreaCode"
							:class="{
				                // selected: isSelected(index),
				                active: isActive(index)
				              }" @click="selectOption(option)">
							<!-- <div style="width: 1rem;height: 1rem">
								  <img :src="option.countryNationalFlag" style="width: 100%;height: 100%;">
							  </div> -->
							{{ this.language == 'ar' ? option.countryNameAr : option.countryName }}
						</div>
					</div>

				</div>
			</div>
		</div>
		<!--  -->
		<div v-if="showDropdown1" class="dropdown-shadowbox">
			<div class="dropdown-overlay" @click="closeDropdown">
				<div class="dropdown" @click.stop>
					<!-- 头部 -->
					<div class="dropdown-header">
						<text class="cancleBtn" @click="cancelSelection1">{{$t('cancelText')}}</text>
						<text class="confrimBtn" @click="confirmSelection1">{{$t('confirmText')}}</text>
					</div>
					<!-- 中部 -->
					<div class="dropdown-options" @scroll="handleScroll">
						<div class="dropdown-option" v-for="(option, index) in options" :key="option.countryAreaCode"
							:class="{active: isActive(index)}" @click="selectOption(option)">

							<div class="select-optionBox">
								<div class="code-countryPic">
									<img :src="option.countryNationalFlag" alt="" />
								</div>
								<span class="code-Text">+ {{ option.countryAreaCode }} </span>
							</div>
						</div>
					</div>

				</div>
			</div>
		</div>

	</div>


</template>

<script>
	import {
		getRequest
	} from '../../utils/api.js'
	export default {
		name: "pickerArea",
		props: {
			dataCode: {
				type: String,
				default: ''
			},
			selectType: {
				type: Number,
				default: 1
			},
			codeNum: {
				type: String,
				default: ''
			}
		},
		data() {
			return {
				uid: uni.getStorageSync('uid'),
				//国家列表预处理缓存，数据库多
				// options: uni.getStorageSync('countryList') || [],
				options:uni.getStorageSync('countryList') || [],
				selectedText: '',
				showDropdown: false,
				selectActive: '', // 用来控制当前选中的项
				activeItem: {},
				scrollPosition: 0,
				itemHeight: 50, // 每个选项的高度
				activeIndex: 0, // 当前选中的索引
				visible: true,
				showDropdown1: false,
				selectedText1: ''
			};
		},
		watch: {
			codeNum: {
				immediate: true,
				handler(newVal) {
					if(newVal) {
						const countryItem = this.options.find((item) => item.countryAreaCode === newVal);
						if(countryItem) {
							this.selectedText1 = countryItem.countryAreaCode;
							this.activeIndex = this.options.findIndex((item) => item.countryAreaCode === newVal);
						}
					}
				}
			}
		},
		created() {
			this.getCountry()
		},
		computed:{
			uid(){
				return this.$store.state.uid
			},
			ticket(){
				return this.$store.state.ticket
			},
			language(){
				return this.$store.state.language
			},
		},
		mounted() {
			if(this.selectType == 1){
				this.checkName()
			} else if(this.selectType == 2) {
				this.checkCodeNum()
			}

			this.$i18n.locale = this.language;
		},
		methods: {
			getCountry(){
				getRequest('country/info/list',{
					uid:this.uid,
					searchKey:''
				}).then(res => {
					this.options = res.data;
				})
			},
			checkCodeNum() {
				if(this.codeNum) {
					const countryItem = this.options.find((item) => item.countryAreaCode == this.codeNum);
					if(countryItem) {
						this.selectedText1 = countryItem.countryAreaCode;
						this.activeIndex = this.options.findIndex((item) => item.countryAreaCode == this.codeNum);
					}
				}
			},
			// 
			checkName() {
				// console.log('dataCode',this.dataCode)
				// console.log(this.options)
				const coutryItem = this.options.find((item) => item.countryCode == this.dataCode);
				// console.log('子', coutryItem)

				if (!coutryItem) {
					this.selectedText = ''
				} else {
					this.selectedText = coutryItem.countryName;
					this.selectedText1 = coutryItem.countryAreaCode;//区号
				}
				
				// console.log('子',coutryItem.countryCode,this.selectedText1)
				this.$emit('getCodeName', coutryItem.countryCode,this.selectedText1)

			},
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
				// console.log(event)
				const scrollTop = event.target.scrollTop;
				// console.log(scrollTop)
				this.scrollPosition = scrollTop;
				// 计算当前中间项的索引
				this.activeIndex = Math.floor(scrollTop / this.itemHeight);
			},
			// 选择选项
			selectOption(option) {
				this.selectedText = this.language == 'ar' ? option.countryNameAr : option.countryName
				this.activeIndex = this.options.findIndex((item) => item.countryAreaCode === option.countryAreaCode);
			},
			// 关闭下拉框
			closeDropdown() {
				this.showDropdown = false;
			},
			// 取消选择
			cancelSelection() {
				this.showDropdown = false;
				// this.selectedText = "";
			},
			// 确认选择
			confirmSelection() {
				this.showDropdown = false;
				const selectedOption = this.options[this.activeIndex];
				this.selectedText = selectedOption.countryName;
				this.selectedText1 = selectedOption.countryAreaCode;
				this.$emit('getCodeName', selectedOption.countryCode, this.selectedText1);
				this.$emit('update:codeNum', selectedOption.countryAreaCode);
			},

			// 取消选择
			cancelSelection1() {
				this.showDropdown1 = false;
				// this.selectedText1 = "";
			},
			// 确认选择
			confirmSelection1() {
				this.showDropdown1 = false;
				const selectedOption = this.options[this.activeIndex];
				this.selectedText1 = selectedOption.countryAreaCode;
				this.$emit('update:codeNum', selectedOption.countryAreaCode);
				this.$emit('getCodeNum', selectedOption.countryAreaCode);
			},


		}
	}
</script>

<style>
	.areaBox {
		width: 100%;
		height: 100%;
	}

	.selector {
		width: 100%;
		height: 100%;
		line-height: 3rem;
		box-sizing: border-box;
		padding: 0 0.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;

	}

	.selector2 {
		width: 100%;
		height: 100%;
		line-height: 3rem;
		box-sizing: border-box;
		display: flex;
		justify-content: space-evenly;
		align-items: center;
	}

	.SelectBox {
		width: 100%;
		height: 3rem;
		background: #F3F3F3;
		margin-bottom: 0.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.pickerList {
		width: 100%;
	}

	.selector-content {
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		padding: 0 0.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;

	}

	.select-icon {
		width: 2rem;
		height: 2rem;
	}

	.select-icon img {
		width: 100%;
		height: 100%;
	}

	.select-normal {
		width: calc(100% - 2rem);
		height: 100%;
		font-size: 0.85rem;
		color: gray;
	}

	.select-weight {
		font-weight: 600;
		color: #333;
		font-size: 0.85rem;
	}
	
	.select-normal-code{
		width: calc(100% - 2rem);
		height: 100%;
		font-size: 0.85rem;
		color: gray;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	/*  */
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


	.select-optionBox {
		width: 5rem;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		/* background: palegoldenrod; */
	}

	.code-countryPic {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		margin: 0 0.2rem;
	}

	.code-countryPic img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.code-Text {
		font-size: 0.85rem;
	}

	.code-select-icon {
		width: 1rem;
		height: 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.code-select-icon img {
		width: 100%;
		height: 100%;
	}
</style>