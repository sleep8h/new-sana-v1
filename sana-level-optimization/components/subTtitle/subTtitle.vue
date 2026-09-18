<template>
	<view class="sub-box">
		<view :class="['left-line',cardType == 0  ? 'lf-wealth' : 'lf-charm']"></view>
		<view :class="['sub-text',cardType == 0 ? 'wealth-text' : 'charm-text']">
			{{subName}}
		</view>
		<view :class="['right-line',,cardType == 0 ? 'rt-wealth' : 'rt-charm']"></view>
	</view>
</template>

<script>
	export default {
		name:"subTtitle",
		props:{
			cardType:{
				type:Number,
				default:0
			},
			subName:{
				type:String,
				default:'SubName'
			}
		},
		data() {
			return {
				
			};
		},
		computed:{
			language(){
				return this.$store.state.language
			}
		}
	}
</script>

<style lang="scss">
.sub-box{
	width: 100%;
	height: 3rem;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	
	.sub-text{
		font-size: 1.2rem;
		width: 60%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 500;
	}
	
	.left-line{
		width: 20%;
		height: 0.5rem;
	}
	
	.right-line{
		width: 20%;
		height: 0.5rem;
	}
}

.lf-wealth{
	background: url('@/static/line-left-wealth.png');
	background-size: 100% 100%;
}

.lf-charm{
	background: url('@/static/line-lf.png');
	background-size: 100% 100%;
}

.rt-wealth{
	background: url('@/static/line-right-wealth.png');
	background-size: 100% 100%;
}

.rt-charm{
	background: url('@/static/line-rt.png');
	background-size: 100% 100%;
}

.wealth-text{
	color:#FFDFA4;
}

.charm-text{
	color:#FFA4CD;
}
</style>