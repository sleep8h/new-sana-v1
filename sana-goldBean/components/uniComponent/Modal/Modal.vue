<template>
  <view v-if="showPopup" class="popup-overlay" @click="closePopup">
    <!-- 弹窗内容，阻止点击事件冒泡 -->
    <view class="popup-content" @click.stop>
      <slot></slot>
    </view>
  </view>
</template>

<script>
export default {
  name: "Modal",
  props: {
    showPopup: { type: Boolean, default: false }, // 控制弹窗显示隐藏
  },
  methods: {
    closePopup() {
      // 触发 update:showPopup 事件通知父组件关闭弹窗
      this.$emit("update:showPopup", false);
    },
  },
};
</script>

<style>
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

.popup-content {
  width: 80vw;
  max-width: 30rem;
  background-color: white;
  border-radius: 0.75rem;
  padding: 1rem;
  text-align: center;
  box-sizing: border-box;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.popup-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 1rem;
}

.popup-actions button {
  width: 6.25rem;
  height: 2rem;
  line-height: 2rem;
  border-radius: 1.5625rem;
  font-size: 1rem;
  background: rgba(207, 208, 217, 0.5);
  color: #9fa2b3;
}

.popup-actions button:last-child {
  background-color: #836cff;
  color: #fff;
}
</style>
