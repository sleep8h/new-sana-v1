<template>
  <view class="form-item">
    <view class="from-label-name">{{ label }}</view>
    <view class="form-select-box" @click="toggleDropdown">
      <view class="select-text">{{ selectedText || '' }}</view>
      <view class="select-icon">
        <img src="../../../static/chevron-left.png" alt="Select" />
      </view>
    </view>

    <!-- 底部弹出选项 -->
   <view v-if="showDropdown" class="dropdown-shadowbox">
   	<view  class="dropdown-overlay" @click="closeDropdown">
   	  <view class="dropdown" @click.stop>
   	    <view class="dropdown-header">
   	      <text class="cancleBtn" @click="cancelSelection">Cancel</text>
   	      <text class="confrimBtn" @click="confirmSelection">Confirm</text>
   	    </view>
   	    <view class="dropdown-options">
   	      <view
   	        class="dropdown-option"
   	        v-for="option in options"
   	        :key="option.id"
   	        :class="{ selected: selectActive === option.id }"
   	        @click="selectOption(option)"
   	      >
   	        {{ option.country }}
   	      </view>
   	    </view>
   	  </view>
   	</view>
   </view>
	<!--  -->
  </view>
</template>

<script>
export default {
  name: "CountrySelect",
  props: {
    label: { type: String, default: "Select Option" },
    options: { type: Array, required: true },
    modelValue: { type: String, default: "" },
  },
  data() {
    return {
      showDropdown: false,
      tempSelected: this.modelValue,
	  selectText:'',// 用来显示选中的文本
	  selectActive:'',// 用来控制当前选中的项
	  activeItem:{}
    };
  },
   watch: {
      modelValue(newVal) {
        // 如果父组件的值发生变化，更新选中的值
        this.tempSelected = newVal;
        this.selectText = this.getSelectedText(newVal);
      }
    },
  methods: {
    toggleDropdown() {
      this.showDropdown = !this.showDropdown;
    },
    closeDropdown() {
      this.showDropdown = false;
    },
    selectOption(option) {
	// console.log(option)
	this.activeItem = option
	  this.selectActive = option.id;
      this.tempSelected = String(option.code);
	  this.selectText = option.country;
    },
    cancelSelection() {
      this.tempSelected = this.modelValue;
      this.closeDropdown();
    },
    confirmSelection() {
      this.$emit("update:modelValue", this.tempSelected);
	  this.$emit('selectTap',this.activeItem);
      this.showDropdown = false; // 关闭弹出框
    },
	 getSelectedText(selectedValue) {
	    const selectedOption = this.options.find(option => String(option.code) === selectedValue);
	    return selectedOption ? selectedOption.country : '';
	}
  },
  computed: {
     selectedText() {
          return this.selectText || this.getSelectedText(this.tempSelected) || ''; // 显示选中的文本
    }
  }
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
.dropdown-shadowbox{
	width: 100vw;
	height: 100vh;
	background: rgba(0, 0, 0, 0.5);
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index:1;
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
.dropdown-options {
  max-height: 280px;
  overflow-y: auto;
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

.confrimBtn{
	color: #936AFF;
}

.cancleBtn{
	color: #000000 60%;
}

@media (min-width:768px){
	.from-label-name {
	  padding: 20px 0;
	}
	.form-select-box {
	  height:60px;

	}
	.select-text {
	  padding: 15px 50px;
	  font-size: 34px;
	}
	.select-icon {
	  width:100px;
	}
	
	.dropdown-shadowbox{
		width: 100vw;
		height: 100vh;
		background: rgba(0, 0, 0, 0.5);
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index:1;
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
	
	.confrimBtn{
		color: #936AFF;
	}
	
	.cancleBtn{
		color: #000000 60%;
	}
}
</style>
