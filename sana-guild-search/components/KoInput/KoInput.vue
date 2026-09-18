<template>
	<div>
		<!-- 文本输入框 -->
		<div class="InputBox" v-if="mType == 1">
			<input type="text" :placeholder="'text类型'" v-model="inputValue" />
		</div>
		
		<div class="InputBox" v-if="mType == 2">
			<input type="number" :placeholder="'number类型'" v-model="inputValue" />
		</div>
		
		<!-- 手机号：不含区号+手机号 -->
		<div class="InputBox" v-if="mType == 3">
			<input type="number" :placeholder="$t('phone') + ' : ' + 'xx-xxxxxx'" v-model="inputValue" />
		</div>
		
		<!-- 手机号：区号+手机号 -->
		<div class="MutiInputBox" v-if="mType == 4">
			<div class="codeBox" @click="openCodeModal">
				<div :class="{'select-weight':this.codeText != '','select-normal':this.codeText == ''}">{{ '+' + codeText || 'code'}}</div>
				<div class="code-select-icon"><img src="@/static/drop@2x.png" alt="" /></div>
			</div>
			<div class="phoneBox">
				<input type="number" :placeholder="$t('phone') + ' : ' + 'xxxxxx'" v-model="inputValue" />
			</div>
		</div>
		
		<!-- 国家选择器-下拉框 -->
		<div class="selector" v-if="mType == 5" @click="this.showDropdown1 = true;" >
			<div  :class="{'select-weight1':this.selectedText != '','select-normal1':this.selectedText == ''}">{{selectedText || $t('selectText')}}</div>
			<div class="select-icon"><img src="@/static/drop@2x.png" alt="" /></div>
		</div>
		
		
		<!-- 区号弹窗 -->
		<div v-if="showDropdown" class="dropdown-shadowbox">
			<div class="dropdown-overlay" @click="closeDropdown">
				<div class="dropdown" @click.stop>
					<!-- 头部 -->
					<div class="dropdown-header">
						<text class="cancleBtn" @click="cancelSelection">Cancel</text>
						<text class="confrimBtn" @click="confirmSelection">Confirm</text>
					</div>
					<!-- 中部 -->
					<div class="dropdown-options" @scroll="handleScroll">
						<div class="dropdown-option" 
						v-for="(option, index) in options" :key="option.countryAreaCode" 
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
		<!--  -->
		<!-- <DropdownList :show="this.isShow" :options="options" @confrim="confrimAreaModal" @close="closeAreaModal"></DropdownList> -->
		<div v-if="showDropdown1" class="dropdown-shadowbox">
			<div class="dropdown-overlay" @click="closeDropdown">
				<div class="dropdown" @click.stop>
					<div class="dropdown-header">
						<text class="cancleBtn" @click="cancelSelection1">Cancel</text>
						<text class="confrimBtn" @click="confirmSelection1">Confirm</text>
					</div>
					<div class="dropdown-options" @scroll="handleScroll">
						<div class="dropdown-option" v-for="(option, index) in options" :key="option.countryAreaCode" :class="{
				                // selected: isSelected(index),
				                active: isActive(index)
				              }" @click="selectOption(option)">
							{{ option.countryName }}
						</div>
					</div>
		
				</div>
			</div>
		</div>
		
		
	</div>
</template>

<script>
	import DropdownList from '../DropdownList/DropdownList.vue'
	export default {
		name:"KoInput",
		props:{
			mType:{
				type:Number,
				default:0
			},
			modelValue:{
				type:[String, Number],
				default:''
			},
			dataCode:{
				type:String,
				default:''
			},
			mobile:{
				type:String,
				default:''
			},
			showEdit:{
				type:Boolean,
				default:false
			}
		},
		data() {
			return {
				selectedText:'',
				codeText:'',
				options:uni.getStorageSync('countryList') || [],
				showDropdown: false,
				selectActive: '', // 用来控制当前选中的项
				activeItem: {},
				scrollPosition: 0,
				itemHeight: 50, // 每个选项的高度
				activeIndex: 0, // 当前选中的索引
				visible: true,
				showDropdown1:false,
				isShow:false
			};
		},
		watch: {
			dataCode: {
				immediate: true,
				handler(newVal) {
					if(newVal) {
						const countryItem = this.options.find((item) => item.countryCode === newVal);
						if(countryItem) {
							this.codeText = countryItem.countryAreaCode;
							this.selectedText = countryItem.countryName;
							this.activeIndex = this.options.findIndex((item) => item.countryCode === newVal);
						}
					}
				}
			},
			mobile: {
				immediate: true,
				handler(newVal) {
					if(newVal) {
						this.inputValue = newVal;
					}
				}
			}
		},
		mounted(){
			// this.checkName()
		},
		computed: {
				// 双向绑定 computed
				inputValue: {
					get() {
						return this.modelValue;
					},
					set(value) {
						this.$emit("update:modelValue", value);
					}
				}
			},
		methods:{
			// 
			closeAreaModal(){
				this.isShow = false;
			},
			confrimAreaModal(){
				this.isShow = false;
			},
			
			
			// 
			openCodeModal(){
				this.showDropdown = true;
			},
			checkName(){
				console.log(this.dataCode)
				const coutryItem = this.options.find((item) =>  item.countryCode === this.dataCode );
				
				if(!coutryItem){
					this.codeText = ''
					this.selectedText = ''
				}else{
					// 
					this.selectedText = coutryItem.countryName;
					console.log('子',this.showEdit)
					if(this.showEdit){
						this.codeText = coutryItem.countryAreaCode;
						this.dataCode = coutryItem.countryAreaCode;
					}
					
				}
				console.log(this.codeText,this.selectedText)
				
				this.$emit('getCodeName',coutryItem.countryCode)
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
				const scrollTop = event.target.scrollTop;
				this.scrollPosition = scrollTop;
				this.activeIndex = Math.floor(scrollTop / this.itemHeight);// 计算当前中间项的索引
			},
			// 选择选项
			selectOption(option) {
				this.codeText = option.countryName;
				this.activeIndex = this.options.findIndex((item) => item.countryAreaCode === option.countryAreaCode);
			},
			// 关闭下拉框
			closeDropdown() {
				this.showDropdown = false;
			},
			// 取消选择
			cancelSelection() {
				this.showDropdown = false;
				this.codeText = "";
			},
			// 确认选择
			confirmSelection() {
				this.showDropdown = false;
				const selectedOption = this.options[this.activeIndex];
				this.codeText = selectedOption.countryAreaCode;
				this.$emit('getCodeNum', this.codeText);
				this.$emit('update:dataCode', selectedOption.countryAreaCode);
			},
			
			
			// 国家
			cancelSelection1() {
				this.showDropdown1 = false;
				this.selectedText = "";
			},
			// 确认选择
			confirmSelection1() {
				this.showDropdown1 = false;
				const selectedOption = this.options[this.activeIndex];
				this.selectedText = selectedOption.countryName;
				this.$emit('getCodeName', selectedOption.countryCode,selectedOption.countryAreaCode);
				// this.$emit('update:dataCode', selectedOption.countryAreaCode);
			},
		},
	}
</script>

<style>
.InputBox {
		width: 100%;
		height: 3rem;
		background: #F3F3F3;
		margin-bottom: 0.5rem;
	}
	
	.MutiInputBox{
		width: 100%;
		height: 3rem;
		/* background: #F3F3F3; */
		margin-bottom: 0.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.codeBox{
		width: 5rem;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: space-evenly;
		background: #F3F3F3;
	}
	
	.phoneBox{
		width: calc(100% - 5.5rem);
		height: 100%;
		background: #F3F3F3;
	}
	
	.phoneBox input {
		width: 100%;
		height: 100%;
		line-height: 3rem;
		font-size: 0.85rem;
		padding: 0.5rem;
		box-sizing: border-box;
	}
	
	

	.InputBox input {
		width: 100%;
		height: 100%;
		line-height: 3rem;
		font-size: 0.85rem;
		padding: 0.5rem;
		box-sizing: border-box;
	}
	
	.code-select-icon {
		width: 1rem;
		height: 1rem;
	}
	
	.code-select-icon img {
		width: 100%;
		height: 100%;
	}
	
	.select-normal {
		font-size: 0.85rem;
		color: gray;
	}
	
	.select-weight{
		font-weight: 600;
		color: #333;
	}
	
	/*  */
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
	
		.select-normal1 {
			width: calc(100% - 2rem);
			height: 100%;
			font-size: 0.85rem;
			color: gray;
		}
		
		.select-weight1{
			font-weight: 600;
			color: #333;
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
	
	.select-optionBox{
		width: 5rem;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		/* background: palegoldenrod; */
	}
	
	.code-countryPic{
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		margin: 0 0.2rem;
	}
	
	.code-countryPic img{
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}
	
	.code-Text{
		font-size: 0.85rem;
	}
	
	.confrimBtn {
		color: #936aff;
	}
	
	.cancleBtn {
		color: rgba(0, 0, 0, 0.6);
	}
</style>