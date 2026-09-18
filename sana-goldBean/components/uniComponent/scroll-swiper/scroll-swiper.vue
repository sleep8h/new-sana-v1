<template>
  <view class="container">
    <!-- Scroll-View -->
    <scroll-view
      class="scroll-container"
      scroll-x
      :scroll-into-view="currentView"
      @scroll="onScroll"
      @scrolltolower="onScrollEnd"
      scroll-with-animation
    >
      <view
        class="scroll-item"
        v-for="(item, index) in pages"
        :key="index"
        :id="'page' + index"
      >
        {{ item }}
      </view>
    </scroll-view>

    <!-- Tab Indicator -->
    <view class="tab-indicator">
      <button
        v-for="(item, index) in pages"
        :key="index"
        :class="{ active: currentIndex === index }"
        @click="switchTab(index)"
      >
        {{ index + 1 }}
      </button>
    </view>
  </view>
</template>


<script>
	export default {
		name:"scroll-swiper",
		data() {
			return {
				pages: ['Page 1', 'Page 2', 'Page 3'], // 页面内容
				      currentIndex: 0, // 当前页面索引
				      currentView: 'page0', // 当前定位的页面
			};
		},
		methods:{
			// 切换到指定页面
			    switchTab(index) {
			      this.currentIndex = index;
			      this.currentView = `page${index}`;
			    },
			
			    // 滚动事件（可优化为防抖）
			    onScroll(event) {
			      // 获取滚动距离，判断滑动到哪个页面
			      const scrollLeft = event.detail.scrollLeft;
			      const pageWidth = uni.getSystemInfoSync().windowWidth;
			
			      this.currentIndex = Math.round(scrollLeft / pageWidth);
			    },
			
			    // 滚动结束后固定到最近页面
			    onScrollEnd() {
			      this.currentView = `page${this.currentIndex}`;
			    },
		}
	}
</script>

<style>
/* 页面样式 */
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
}

/* Scroll-View 容器 */
.scroll-container {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 80%;
  white-space: nowrap;
  overflow: hidden;
}

/* 每个页面 */
.scroll-item {
  width: 100vw;
  height: 100%;
  text-align: center;
  line-height: 100vh;
  font-size: 24px;
  background-color: #f2f2f2;
  border: 1px solid #ddd;
}

/* Tab 指示器 */
.tab-indicator {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}

.tab-indicator button {
  margin: 0 5px;
  padding: 5px 10px;
  border: none;
  background-color: #f2f2f2;
  border-radius: 5px;
}

.tab-indicator button.active {
  background-color: #007aff;
  color: #fff;
}

</style>