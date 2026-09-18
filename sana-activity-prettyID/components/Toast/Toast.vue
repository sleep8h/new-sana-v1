<template>
  <view v-if="visible" class="custom-toast" >
	  <view class="success-icon" v-if="icon == 1">
		   <icon type="success" color="#fff" size="26"/>
	  </view>
	  <view class="error-icon" v-if="icon == 2">
		   <icon type="info" color="#fff" size="26"/>
	  </view>
	<text>{{ message }}</text>
  </view>
</template>

<script>
export default {
	name:"Toast",
  props: {
    message: {
      type: String,
      default: '',
    },
    visible: {
      type: Boolean,
      default: false,
    },
    width: {
      type: Number,
      default: 200, // 默认宽度
    },
	icon:{
		type:Number,
		default:1
	}
  },
  computed: {
    toastWidth() {
      return this.width;
    },
  },
};
</script>

<style>
@media(max-width:768px){
	.custom-toast {
	  position: fixed;
	  top: 50%;
	  left: 50%;
	  transform: translate(-50%, -50%);
	  background-color: rgba(0, 0, 0, 0.7);
	  color: #fff;
	  padding: 10px;
	  border-radius: 8px;
	  text-align: center;
	  z-index: 9999;
	  display: flex;
	  flex-direction: column;
	  align-items: center;
	  min-width: 70%;
	  width: auto;
	}
	
	.custom-toast text{
		text-align: center;
		word-break: break-word;
		width: 100%;
	}
	
	.success-icon{
		width: 2rem;
		height: 2.2rem;
		margin-bottom: 0.5rem;
	}
	
	.error-icon{
		width: 2rem;
		height: 2.2rem;
		margin-bottom: 0.5rem;
	}
}

@media (min-width: 769px) {
	.custom-toast {
	  position: fixed;
	  top: 50%;
	  left: 50%;
	  transform: translate(-50%, -50%);
	  background-color: rgba(0, 0, 0, 0.7);
	  color: #fff;
	  padding: 10px;
	  border-radius: 8px;
	  text-align: center;
	  z-index: 9999;
	  display: flex;
	  flex-direction: column;
	  align-items: center;
	  text-align: left;
	  word-break: break-word;
	  width: 400px;
	}
	
	.custom-toast text{
		margin-left: 0.5rem;
	}
	
	.success-icon{
		width: 2rem;
		height: 2.2rem;
		margin-bottom: 0.5rem;
	}
	
	.error-icon{
		width: 2rem;
		height: 2.2rem;
		margin-bottom: 0.5rem;
	}
}
</style>
