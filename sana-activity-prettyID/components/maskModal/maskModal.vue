<template>
  <view class="mask" v-if="isShowMask" @click="closeMask">
	<!-- 大弹窗  -->
    <view class="modal" v-if="isSmMask" @click.stop>
     <view class="modal-contentBox">
     	<view class="close-btn" @click="closeMask"></view>
     	<view class="modal-title">
     		<view class="modal-title-box">
     			<view class="modalTitleText">
     				<slot name="title"></slot>
     			</view>
     		</view>
     	</view>
     	 <view class="modal-content">
     	   <slot name="content"></slot> <!-- 插槽内容 -->
     	 </view>
     </view>
    </view>
	<!-- 小弹窗 -->
	<view class="modal-sm" v-else @click.stop>
	  <view class="close-btn" @click="closeMask"></view>
	 <view class="modal-title">
	 	<view class="modal-title-box">
	 		<view class="modalTitleText">
	 			<slot name="title"></slot>
	 		</view>
	 	</view>
	 </view>
	  <view class="modal-content">
	    <slot name="content"></slot> <!-- 插槽内容 -->
	  </view>
	</view>
	<!--  -->
  </view>
</template>

<script>
export default {
  name: "maskModal",
  props: {
    isShowMask: {
      type: Boolean,
      default: false,
    },
	isSmMask:{
		type:Boolean,
		default:false
	}
  },
  methods: {
    // 打开弹窗
    openModal() {
      this.$emit('update:isShowMask', true); // 打开弹窗，使用 v-model 的双向绑定
    },

    // 关闭弹窗
    closeModal() {
      this.$emit('update:isShowMask', false); // 关闭弹窗
    },

    // 清空插槽内容
    clearContent() {
      // 清空插槽内容的方法
      this.$slots.default = [];
    },

    // 关闭弹窗并触发父组件监听的 closeMask 事件
    closeMask() {
      this.closeModal(); // 调用关闭弹窗
      this.$emit('closeMask'); // 触发父组件监听的 closeMask 事件
    }
  }
};
</script>

<style scoped>
.mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.modal {
  position: fixed;
  top: 25%;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  min-height: 20rem;
  background: white;
  background: url('../../static/modalBg.png') no-repeat;
  background-size: 100% 100%;
  border-radius: 8px;
  padding: 20px 10px;
  box-sizing: border-box;
  z-index: 1000;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.modal-sm{
	position: fixed;
	top: 28%;
	left: 50%;
	transform: translateX(-50%);
	width: 80%;
	min-height: 15rem;
	background: white;
	background: url('../../static/modalBg.png') no-repeat;
	background-size: 100% 100%;
	border-radius: 8px;
	padding: 20px;
	z-index: 1000;
	box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.modal-contentBox{
	width: 100%;
	height: 100%;
	padding: 0.5rem;
	box-sizing: border-box;
}

.modal-title{
	width: 100%;
	height: 3rem;
	display: flex;
	align-items: center;
	justify-content: center;
}

.modal-title-box{
	width: 10rem;
	height: 2rem;
	position: absolute;
	top: 2rem;
	line-height: 2rem;
	text-align: center;
}

.modalTitleText{
	width: 100%;
	height: 100%;
	font-size: 1rem;
	font-weight: 600;
	background: linear-gradient(0deg, #FF9B00 0%, #FFD14E 100%);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	/* margin-top: 0.8rem; */

}

.modal-content {
  width: 100%;
  height: 100%;
  font-size: 1rem;
  text-align: center;
  color: #333;
  box-sizing: border-box;
  /* padding:  0 1rem; */
  color: #fff;
  /* background: pink; */
  /* margin-top:2rem; */
}

.close-btn {
  padding: 5px;
  background-color: #FF6347;
  color: white;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  z-index: 1;
  width: 1rem;
  height: 1rem;
  background: url('../../static/close.png') no-repeat;
  background-size: 100% 100%;
  position: absolute;
  right: 1rem;
  top: 2rem;
}

@media (min-width: 769px) {
	
	.modal {
	  width: 80%;
	  top: 2%;
	  min-height: 500px;
	  background: url('../../static/modalBg@2x.png') no-repeat;
	  background-size: 100% 100%;
	  border-radius: 8px;
	  padding: 20px;
	}
	
	.modal-sm{
		position: fixed;
		top: 15%;
		left: 50%;
		transform: translateX(-50%);
		width: 50%;
		min-height: 500px;
		background: white;
		background: url('../../static/modalBg.png') no-repeat;
		background-size: 100% 100%;
		border-radius: 8px;
		z-index: 1000;
		box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
	}
	
	.modal-title{
		width: 100%;
		height: 120px;
	}
	
	.modal-title-box{
		width: 300px;
		height: 50px;
		position: absolute;
		top: 60px;
		line-height: 50px;
	}
	
	.modalTitleText{
		font-size:34px;
	}
	
	.modal-content {
	  box-sizing: border-box;
	  padding: 50px;
	  margin-top:0;
	}
	
	.close-btn {
	  margin-top: 50px;
	  padding: 10px;
	  width: 25px;
	  height: 25px;
	  background: url('../../static/close@2x.png') no-repeat;
	  background-size: 100% 100%;
	  position: absolute;
	  right: 90px;
	  top: 70px;
	}
	
}
</style>
