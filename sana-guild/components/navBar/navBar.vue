<template>
	<view class="nav-comp-container" :style="{ backgroundColor: bgColor }">
		<view class="left-comp-link" @click="$emit('onLeftClick')">
			<view v-if="themeType != 'black'">
				<img v-if="language != 'ar'" src="@/static/icon/leftArrow@2x.png" alt="" />
				<img v-else src="@/static/icon/rightArrow@2x.png" alt="" />
			</view>
			
			<view v-else>
				<img v-if="language != 'ar'" src="@/static/guild/common/left-icon@2x.png" alt="" />
				<img v-else src="@/static/guild/common/right-icon@2x.png" alt="" />
			</view>
		</view>
		<view class="center-comp-text">
			<!-- 中间内容插槽 - 默认展示 "myTitle" -->
			<slot name="center">myTitle</slot>
		</view>
		<view class="right-comp-link" v-show="rightLink" >
				<!-- 空白区域 -->
				<text v-if="rightType == 'none'"></text>
				<!-- 文本&图片区域 -->
				<view class="" @click="$emit('onRightClick')">
					<text v-if="rightType == 'text'">
						<slot name="right-text"> </slot>
					</text>
					<img v-if="rightType == 'img'" :src="rightSrc" alt="" />
				</view>

		</view>
	</view>
</template>

<script>
	export default {
		name: "navBar",
		props: {
			bgColor: {
				type: String,
				default: "none"
			},
			rightLink:{
				type: Boolean,
				default: false
			},
			rightType: {
				type: String,
				default: "none"
			},
			isText: {
				type: Boolean,
				default: false
			},
			rightSrc: {
				type: String,
				default: "../static/icon/rightArrow.png"
			},
			themeType:{
				type:String,
				default:"white"
			}
		},
		data() {
			return {
				platform:'',
			}
		},
		computed:{
			dirChange(){
				return this.$store.state.dirChange;
			},
			language(){
				return this.$store.state.language;
			}
		},
		mounted() {
			// 获取系统信息+ios预回退处理
			// const systemInfo = uni.getSystemInfoSync();
			// this.platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'
			// if (this.platform === 'ios') {
			// 	console.log('ios回退预处理')
			// 	window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
			// }
		}
	};
</script>

<style scoped>
	.nav-comp-container {
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		box-sizing: border-box;
	}

	.left-comp-link{
		width: 2rem;
		height: 2rem;
		cursor: pointer;
	}
	
	.right-comp-link {
		min-width: 2rem;
		height: 2rem;
		cursor: pointer;
		display: flex;
		justify-content: flex-end;
	}

	.left-comp-link img,.right-comp-link img {
		width: 2rem;
		height: 2rem;
		
	}


	.center-comp-text {
		font-size: 1rem;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;

	}

	@media (min-width:768px) {
		.nav-comp-container {
			padding: 0 100px;
		}

		.center-comp-text {
			font-size: 24px;
			font-weight: 600;

		}

	}
</style>