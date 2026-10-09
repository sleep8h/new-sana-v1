<template>
  <view class="topclub-container">
    <view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
    <view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
      <view class="loading-box" v-if="!show"> {{ $t("load") }} ... </view>
      <view class="main-contianer" :class="'main-' + tabPage">
        <!-- 导航 -->
        <view class="nav-div">
          <view class="nav-back" @click="getBack">
            <img v-if="this.language != 'ar'" src="../../static/left.png" alt="" />
            <img v-else src="../../static/right.png" alt="" />
          </view>
          <view class="nav-title">
            {{ $t("title") }}
          </view>
        </view>
        <!--  -->
        <view class="scroll-contentDiv">
          <view class="tab">
            <view class="tabTagContent">
              <text :class="tabPage == 'room' ? 'tabActive' : 'tabNormal'" @click="switchTab('room', 0)">{{
                $t("tab1")
              }}</text>
              <text :class="tabPage == 'wealth' ? 'tabActive' : 'tabNormal'" @click="switchTab('wealth', 1)">{{
                $t("tab2")
              }}</text>
              <text :class="tabPage == 'charm' ? 'tabActive' : 'tabNormal'" @click="switchTab('charm', 2)">{{
                $t("tab3")
              }}</text>
              <text :class="tabPage == 'agency' ? 'tabActive' : 'tabNormal'" @click="switchTab('agency', 3)">{{
                $t("tab4")
              }}</text>
            </view>
            <view class="tabContent">
              <view class="tab-item" :class="{ active: tabIndex == 0 }" @click="getTabButton(0)">{{
                $t("time1")
              }}</view>
              <view class="tab-item" :class="{ active: tabIndex == 1 }" @click="getTabButton(1)">{{
                $t("time2")
              }}</view>
            </view>
          </view>

          <swiper
            class="tabPage"
            :autoplay="false"
            :loop="false"
            :indicator-dots="false"
            :current="tabIndex"
            @change="onTabChange"
          >
            <!-- 兑换 -->
            <swiper-item class="tabPage-item">
              <view class="topbox-content">
                <view
                  class="topbox-item"
                  :class="'topbox-item-' + tabPage"
                  v-for="(items, index) in Object.entries(weekReward)"
                  :key="items[0]"
                >
                  <view class="topbox-tag" :class="'topbox-tag-' + tabPage">
                    {{ topList[index] }}
                  </view>
                  <view class="topbox-list" v-for="(reward, giftIndex) in items[1]" :key="reward.id">
                    <view class="topbox-gift" :class="'topbox-gift-' + tabPage">
                      <img
                        v-if="reward.rewardUrl"
                        :src="reward.rewardUrl"
                        alt=""
                        @click="previewImage(reward.rewardUrl)"
                      />
                      <img v-else src="@/static/gif-active.png" alt="" />
                    </view>
                    <view class="topbox-label">
                      <text class="gift-name">{{ reward.rewardName || "Gift" }}</text>
                      <text class="gift-time">{{ reward.rewardValue || 0 }} {{ $t("days") }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </swiper-item>
            <!-- 转账 -->
            <swiper-item class="tabPage-item">
              <view class="topbox-content">
                <view
                  class="topbox-item"
                  :class="'topbox-item-' + tabPage"
                  v-for="(items, index) in Object.entries(monthReward)"
                  :key="items[0]"
                >
                  <view class="topbox-tag" :class="'topbox-tag-' + tabPage">
                    {{ topList[index] }}
                  </view>
                  <view class="topbox-list" v-for="(reward, giftIndex) in items[1]" :key="reward.id">
                    <view class="topbox-gift" :class="'topbox-gift-' + tabPage">
                      <img
                        v-if="reward.rewardUrl"
                        :src="reward.rewardUrl"
                        alt=""
                        @click="previewImage(reward.rewardUrl)"
                      />
                      <img v-else src="@/static/gif-active.png" alt="" />
                    </view>
                    <view class="topbox-label">
                      <text class="gift-name">{{ reward.rewardName || "Gift" }}</text>
                      <text class="gift-time">{{ reward.rewardValue || 0 }} {{ $t("days") }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </swiper-item>
          </swiper>
        </view>
        <!--  -->
      </view>
      <!-- END -->
    </view>
    <view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>
    <!-- 使用图片预览组件 -->
    <image-preview v-model:visible="showPreview" :image-url="previewUrl" @close="handlePreviewClose" />
  </view>
</template>

<script>
import { getRequest } from "../../utils/api.js";
import ImagePreview from "../../components/ImagePreview.vue";

export default {
  components: {
    ImagePreview,
  },
  data() {
    return {
      isDataLoaded: false, // 用来控制数据加载状态
      platform: "", //IOS或Andriod平台
      safeTop: uni.getStorageSync("safeTop") || 0, //56
      safeBottom: uni.getStorageSync("safeBottom") || 0, //84
      safeContent: uni.getStorageSync("safeContent") || 0,
      appVersion: "1.0.1",
      tabPage: "room",
      tabIndex: 0,
      tabPageIndex: 0,
      show: false,
      topList: [this.$t("top1"), this.$t("top2"), this.$t("top3")],
      listData: [],
      weekReward: {},
      monthReward: {},
      defaultReward: {
        1: [
          { rewardUrl: null, id: "1" },
          { rewardUrl: null, id: "2" },
        ],
        2: [
          { rewardUrl: null, id: "3" },
          { rewardUrl: null, id: "4" },
        ],
        3: [
          { rewardUrl: null, id: "5" },
          { rewardUrl: null, id: "6" },
        ],
      },
      showPreview: false,
      previewUrl: "",
    };
  },
  created() {
    this.checkPlatform();
  },
  async mounted() {
    try {
      // 先获取数据
      await this.getReward();

      // 依次执行切换操作
      await this.switchTab("wealth", 1);
      await this.switchTab("charm", 2);
      await this.switchTab("agency", 3);
      await this.switchTab("room", 0);

      // 所有操作完成后显示内容
      this.show = true;
    } catch (error) {
      console.error("初始化失败:", error);
      this.show = true;
    }
  },
  computed: {
    uid() {
      return this.$store.state.uid;
    },
    ticket() {
      return this.$store.state.ticket;
    },
    language() {
      return this.$store.state.language;
    },
  },
  methods: {
    // 切换4个榜单(room/wealth/charm/agency)
    async switchTab(name, type) {
      return new Promise((resolve) => {
        this.tabPage = name;
        this.tabPageIndex = type;
        this.getTabButton(this.tabIndex);
        // 使用setTimeout确保状态更新完成
        setTimeout(() => {
          resolve();
        }, 100);
      });
    },
    // 切换时间(weekly/monthly)
    getTabButton(val) {
      this.searchReward(this.tabPageIndex);
      this.tabIndex = val;
    },
    // 切换滑片(0/1)
    onTabChange(event) {
      this.tabIndex = event.detail.current;
    },
    // 获取排行榜数据
    async getReward() {
      await getRequest("allRank/rankReward", { uid: this.uid })
        .then((res) => {
          if (res.code == 200) {
            this.listData = res.data;
          } else {
            this.listData = [];
            uni.showToast({
              title: res.message,
              icon: "error",
            });
          }
        })
        .catch((err) => {
          console.error(err);
          uni.showToast({
            title: err.message,
            icon: "error",
          });
        });
    },
    // 本地查询排行榜数据
    searchReward(val) {
      this.weekReward = this.listData[val]?.weekRewardMap || this.defaultReward;
      this.monthReward = this.listData[val]?.monthRewardMap || this.defaultReward;
    },
    // 回退APP端
    getBack() {
      if (this.platform === "ios") {
        console.log("执行ios回退");
        WKWebViewJavascriptBridge.callHandler("backToFront");
      } else if (this.platform === "android") {
        console.log("执行andriod回退");
        WebViewJavascriptBridge.backToFront(null, null);
      } else {
        console.log("其他平台:", platform);
      }
    },
    //检查平台
    checkPlatform() {
      // 获取系统信息
      const systemInfo = uni.getSystemInfoSync();
      this.platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'
      uni.setStorageSync("platform", this.platform);
      if (this.platform === "ios") {
        console.log("ios回退预处理");
        window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
      }
    },
    // 预览图片
    previewImage(url) {
      this.previewUrl = url;
      this.showPreview = true;
    },
    // 关闭预览回调
    handlePreviewClose() {
      this.previewUrl = "";
    },
  },
};
</script>

<style>
.topclub-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.safeTop {
  width: 100%;
}

.safeBottom {
  width: 100%;
  position: fixed;
  bottom: 0;
}

.safeContent {
  width: 100%;
  position: relative;
}

/*  */
.main-contianer {
  width: 100%;
  height: 100%;
  color: #fff;
  position: relative;
}

.main-wealth {
  background: url("@/static/wealth-bg.png") no-repeat;
  /* background: url('https://apitest.makilive.com/p/rankReward/pic/wealth-bg.png') no-repeat; */
  background-size: 100% 100%;
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.main-charm {
  background: url("@/static/charm-bg.png") no-repeat;
  /* background: url('https://apitest.makilive.com/p/rankReward/pic/charm-bg.png') no-repeat; */
  background-size: 100% 100%;
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.main-room {
  background: url("@/static/room-bg.png") no-repeat;
  /* background: url('https://apitest.makilive.com/p/rankReward/pic/room-bg.png') no-repeat; */
  background-size: 100% 100%;
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.main-agency {
  background: url("@/static/agency-bg.png") no-repeat;
  /* background: url('https://apitest.makilive.com/p/rankReward/pic/agency-bg.png') no-repeat; */
  background-size: 100% 100%;
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

/* 导航 */

.nav-div {
  width: 100%;
  height: 4rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 0.8rem;
}

.nav-back {
  width: 1.5rem;
  height: 1.5rem;
}

.nav-back img {
  width: 100%;
  height: 100%;
}

.nav-title {
  width: calc(100% - 1.5em);
  text-align: center;
  font-size: 1.2rem;
  font-weight: 600;
}

/* 滚动视图 */
.scroll-contentDiv {
  width: 100%;
  height: calc(100% - 4rem);
}

.tab {
  width: 100%;
  height: 5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.tabTagContent {
  width: 80%;
  height: 2rem;
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  place-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2rem;
}

.tabTagContent text {
  width: 100%;
  height: 2rem;
  line-height: 2rem;
  text-align: center;
  font-size: 0.85rem;
}

.tabNormal {
  color: rgba(255, 255, 255, 0.6);
}

.tabActive {
  background: linear-gradient(138deg, #d468ff 0%, #8e51ff 100%);
  color: #fff;
  border-radius: 2rem;
}

/* tab */
.tabContent {
  width: 80%;
  height: 3rem;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  place-items: center;
  padding-top: 0.5rem;
  box-sizing: border-box;
}

.tab-item {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
  position: relative;
  cursor: pointer;
}

.tab-item.active {
  color: #ffffff;
  font-weight: 600;
}

.tab-item.active::after {
  content: "";
  position: absolute;
  bottom: -5px; /* 设置下划线距离文字的间距 */
  left: 50%;
  transform: translateX(-50%);
  width: 30%; /* 下划线宽度 */
  height: 3px; /* 下划线高度 */
  background-color: #ffffff; /* 下划线颜色 */
  border-radius: 2px; /* 圆角效果 */
}

/* tab-to-page */
.tabPage {
  width: 100%;
  height: calc(100% - 5rem);
  box-sizing: border-box;
  padding: 0.5rem 0;
}

.tabPage-item {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}

/* .swiper-item {
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
	} */
/*  */
.topbox-content {
  width: 100%;
  height: 100%;
  padding: 1rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 1.5rem;
}

/* 排行榜边框 */
.topbox-item {
  width: 100%;
  height: 11rem;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  padding: 1rem 0 0;
  box-sizing: border-box;
}

.topbox-item-charm {
  background: url("@/static/charm-border.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-item-wealth {
  background: url("@/static/wealth-border.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-item-room {
  background: url("@/static/room-border.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-item-agency {
  background: url("@/static/agency-border.png") no-repeat;
  background-size: 100% 100%;
}

/* 礼物边框 */

.topbox-list {
  width: 100%;
  height: 10rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0 1rem;
  box-sizing: border-box;
}

.topbox-gift {
  width: 5rem;
  height: 5rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.topbox-gift img {
  max-width: 3rem;
  max-height: 3rem;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.topbox-label {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 0.5rem;
  font-weight: 400;
}

.gift-name {
  font-size: 1rem;
}

.gift-time {
  font-size: 0.75rem;
}

.topbox-gift-charm {
  background: url("@/static/charm-gift.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-gift-room {
  background: url("@/static/room-gift.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-gift-wealth {
  background: url("@/static/wealth-gift.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-gift-agency {
  background: url("@/static/agency-gift.png") no-repeat;
  background-size: 100% 100%;
}

/* 名牌 */
.topbox-tag {
  width: 50%;
  height: 2.5rem;
  background: black;
  position: absolute;
  top: -0.5rem;
  padding: 0.5rem;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.topbox-tag-charm {
  background: url("@/static/charm-tag.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-tag-room {
  background: url("@/static/room-tag.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-tag-wealth {
  background: url("@/static/wealth-tag.png") no-repeat;
  background-size: 100% 100%;
}

.topbox-tag-agency {
  background: url("@/static/agency-tag.png") no-repeat;
  background-size: 100% 100%;
}

.loading-box {
  width: 100%;
  height: 100%;
  color: #333;
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  z-index: 1000;
  background: #fff;
}
</style>
