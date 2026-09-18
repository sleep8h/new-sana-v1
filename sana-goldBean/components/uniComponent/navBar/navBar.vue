<template>
	<view class="nav-comp-container" :style="{ backgroundColor: bgColor }">
		<view class="left-comp-link" @click="$emit('onLeftClick')">
			<!-- 左侧图标默认展示，可通过父组件替换 -->
			<img :src="leftSrc" alt="" />
		</view>
		<view class="center-comp-text">
			<!-- 中间内容插槽 - 默认展示 "myTitle" -->
			<slot name="center">myTitle</slot>
		</view>
		<view class="right-comp-link"  @click="$emit('onRightClick')">
			<!-- 右侧文本或图标，根据 isText 切换展示 -->
			<text v-if="isText">
				<slot name="right-text"> </slot>
			</text>
			<img v-else :src="rightSrc" alt="" />
		</view>
	</view>
</template>

<script>
	export default {
		name: "navBar",
		props: {
			bgColor:{
				type:String,
				default:"none"
			},
			isText: {
				type: Boolean,
				default: false
			},
			leftSrc: {
				type: String,
				default: "../../goldBean/static/arrow.png"
			},
			rightSrc: {
				type: String,
				default: "../../goldBean/static/arrow.png"
			}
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
	padding: 0 1rem;
}

.left-comp-link {
	width: 2rem;
	height: 1.5rem;
	cursor: pointer;
}

.left-comp-link img{
	width: 1.5rem;
	height: 1.5rem;
}

.right-comp-link{
	cursor: pointer;
}

.right-comp-link img {
	width: 1.5rem;
	height: 1.5rem;
	
}

.center-comp-text {
	font-size: 1rem;
	font-weight: 600;
	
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
