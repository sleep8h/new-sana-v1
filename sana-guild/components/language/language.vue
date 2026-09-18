<template>
  <view>
    <view class="language-view">
      <picker :range="languages" range-key="label" @change="changeLanguage">
        <view class="picker">{{ selectedLanguageLabel }}</view>
      </picker>
    </view>
  </view>
</template>

<script>
export default {
  name: "language",
  data() {
    return {
      languages: [
        {
          label: "English",
          value: "en",
        },
        {
          label: "Arabic",
          value: "ar",
        },
        {
          label: "Chinese",
          value: "ch",
        },
        {
          label: "Turkish",
          value: "tr",
        },
      ],
      selectedLanguage: uni.getStorageSync("lang") || "en",
      selectedLanguageLabel: uni.getStorageSync("langBabel") || "English", // 默认显示的语言名称
    };
  },
  methods: {
    changeLanguage(e) {
      const selected = this.languages[e.detail.value];
      console.log(`切换语言到: ${selected.value}`); // 检查语言代码值
      this.$i18n.locale = selected.value;
      uni.setStorageSync("lang", selected.value);
      this.selectedLanguage = selected.value;
      this.selectedLanguageLabel = selected.label;
      uni.setStorageSync("langBabel", selected.label);
    },
  },
};
</script>

<style>
.picker {
  font-size: 0.8rem;
  text-align: center;
}

.language-view {
  width: 4.2rem;
  height: 1.4rem;
  line-height: 1.4rem;
  border: 0.08rem solid #333;
}
</style>
