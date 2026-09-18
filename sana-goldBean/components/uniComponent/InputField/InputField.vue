<template>
  <view class="form-item">
    <view class="from-label-name">{{ label }}</view>
    <view class="from-input-box">
      <input
        :type="type"
        :value="modelValue"
        @input="onInput"
        @focus="getFocus"
        @blur="getBlur"
        @confirm="getEnter"
        :adjust-position="false"
        :placeholder="placeholder"
      />
    </view>
  </view>
</template>

<script>
export default {
  name: "InputField",
  props: {
    type: {
      type: String,
      default: "text", // 默认为 text 类型，可以传入 number 或其他类型
    },
    label: {
      type: String,
      required: true,
    },
    placeholder: {
      type: String,
      required: "",
    },
    modelValue: {
      type: [String, Number],
      default: "",
    }, // 接收父组件的数据
  },
  methods: {
    onInput(event) {
      let value = event.detail.value;

      // 如果输入框类型是数字，确保值是数字
      if (this.type === "number") {
        value = value ? Number(value) : ""; // 为空时设为 ""，否则转换为数字
      }
      // 触发 `update:modelValue` 事件，将输入的值传递给父组件
      // console.log(event.detail.value)
      this.$emit("update:modelValue", event.detail.value);
    },
    getFocus() {
      // 输入框获取焦点时触发
      this.$emit("focus");
    },
    getBlur() {
      // 输入框失去焦点时触发
      this.$emit("blur");
    },
    getEnter() {
      // 回车时触发
      this.$emit("enter");
    },
  },
};
</script>

<style>
.form-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-bottom: 1rem;
}

.from-label-name {
  padding: 0.5rem 0;
  font-weight: 600;
}

.from-input-box {
  height: 3rem;
  background: #f3f3f3;
}

.from-input-box input {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.5rem 1rem;
}

@media (min-width: 768px) {
  .form-item {
    margin-bottom: 20px;
  }

  .from-label-name {
    padding: 20px 0;
    font-size: 22px;
  }

  .from-input-box {
    height: 60px;
  }

  .from-input-box input {
    padding: 15px 50px;
    font-size: 34px;
  }
}
</style>
