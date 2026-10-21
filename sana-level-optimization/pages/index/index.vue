<template>
  <view v-if="isLoading" class="loading-container">
    <view class="loading-spinner"></view>
    <view class="loading-text">{{ $t("loading") }}</view>
  </view>

  <view class="topclub-container">
    <view class="card-infoBox" :class="[tabIndex == 0 ? 'bg-wealth' : 'bg-charm']">
      <view class="bg-top"></view>
      <view class="bg-bottom"></view>
      <view class="tab-switchBox">
        <view class="nav-back" @click="getBack">
          <img src="../../static/new/back.png" alt="" />
        </view>
        <view class="tab">
          <view
            v-for="(tab, index) in tabs"
            :key="index"
            class="tab-item"
            :class="{ active: tabIndex === index }"
            @click="getTabButton(index)"
          >
            {{ $t(tab.name) }}
          </view>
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
        <swiper-item v-for="(item, index) in tabData" :key="index" class="tabPage-item">
          <view class="level-itemBox">
            <view class="card-viewBox">
              <userCard :cardType="index" :data="item.userData"></userCard>
            </view>
            <view class="sub-viewBox">
              <subTtitle :cardType="index" :subName="$t('subname1')"></subTtitle>
            </view>
            <tableExcel
              :columns="item.columns"
              :rows="item.tableData"
              :cardType="index"
              @getPreviewImage="handleImagePreview"
            ></tableExcel>
            <view class="sub-viewBox">
              <subTtitle :cardType="index" :subName="$t('subname2')"></subTtitle>
            </view>
            <view class="gift-box">
              <view v-for="(gift, gIndex) in item.gifts" :key="gIndex" class="gift-item">
                <view :class="['gift-img', index === 0 ? 'gift-wealth' : 'gift-charm']">
                  <img src="@/static/new/gift-icon.png" alt="" />
                </view>
                <view class="gift-right">
                  <text :class="['weight-text', index === 0 ? 'gift-wealthText' : 'gift-charmText']">
                    {{ $t(gift.name) }}
                  </text>
                  <text :class="['light-text', index === 0 ? 'light-wealth' : 'light-charm']">
                    {{ $t(gift.light) }}
                  </text>
                </view>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>
    </view>
  </view>

  <ImagePreview v-model:isShow="showPreview" :imageUrl="previewImage"></ImagePreview>
</template>

<script>
import { mapState } from "vuex";
import { postUrlEncoded } from "../../utils/api.js";
import ImagePreview from "../../components/ImagePreview/ImagePreview.vue";

const EXP_LIST_MAP = {
  1: [
    { level: "1-10", exp: "1~1M" },
    { level: "11-20", exp: "1M~13M" },
    { level: "21-30", exp: "13M~51M" },
    { level: "31-40", exp: "51M~231M" },
    { level: "41-50", exp: "231M~696M" },
    { level: "51-60", exp: "696M~1B" },
    { level: "61-70", exp: "1B~3B" },
    { level: "71-80", exp: "3B~4B" },
    { level: "81-90", exp: "4B~6B" },
    { level: "91-100", exp: "6B~9B" },
    { level: "101-110", exp: "9B~13B" },
    { level: "111-120", exp: "13B~18B" },
    { level: "121-130", exp: "18B~26B" },
    { level: "131-140", exp: "26B~37B" },
    { level: "141-150", exp: "37B~50B" },
    { level: "151-160", exp: "50B~64B" },
    { level: "161-170", exp: "64B~79B" },
    { level: "171-180", exp: "79B~98B" },
    { level: "181-190", exp: "98B~119B" },
    { level: "191-200", exp: "119B~∞" },
  ],
  2: [
    { level: "1-9", exp: "1~3M" },
    { level: "10-19", exp: "3M~25M" },
    { level: "20-29", exp: "25M~262M" },
    { level: "30-39", exp: "262M~705M" },
    { level: "40-49", exp: "705M~1B" },
    { level: "50-59", exp: "1B~3B" },
    { level: "60-69", exp: "3B~5B" },
    { level: "70-79", exp: "5B~7B" },
    { level: "80-89", exp: "7B~11B" },
    { level: "90-99", exp: "11B~21B" },
    { level: "100", exp: "21B~∞" },
  ],
};

const TAB_CONFIG = [
  {
    name: "wealth",
    type: 1,
    columns: ["level", "label", "entry"],
    gifts: ["wealth1", "wealth2"],
    lights: ["light1", "light2"],
  },
  { name: "charm", type: 2, columns: ["level", "label"], gifts: ["charm1", "charm2"], lights: ["light1", "light2"] },
];

export default {
  components: { ImagePreview },
  data() {
    return {
      platform: "",
      tabIndex: 0,
      wealthUserData: {},
      wealthTableData: [],
      charmUserData: {},
      charmTableData: [],
      showPreview: false,
      previewImage: "",
      isLoading: true,
    };
  },
  computed: {
    ...mapState(["uid", "ticket", "language", "os", "deviceId", "appid", "appVersion"]),
    tabs() {
      return TAB_CONFIG.map((t) => ({ name: t.name }));
    },
    tabData() {
      return TAB_CONFIG.map((config, index) => ({
        userData: index === 0 ? this.wealthUserData : this.charmUserData,
        columns: config.columns.map((c) => this.$t(c)),
        tableData: index === 0 ? this.wealthTableData : this.charmTableData,
        gifts: config.gifts.map((name, i) => ({ name, light: config.lights[i] })),
      }));
    },
  },
  created() {
    this.checkPlatform();
  },
  async mounted() {
    await Promise.all(TAB_CONFIG.map((t) => this.getLevelInfo(t.type)));
    this.isLoading = false;
  },
  methods: {
    handleImagePreview(val) {
      if (!val) {
        uni.showToast({ title: "image error", icon: "error" });
        return;
      }
      this.previewImage = val;
      this.showPreview = true;
    },
    getLevelInfo(val) {
      postUrlEncoded("level/info", {
        uid: this.uid,
        ticket: this.ticket,
        os: this.os,
        deviceId: this.deviceId,
        appid: this.appid,
        language: this.language,
        appVersion: this.appVersion,
        levelType: val,
      })
        .then((res) => {
          if (res.code !== 200) {
            uni.showToast({ title: res.message, icon: "error" });
            return;
          }
          const isWealth = val === 1;
          const userDataKey = isWealth ? "wealthUserData" : "charmUserData";
          const tableDataKey = isWealth ? "wealthTableData" : "charmTableData";
          const expList = EXP_LIST_MAP[val];

          this[userDataKey] = res.data.levelVO;
          this[tableDataKey] = this.processTableData(res.data.rewardVoList, expList, isWealth);
        })
        .catch((err) => {
          uni.showToast({ title: err.message, icon: "error" });
        });
    },
    processTableData(tableData, expList, hasPicUrl = false) {
      return tableData.map((item) => {
        const expItem = expList.find((exp) => exp.level === item.level);
        return {
          level: item.level,
          iconUrl: item.iconUrl,
          ...(hasPicUrl && { picUrl: item.picUrl }),
          exp: expItem ? expItem.exp : "",
        };
      });
    },
    getTabButton(val) {
      this.tabIndex = val;
    },
    onTabChange(e) {
      this.tabIndex = e.detail.current;
    },
    getBack() {
      if (this.platform === "ios") {
        window.webkit.messageHandlers.backToFront.postMessage(null);
      } else if (this.platform === "android") {
        WebViewJavascriptBridge.backToFront(null, null);
      }
    },
    checkPlatform() {
      const systemInfo = uni.getSystemInfoSync();
      this.platform = systemInfo.platform;
      uni.setStorageSync("platform", this.platform);
      if (this.platform === "ios") {
        window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
      }
    },
  },
};
</script>

<style lang="scss">
.topclub-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow-y: auto;
  .card-infoBox {
    position: relative;
    width: 100%;
    .tab-switchBox {
      width: 100%;
      height: 78px;
      display: flex;
      align-items: center;
      box-sizing: border-box;
      padding-top: 57px;
      position: absolute;
      top: 0;
      .nav-back {
        position: absolute;
        left: 17.5px;
        width: 17px;
        height: 15px;
        img {
          transform: rotate(180deg);
          width: 100%;
          height: 100%;
        }
      }

      .tab {
        margin: 0 auto;
        width: 175px;
        height: 21px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        box-sizing: border-box;

        .tab-item {
          width: 50%;
          height: 100%;
          color: #929292;
          font-size: 15px;
          position: relative;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;

          &.active {
            color: #ffffff;
            font-weight: 600;

            &::after {
              content: "";
              position: absolute;
              bottom: -7px;
              left: 50%;
              transform: translateX(-50%);
              width: 30px;
              height: 2px;
              background: #ffffff;
              border-radius: 2px;
            }
          }
        }
      }
    }

    .tabPage {
      width: 100%;
      box-sizing: border-box;
      position: absolute;
      top: 100px;
      .tabPage-item {
        width: 100%;
        height: auto;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        overflow-x: hidden;

        .level-itemBox {
          width: 100%;
          height: auto;
          padding: 0 1rem;
          box-sizing: border-box;

          .card-viewBox {
            margin-top: 25.5px;
          }

          .gift-box {
            margin-top: 15px;
            .gift-item {
              width: 100%;
              display: flex;
              margin-bottom: 16.5px;
              .gift-img {
                width: 40.5px;
                height: 40.5px;
                border-radius: 50%;
                display: flex;
                justify-content: center;
                align-items: center;
                > img {
                  width: 22px;
                  height: 22px;
                }
                &.gift-wealth {
                  background: url("@/static/new/wealth-gift-bg.png") no-repeat;
                  background-size: cover;
                }
                &.gift-charm {
                  background: url("@/static/new/charm-gift-bg.png") no-repeat;
                  background-size: cover;
                }
              }
              .gift-right {
                width: calc(100% - 4rem);
                padding: 0 9.5px;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                justify-content: center;
                .weight-text {
                  font-size: 15px;
                  &.gift-wealthText {
                    color: #ffcb9e;
                  }
                  &.gift-charmText {
                    color: #ff9ec5;
                  }
                }
                .light-text {
                  font-size: 12px;
                  &.light-wealth {
                    color: #ffcb9e;
                  }
                  &.light-charm {
                    color: #ff9ec5;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  .bg-wealth {
    height: 1572px;
    position: relative;
    .bg-top,
    .bg-bottom {
      width: 100%;
      height: 942px;
      background: url("@/static/new/wealth-bg.png") no-repeat top center;
      background-size: cover;
    }
    .bg-bottom {
      width: 100%;
      height: 630px;
      transform: scaleY(-1);
      background: url("@/static/new/wealth-bg.png") no-repeat bottom center;
      background-size: cover;
    }
    .tabPage {
      height: 1427px;
    }
  }

  .bg-charm {
    height: 1072px;
    position: relative;
    .bg-top,
    .bg-bottom {
      width: 100%;
      height: 786px;
      background: url("@/static/new/charm-bg.png") no-repeat top center;
      background-size: cover;
    }
    .bg-bottom {
      width: 100%;
      height: 286px;
      transform: scaleY(-1);
      background: url("@/static/new/charm-bg.png") no-repeat bottom center;
      background-size: cover;
    }
    .tabPage {
      height: 972px;
    }
  }

  .tab-switchBox,
  .tabPage {
    position: absolute;
    z-index: 10;
  }
}

.loading-container {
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
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
