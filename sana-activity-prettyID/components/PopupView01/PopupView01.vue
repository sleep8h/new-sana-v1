<template>
	<div v-if="showPopup" class="popup-overlay" @click="closePopup">
		<div class="popup-content" @click.stop>
			<slot></slot>
		</div>
	</div>
</template>

<script>
	export default {
		name: "PopupView01",
		emits: ['close'],
		props: {
			showPopup: {
				type: Boolean,
				default: false
			}
		},
		data() {
			return {

			};
		},
		methods: {
			closePopup() {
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
</style>