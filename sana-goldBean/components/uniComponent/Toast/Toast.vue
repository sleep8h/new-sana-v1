<template>
	<!-- :style="{ width: toastWidth + 'px' }" -->
  <view v-if="visible" class="custom-toast" >
    {{ message }}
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
  },
  computed: {
    toastWidth() {
      return this.width;
    },
  },
};
</script>

<style>
.custom-toast {
  position: fixed;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 10px;
  border-radius: 8px;
  text-align: center;
  z-index: 9999;
  text-align: left;
  word-break: break-word;
  min-width: 70%;
  width: auto;
}
</style>
