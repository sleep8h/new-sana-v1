<template>
	<div class="loading-mask" v-if="isLoading">
		<div class="loading-content">
			<div class="loading-spinner"></div>
			<div class="loading-text">{{ loadingText }}</div>
		</div>
	</div>
</template>

<script>
	export default {
		name:"LoadingMask",
		props:{
			isLoading:{
				type:Boolean,
				default:false
			},
			loadingText: {
				type: String,
				default: 'Loading...'
			}
		},
		data() {
			return {
				
			};
		}
	}
</script>

<style scoped>
.loading-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(255, 255, 255, 0.9);
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 9999;
}

.loading-content {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.loading-spinner {
	width: 40px;
	height: 40px;
	border: 3px solid #f3f3f3;
	border-top: 3px solid #8E51FF;
	border-radius: 50%;
	animation: spin 1s linear infinite;
	margin-bottom: 12px;
}

.loading-text {
	font-size: 14px;
	color: #666;
	font-weight: 500;
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}
</style>