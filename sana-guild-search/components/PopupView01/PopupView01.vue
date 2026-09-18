<template>
	<div v-if="showPopup" class="popup-overlay" @click="closePopup">
				<div class="popup-content" @click.stop>
					<slot></slot>
				</div>
			</div>
</template>

<script>
	export default {
		name:"PopupView01",
		emits:['close'],
		props:{
			showPopup:{
				type:Boolean,
				default:false
			}
		},
		data() {
			return {
				
			};
		},
		methods:{
			closePopup(){
				// console.log('关闭')
				this.$emit('close')
			}
		}
	}
</script>

<style lang="scss">
/*遮罩层*/
	.popup-overlay {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		justify-content: center;
		align-items: center;
		z-index: 999;
	}

	/* 弹出框 */
	.popup-content {
		width: 80%;
		max-width: 30rem;
		/* 480px to rem */
		height: auto;
		background-color: white;
		border-radius: 0.75rem;
		/* 12px to rem */
		padding: 1.25rem;
		/* 20px to rem */
		text-align: center;
		// box-shadow: 0 0 0.6rem rgba(0, 0, 0, 0.1);
		position: relative;
	}

	.pop-tips {
		display: inline;
		position: absolute;
		right: 1rem;
		width: 2rem;
		height: 2rem;
	}

</style>