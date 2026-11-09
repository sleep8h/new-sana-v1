<template>
  <view class="home-container">
    <view class="safeContent" :style="{ height: 'calc(100% - ' + safeBottom + 'px)' }">
      <view class="loading-box" v-if="!show">
        <view class="loading-spinner"></view>
        <view class="loading-text">{{ $t("load") }} ...</view>
      </view>
      <view class="main-contianer">
        <!-- 导航 -->
        <view class="vip-bg-box" :class="'bg-v' + tabIndex">
          <view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
          <view class="nav-div">
            <view class="nav-back" @click="getBack">
              <img v-if="this.language != 'ar'" src="../../static/common/left.png" alt="" />
              <img v-else src="../../static/common/right.png" alt="" />
            </view>
            <view class="nav-title">
              {{ $t("title") }}
            </view>
          </view>
          <view class="tabContent">
            <view
              class="tab-item"
              v-for="(item, index) in defaultVip"
              :key="item.vipId"
              :class="{ active: tabIndex === index }"
              @click="getTabButton(item.vipId)"
            >
              {{ item.vipLevelName }}
            </view>
          </view>
        </view>
        <!--  -->
        <view class="scroll-contentDiv">
          <swiper
            class="tabPage"
            :autoplay="false"
            :loop="false"
            :indicator-dots="false"
            :current="tabIndex"
            @change="onTabChange"
          >
            <swiper-item v-for="(item, index) in defaultVip" :key="item.vipId">
              <!-- vipList[index] -->
              <vipPage
                :vipId="index"
                :isActive="tabIndex === index"
                :nowVipId="vipIndex"
                :expireTime="userData?.expirationTimestamp || 0"
                :data="vipList[index]"
                @getVipInfo="previewImage"
                @getNew="buyVip"
                @showPopup="showMaskPage"
              ></vipPage>
            </swiper-item>
          </swiper>
        </view>
        <!--  -->
      </view>
      <!-- END -->
    </view>
    <view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>
    <!-- 使用图片预览组件 -->
    <maskModal v-model:isShowMask="showPreview" :cTop="topNum">
      <template #content>
        <div class="popup-box">
          <div class="pop-img">
            <div
              v-if="levelType == 1"
              :class="privilegeType != 2 && privilegeType != 6 ? 'page-img page-img-grid' : 'page-img page-img-flex'"
            >
              <template v-for="(img, idx) in privilegeList" :key="idx">
                <!-- <div
                    :class="privilegeType != 2 && privilegeType != 6 ? 'page-item-grid' : 'page-item-flex'"
                    :style="idx === privilegeList.length - 1 ? 'grid-column: 1 / span 2; justify-self: center;' : ''"
                  > -->
                <div :class="privilegeType != 2 && privilegeType != 6 ? 'page-item-grid' : 'page-item-flex'">
                  <img
                    :class="privilegeType != 2 && privilegeType != 6 ? 'img-grid' : 'img-flex'"
                    :src="img.pic"
                    alt=""
                  />
                  <span class="vip-name" v-if="privilegeType != 2 && privilegeType != 6">{{
                    `${idx > 6 ? "SVIP" : "VIP"}${idx + 1}`
                  }}</span>
                </div>
              </template>
            </div>
            <div class="page-exclusivo" v-else>
              <img :src="levelData.privilegeDetailImage" alt="" />
            </div>
          </div>
          <div class="pop-content">
            <span>{{ levelData.privilegeName || "privilege Name" }}</span>
            <p>{{ levelData.privilegeDescribe || "privilege Describe" }}</p>
          </div>
          <div class="pop-button" @click="showPreview = false">{{ $t("ok") }}</div>
        </div>
      </template>
    </maskModal>
    <!--  -->
  </view>
</template>

<script>
import { getRequest, postFormData } from "../../utils/api.js";
import vipPage from "../../components/vipPage/vipPage.vue";
import maskModal from "../../components/maskModal/maskModal.vue";

export default {
  components: {
    vipPage,
    maskModal,
  },
  data() {
    return {
      platform: "", //IOS或Andriod平台
      safeTop: uni.getStorageSync("safeTop") || 0, //56
      safeTopHeight: uni.getStorageSync("safeTop") + "px" || "0px", //56
      safeBottom: uni.getStorageSync("safeBottom") || 0, //84
      safeContent: uni.getStorageSync("safeContent") || 0,
      tabIndex: 0,
      show: false,
      defaultVip: [
        {
          vipId: 1,
          vipLevelName: "VIP1",
        },
        {
          vipId: 2,
          vipLevelName: "VIP2",
        },
        {
          vipId: 3,
          vipLevelName: "VIP3",
        },
        {
          vipId: 4,
          vipLevelName: "VIP4",
        },
        {
          vipId: 5,
          vipLevelName: "VIP5",
        },
        {
          vipId: 6,
          vipLevelName: "VIP6",
        },
        {
          vipId: 7,
          vipLevelName: "VIP7",
        },
        {
          vipId: 8,
          vipLevelName: "SVIP8",
        },
        {
          vipId: 9,
          vipLevelName: "SVIP9",
        },
        {
          vipId: 10,
          vipLevelName: "SVIP10",
        },
      ],
      showPreview: false,
      previewUrl: "",
      vipList: [],
      userData: {},
      levelType: 0,
      levelData: {},
      privilegeList: {},
      privilegeType: 1, // 默认特权类型
      topNum: 10,
      vipIndex: 0,
      defaultList: [
        {
          vipId: 1,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 2,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 3,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 4,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 5,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 6,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 7,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 8,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 9,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
        {
          vipId: 10,
          resourcesList: [
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
            { privilegeDescribe: "xxx", privilegeName: "", privilegeDetailImage: "" },
          ],
          privilegesList: [],
        },
      ],
    };
  },
  created() {
    this.checkPlatform();
  },
  async mounted() {
    try {
      // 依次获取 VIP 数据并保存到 vipList 中
      for (let i = 1; i <= 10; i++) {
        await this.getVipInfo(i, "all");
      }

      // 所有操作完成后显示内容
      await this.getUserInfo();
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
    appVersion() {
      return this.$store.state.appVersion;
    },
    appid() {
      return this.$store.state.appid;
    },
    os() {
      return this.$store.state.os;
    },
    deviceId() {
      return this.$store.state.deviceId;
    },
  },
  methods: {
    // 打开弹窗
    async showMaskPage(type, data, index) {
      this.levelType = type;
      this.levelData = data;
      this.privilegeType = index;
      if (type === 1) {
        await this.getVipPrivileges(index);
        this.topNum = 10;
      } else {
        this.topNum = 20;
      }
      this.showPreview = true;
    },
    // 获取用户信息
    async getUserInfo() {
      await getRequest("vip/user/info", {
        uid: this.uid,
        ticket: this.ticket,
        langauge: this.langauge,
        appVersion: this.appVersion,
        appid: this.appid,
        os: this.os,
        deviceId: this.deviceId,
      })
        .then((res) => {
          if (res.code == 200) {
            this.userData = res.data;
            const nowVipIndex = this.userData.vipId;
            this.vipIndex = this.userData.vipId - 1;

            if (nowVipIndex != null) {
              this.getTabButton(nowVipIndex || 1);
            } else {
              this.getTabButton(1);
            }
          }
        })
        .catch((err) => {
          console.error(err.message);
        });
    },
    // 获取VIP特权
    async getVipPrivileges(vipId) {
      try {
        const res = await getRequest("vip/getVipPrivileges", {
          uid: this.uid,
          privilegeType: vipId,
          ticket: this.ticket,
        });
        if (res.code === 200) {
          this.privilegeList = res.data;
        } else {
          console.error(`获取 VIP${vipId} 特权数据失败:`, res.message);
        }
      } catch (err) {
        console.error(`获取 VIP${vipId} 特权数据时发生错误:`, err);
      }
    },
    // 获取vip数据
    async getVipInfo(vipId, type) {
      try {
        const res = await getRequest("vip/info", {
          uid: this.uid,
          vipId,
          ticket: this.ticket,
          language: this.language,
        });

        if (res.code === 200) {
          if (type === "all") {
            this.vipList.push(res.data);
            console.log(this.vipList, "this.vipList");
          } else {
            this.vipList[vipId - 1] = res.data; // 更新对应的vip数据
          }
          console.log(this.vipList, "data");
        } else {
          this.vipList = this.defaultList;
          console.error(`获取 VIP${vipId} 数据失败:`, res.message);
        }
      } catch (err) {
        console.error(`获取 VIP${vipId} 数据时发生错误:`, err);
      }
    },
    // 切换时间(weekly/monthly)
    getTabButton(vipId) {
      // 根据点击的 vipId 更新 tabIndex
      this.tabIndex = this.defaultVip.findIndex((item) => item.vipId === vipId);
    },
    // 切换滑片(0/1)
    onTabChange(event) {
      this.tabIndex = event.detail.current;
      const level = this.tabIndex + 1;
      this.getVipInfo(level, "one");
    },
    // 购买VIP(1:续费 2:升级 3:购买)
    buyVip(status, vipId) {
      let api = "";
      switch (status) {
        case 1:
          api = "vip/purchase"; // 购买
          break;
        case 2:
          api = "vip/renew"; // 续费
          break;
        case 3:
          api = "vip/upgradation"; // 升级
          break;
        default:
          api = "vip/upgradation";
          return;
      }

      // 调用通用方法处理请求
      this.handleVipRequest(api, vipId, status);
    },
    // 处理VIP请求
    async handleVipRequest(api, vipId, status) {
      await postFormData(api, {
        uid: this.uid,
        ticket: this.ticket,
        language: this.language,
        appVersion: this.appVersion,
        appid: this.appid,
        os: this.os,
        deviceId: this.deviceId,
        vipId,
      })
        .then((res) => {
          if (res.code == 200) {
            uni.showToast({
              title: res.message,
              icon: "success",
              duration: 3000,
            });
            this.getUserInfo(); // 刷新用户信息

            if (status != 3) {
              // 找到this.vipList内vipId对应handleVipRequest传入的vipId的项，将该项内buyStatus值 +1
              const vipItem = this.vipList.find((item) => item.vipId === vipId);
              if (vipItem) {
                vipItem.buyStatus = (vipItem.buyStatus || 0) + 1;
              }
            }
          } else {
            uni.showToast({
              title: res.message,
              icon: "error",
              duration: 3000,
            });
          }
        })
        .catch((err) => {
          uni.showToast({
            title: err.message,
            icon: "error",
            duration: 3000,
          });
        });
    },
    // 回退APP端
    getBack() {
      if (this.platform === "ios") {
        console.log("执行ios回退");
        // WKWebViewJavascriptBridge.callHandler('backToFront')
        window.webkit.messageHandlers.backToFront.postMessage(null);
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
    previewImage(url, name) {
      this.previewUrl = url;
      this.showPreview = true;
      console.log(url, name);
    },
    // 关闭预览回调
    handlePreviewClose() {
      this.previewUrl = "";
    },
  },
};
</script>

<style lang="scss">
.home-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.safeTop {
  width: 100%;
  background: transparent;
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
  background: #000000;
  position: relative;
}

.vip-bg-box {
  width: 100%;
  height: 26.25rem;
  position: relative;
}

/* 导航 */
.nav-div {
  width: 100%;
  height: 4rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 0.8rem;
  position: absolute;
  color: #fff;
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
  width: calc(100% - 3rem);
  text-align: center;
  font-size: 1.2rem;
  font-weight: 600;
}

/* tab */
.tabContent {
  width: 100%;
  height: 3rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  place-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  box-sizing: border-box;
  position: absolute;
  top: 5rem;
  overflow-x: auto;
  // top: calc(4rem + v-bind(safeTopHeight));
}

.tab-item {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.8rem;
  cursor: pointer;
  position: relative;
  /* background: pink; */
  text-align: center;
  min-width: 2.5rem;
}

.tab-item.active {
  color: #ffd262;
  font-weight: 600;
}

.tab-item.active::after {
  content: "";
  position: absolute;
  bottom: -9px;
  /* 设置下划线距离文字的间距 */
  left: 50%;
  transform: translateX(-50%);
  width: 36px;
  height: 9px;
  background: url("@/static/common/tab-bg@2x.png") no-repeat;
  background-size: 100% 100%;
}

.bg-v0 {
  background: url("@/static/bg-v1@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/FqmPhjzQDUdgumg0nzqYzsEXqxY_?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

.bg-v1 {
  background: url("@/static/bg-v2@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/FjcxOcbLoo7ljSbUTm8uDIGDzMlS?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

.bg-v2 {
  background: url("@/static/bg-v3@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/FrmJZ_Gu7qjvdF9YANzxXmqO8kJb?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

.bg-v3 {
  background: url("@/static/bg-v4@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/FoD__OCmBgY7uPYNMw4KGEu1xCcx?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

.bg-v4 {
  background: url("@/static/bg-v5@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/FmfY_ZOLGVRpxvDFSa1xvMdpOOgC?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

.bg-v5 {
  background: url("@/static/bg-v6@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/FqmuTQxP-DyriXAPmzWjpDOHFTWR?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

.bg-v6 {
  background: url("@/static/bg-v7@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/Fl5mCZoXP6SuFo21VXw_CS2fuqWD?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}
.bg-v7 {
  background: url("@/static/bg-v7@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/Fl5mCZoXP6SuFo21VXw_CS2fuqWD?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}
.bg-v8 {
  background: url("@/static/bg-v7@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/Fl5mCZoXP6SuFo21VXw_CS2fuqWD?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}
.bg-v9 {
  background: url("@/static/bg-v7@2x.png") no-repeat;
  /* background: url('https://file.pawalive.com/Fl5mCZoXP6SuFo21VXw_CS2fuqWD?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat; */
  background-size: 100% 100%;
}

/* 滚动视图 */
.scroll-contentDiv {
  width: 100%;
  height: calc(100% - 7rem);
  position: absolute;
  top: 7rem;
}

/* tab-to-page */
.tabPage {
  width: 100%;
  /* height: 40rem; */
  height: 100%;
  box-sizing: border-box;
  color: #fff;
}

.tabPage-item {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}

.loading-box {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #201b29;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 5px solid #fff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  font-size: 0.8rem;
  color: #fff;
  margin-top: 1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 添加过渡效果样式 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/*  */
.vip {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  color: #333;
}

.vip img {
  width: 2rem;
  height: 2rem;
}

.vip-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}

/*  */
.popup-box {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
}

.pop-img {
  width: 100%;
  height: 25rem;
  background: url("https://file.pawalive.com/FoZgWLEpn6SOLryBWzjzcOpE-G3j?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
  padding: 2.5rem 2rem;
  box-sizing: border-box;
}

.page-img {
  width: 100%;
  height: 21rem;
  box-sizing: border-box;
  overflow-x: auto;
}

.page-img-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  place-items: center;
}

.page-img-flex {
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  align-items: center;
}

.page-item-grid {
  width: 3.625rem;
}

.page-item-flex {
  width: 100%;
  flex-shrink: 0;
}

.page-item-flex > img {
  width: 100%;
  height: auto;
  object-fit: cover;
}

.img-grid {
  width: 100%;
  max-height: 3.625rem;
  object-fit: cover;
}

.img-flex {
  width: 100%;
  height: 2rem;
  object-fit: cover;
}

.vip-name {
  display: block;
  width: 100%;
  text-align: center;
  font-size: 0.75rem;
  color: #ffd262;
  margin-bottom: 0.5rem;
}

.page-exclusivo {
  width: 100%;
  height: 10rem;
  display: flex;
  justify-content: center;
  align-items: center;
  /* background: url('@/static/v-popbtm@2x.png') no-repeat; */
  background: url("https://file.pawalive.com/Ft0jrM1z1Q5SW1KDlEC-44_eP9-k?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
}

.page-exclusivo img {
  width: 4rem;
  height: 4rem;
  object-fit: cover;
}

.pop-content {
  width: 100%;
  min-height: 5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  margin: 0.5rem 0 1rem;
}

.pop-content span {
  color: #ffd262;
  font-size: 1rem;
  margin: 0.5rem 0;
}

.pop-content p {
  color: #fff;
  font-size: 0.85rem;
  letter-spacing: 1px;
}

.pop-button {
  background: linear-gradient(to right, #d468ff 0%, #8e51ff 100%);
  width: 80%;
  height: 2.5rem;
  border-radius: 1.25rem;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 1rem;
}
</style>
