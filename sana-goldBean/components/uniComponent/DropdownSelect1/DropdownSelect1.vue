<template>
  <view class="form-item">
    <view class="from-label-name">{{ label }} </view>
    <view class="form-select-box" @click="toggleDropdown">
      <!-- {{ selectText != '' ? selectText : 'Select channel' }} -->
      <view class="select-text">{{ getSelectedText(modelValue) }}</view>
      <view class="select-icon">
        <img src="../../../static/chevron-left.png" alt="Select" />
      </view>
    </view>

    <!-- 底部弹出选项 -->
    <view v-if="showDropdown" class="dropdown-shadowbox">
      <view class="dropdown-overlay" @click="closeDropdown">
        <view class="dropdown" @click.stop>
          <view class="dropdown-header">
            <text class="cancleBtn" @click="cancelSelection">{{ $t("cancelBtn") }}</text>
            <text class="confrimBtn" @click="confirmSelection">{{ $t("confirmBtn") }}</text>
          </view>

          <picker-view :indicator-style="`height: 50px;`" @change="bindChange" class="picker-view">
            <picker-view-column>
              <view class="item" v-for="(item, index) in options" :key="index">{{ item.channelName }} </view>
            </picker-view-column>
          </picker-view>
        </view>
      </view>
    </view>
    <!--  -->
  </view>
</template>

<script>
export default {
  name: "DropdownSelect1",
  props: {
    label: {
      type: String,
      default: "",
    },
    options: {
      type: Array,
      default: [],
    },
    modelValue: { type: String, default: "" },
  },
  data() {
    return {
      showDropdown: false,
      selectText: "", // 用来显示选中的文本
      selectId: "",
      channelList: uni.getStorageSync("dropList"),
    };
  },
  watch: {
    // modelValue(newVal) {
    //  console.log('newVal',newVal)
    //   // 如果父组件的值发生变化，更新选中的值
    //   this.selectId = newVal;
    //   this.selectText = this.getSelectedText(newVal);
    //   console.log(newVal)
    //   console.log(this.selectId,this.selectText)
    // }
  },
  methods: {
    toggleDropdown() {
      this.showDropdown = true;
    },
    closeDropdown() {
      this.showDropdown = false;
      // console.log('关闭')
    },

    cancelSelection() {
      this.closeDropdown();
    },
    confirmSelection() {
      if (this.selectId == "") {
        const obj = this.options[0];
        this.selectId = String(obj.channelId);
        this.selectText = obj.channelName;
      }
      this.$emit("update:modelValue", this.selectId);
      this.$emit("selectTap", this.selectText); //获取xxx Acount文本
      this.showDropdown = false; // 关闭弹出框
    },
    bindChange(e) {
      const val = e.detail.value;
      this.selectText = this.options[val].channelName;
      this.selectId = String(this.options[val].channelId);
    },
    getSelectedText(val) {
      // console.log(val)
      const selectedOption = this.channelList.find((option) => option.channelId === val);
      // console.log(selectedOption)
      return selectedOption ? selectedOption.channelName : "Select Channel";
    },
  },
};
</script>

<style scoped>
/* 添加必要的样式 */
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
  width: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dropdown-shadowbox {
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.dropdown-overlay {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
}

.dropdown {
  width: 100%;
  /*  max-width: 400px;
  max-height: 300px; */
  background: #fff;
  padding: 1rem;
  border-radius: 8px 8px 0 0;
  box-sizing: border-box;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1rem;
}

.confrimBtn {
  color: #936aff;
}

.cancleBtn {
  color: #000000 60%;
}

.picker-view {
  width: 100%;
  height: 300px;
}

.item {
  line-height: 50px;
  text-align: center;
}

@media (min-width: 768px) {
  .from-label-name {
    padding: 20px 0;
  }

  .form-select-box {
    height: 60px;
  }

  .select-text {
    padding: 15px 50px;
    font-size: 34px;
  }

  .select-icon {
    width: 100px;
  }

  .dropdown-shadowbox {
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5);
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1;
  }

  .dropdown-overlay {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    justify-content: center;
  }

  .dropdown {
    width: 100vw;
    min-width: 100%;
    max-height: 500px;
    box-sizing: border-box;
    padding: 20px 50px;
    background: #fff;
    border-radius: 20px 20px 0 0;
  }

  .dropdown-header {
    padding-bottom: 20px;
  }

  .dropdown-options {
    max-height: 250px;
  }

  .dropdown-option {
    padding: 1.1rem;
    cursor: pointer;
    text-align: center;
  }

  .dropdown-option.selected {
    background: #f0f0f0;
    font-weight: bold;
  }

  .confrimBtn {
    color: #936aff;
  }

  .cancleBtn {
    color: #000000 60%;
  }

  .picker-view {
    width: 100%;
    height: 300px;
  }

  .item {
    line-height: 50px;
    text-align: center;
  }
}
</style>
