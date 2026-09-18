<template>
  <view class="form-item">
    <!-- 标签名称 -->
    <view class="from-label-name">{{ label }}</view>
    <!-- 显示选中的值 -->
    <view class="form-select-box" @click="openPicker">
      <view class="select-text">{{ selectedText || 'Select' }}</view>
      <view class="select-icon">
        <img src="../../static/chevron-left.png" alt="Select" />
      </view>
    </view>

    <!-- 使用 picker 实现底部弹出选择框 -->
    <picker
      ref="picker"
      mode="selector"
      :range="options"
      @change="onPickerChange"
    >
      <!-- picker 的触发区域 -->
      <view class="picker-placeholder"></view>
    </picker>
  </view>
</template>

<script>
export default {
  name: "PickerField",
  props: {
    label: { type: String, default: "Select Option" },
    options: { type: Array, required: true },
    selected: { type: String, default: "" },
  },
  data() {
    return {
      selectedText: this.selected,
    };
  },
  methods: {
    openPicker() {
      // 显示 picker
      this.$refs.picker.show();
    },
    onPickerChange(event) {
      const index = event.detail.value;
      this.selectedText = this.options[index];
      this.$emit("update:selected", this.selectedText); // 更新父组件的值
    },
  },
};
</script>

<style scoped>
.form-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-bottom: 1rem;
}
.from-label-name {
  padding: 1rem 0;
  font-weight: 600;
}
.form-select-box {
  display: flex;
  align-items: center;
  height: 3rem;
  background: #f3f3f3;
  cursor: pointer;
}
.select-text {
  flex: 1;
  padding: 0.5rem 1rem;
  background: #f3f3f3;
}
.select-icon {
  width: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.picker-placeholder {
  display: none; /* 隐藏默认的 picker 显示内容 */
}
</style>
