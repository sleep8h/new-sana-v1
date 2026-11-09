<template>
  <view class="vip-content">
    <view class="vip-level-animal">
      <view class="vip-animal">
        <vap
          v-if="isActive"
          :key="vipId"
          :url="getUrl(vipId + 1)"
          :config="getConfig(vipId + 1)"
          :domId="'vip-animal' + (vipId + 1)"
        ></vap>
      </view>
      <view class="vip-expireTime" v-if="expireTime != null && vipId <= nowVipId"
        >{{ $t("expire") }}：{{ getFormatTime(expireTime) || "xxxx.xx.xx" }}</view
      >
    </view>
    <view class="privilege" :class="'bg-bottom-v' + vipId">
      <!-- <view class="tag-bottom" :class="'bottom-v' + vipId"></view> -->
      <view class="vip-level-info">
        <view class="scroll-levelBox">
          <view class="tag-name">
            <view class="mask-box mask-left"></view>
            <view class="mask-title">{{ $t("tag1") }}</view>
            <view class="mask-box mask-right"></view>
          </view>
          <view class="tag-list">
            <view class="tag-item" v-for="(item, index) in data.resourcesList">
              <view class="tag-item-bg">
                <img :src="item.privilegeImage" alt="" @click="showPopup(1, item, index + 1)" />
              </view>
              <view class="tag-item-name">{{ item.privilegeName || "*****" }}</view>
            </view>
          </view>

          <view class="tag-name">
            <view class="mask-box mask-left"></view>
            <view class="mask-title">{{ $t("tag2") }}</view>
            <view class="mask-box mask-right"></view>
          </view>
          <view class="tag-list tag-list2">
            <view class="tag-item" v-for="(item, index) in data.privilegesList">
              <view class="tag-item-bg">
                <img
                  v-if="item.privilegeStatus == 0"
                  :src="item.privilegeImage"
                  alt=""
                  @click="showPopup(2, item, 0)"
                />
                <img v-else :src="item.privilegeDetailImage" alt="" @click="showPopup(3, item, 0)" />
              </view>
              <view class="tag-item-name">{{ item.privilegeName }}</view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="value-box" :class="'value-v' + vipId">
      <view class="value-left">
        <view class="diamonds"></view>
        <text class="diamond-text">{{ data.goldPrice || 0 }} / {{ data.days || 30 }}days</text>
      </view>
      <view class="value-right">
        <button class="buy-btn" v-if="data.buyStatus != 0" @click="getNew(data.buyStatus, data.vipId)">
          {{ getBtnName(data.buyStatus) }}
        </button>
      </view>
    </view>
  </view>
</template>

<script>
import config1 from "../../static/vapc-v1.json";
import url1 from "../../static/mp4-v1.mp4";
import config2 from "../../static/vapc-v2.json";
import url2 from "../../static/mp4-v2.mp4";
import config3 from "../../static/vapc-v3.json";
import url3 from "../../static/mp4-v3.mp4";
import config4 from "../../static/vapc-v4.json";
import url4 from "../../static/mp4-v4.mp4";
import config5 from "../../static/vapc-v5.json";
import url5 from "../../static/mp4-v5.mp4";
import config6 from "../../static/vapc-v6.json";
import url6 from "../../static/mp4-v6.mp4";
import config7 from "../../static/vapc-v7.json";
import url7 from "../../static/mp4-v7.mp4";
import config8 from "../../static/vapc-v8.json";
import url8 from "../../static/mp4-v8.mp4";
import config9 from "../../static/vapc-v9.json";
import url9 from "../../static/mp4-v9.mp4";
import config10 from "../../static/vapc-v10.json";
import url10 from "../../static/mp4-v10.mp4";
import vap from "../vap/vap.vue";
export default {
  name: "vipPage",
  components: {
    vap,
  },
  props: {
    vipId: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    data: {
      type: Object,
      default: () => ({}),
    },
    expireTime: {
      type: Number,
      default: 0,
    },
    nowVipId: {
      type: Number,
      default: 0,
    },
  },
  emits: ["getVipInfo", "getNew", "showPopup"],
  data() {
    return {
      showPreview: false,
      previewUrl: "",
    };
  },
  methods: {
    getUrl(id) {
      let obj = {
        1: url1,
        2: url2,
        3: url3,
        4: url4,
        5: url5,
        6: url6,
        7: url7,
        8: url8,
        9: url9,
        10: url10,
      };
      console.log(obj[id], "obj[id]");
      return obj[id];
    },
    getConfig(id) {
      let obj = {
        1: config1,
        2: config2,
        3: config3,
        4: config4,
        5: config5,
        6: config6,
        7: config7,
        8: config8,
        9: config9,
        10: config10,
      };
      return obj[id];
    },
    getBtnName(status) {
      // 0不可购买 1购买 2续费 3升级 4升级，已拥有价值溢出
      switch (status) {
        case 0:
          return this.$t("buy1");
        case 1:
          return this.$t("buy2");
        case 2:
          return this.$t("buy3");
        case 3:
          return this.$t("buy4");
        case 4:
          return this.$t("buy4");
        default:
          return this.$t("buy6");
      }
    },
    getVipInfo(url, name) {
      this.$emit("getVipInfo", url, name);
    },
    getNew(status, vipId) {
      this.$emit("getNew", status, vipId);
    },
    getFormatTime(time) {
      if (!time) return "";
      const date = new Date(time);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const seconds = String(date.getSeconds()).padStart(2, "0");
      return `${year}.${month}.${day}`;
    },
    showPopup(type, item, index) {
      this.$emit("showPopup", type, item, index);
    },
  },
};
</script>

<style scoped>
.vip-content {
  width: 100%;
  height: 100%;
}

.vip-level-animal {
  width: 100%;
  height: 14rem;
  position: relative;
}

.vip-animal {
  position: absolute;
  top: -0.625rem;
  left: 50%;
  transform: translateX(-50%);
  width: 15.625rem;
  height: 15.625rem;
  overflow: hidden;
}

.vip-animal-png {
  position: absolute;
  top: 0.625rem;
  left: 50%;
  transform: translateX(-50%);
  width: 12.5rem;
  height: 12.5rem;
  overflow: hidden;
}

.vip-expireTime {
  position: absolute;
  top: 13.75rem;
  left: 50%;
  transform: translateX(-50%);
  min-width: 15rem;
  height: 1.5rem;
  line-height: 1.5rem;
  background: rgba(0, 0, 0, 0.3);
  color: #fff;
  font-size: 0.8rem;
  border-radius: 25px;
  text-align: center;
  padding: 0 0.5rem;
  letter-spacing: 1px;
}

/* privilege */
.privilege {
  width: 100%;
  height: calc(100% - 16.4375rem);
  position: relative;
  top: 2.4375rem;
}

.tag-bottom {
  position: absolute;
  width: 100%;
  height: 6rem;
  background: green;
}

.vip-level-info {
  position: relative;
  width: 100%;
  height: calc(100% - 1.3125rem);
  top: 1.3125rem;
  padding: 0 0 0;
  /* box-sizing: border-box;
	padding-top: 1.3125rem; */
}

.scroll-levelBox {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding-bottom: 4.1875rem;
  overflow-x: hidden;
  overflow-y: auto;
}

.bg-bottom-v0 {
  background: url("@/static/bg-bottom-v1@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.bg-bottom-v1 {
  background: url("@/static/bg-bottom-v2@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.bg-bottom-v2 {
  background: url("@/static/bg-bottom-v3@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.bg-bottom-v3 {
  background: url("@/static/bg-bottom-v4@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.bg-bottom-v4 {
  background: url("@/static/bg-bottom-v5@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.bg-bottom-v5 {
  background: url("@/static/bg-bottom-v6@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.bg-bottom-v6 {
  background: url("@/static/bg-bottom-v7@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}
.bg-bottom-v7 {
  background: url("@/static/bg-bottom-v7@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}
.bg-bottom-v8 {
  background: url("@/static/bg-bottom-v7@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}
.bg-bottom-v9 {
  background: url("@/static/bg-bottom-v7@2x.png") no-repeat;
  background-size: 100% calc(100% - 4.1875rem);
}

.tag-name {
  width: 100%;
  height: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mask-box {
  width: 1.25rem;
  height: 1.25rem;
}

.mask-title {
  color: #fddf88;
  font-size: 1rem;
  font-weight: bold;
}

.mask-left {
  background: url("@/static/common/second-left@2x.png") no-repeat;
  background-size: 100% 100%;
}

.mask-right {
  background: url("@/static/common/second-right@2x.png") no-repeat;
  background-size: 100% 100%;
}

/* tag-list */
.tag-list {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  place-items: center;
  gap: 0.5rem;
  margin: 1.125rem 0 1.25rem;
}

.tag-item {
  min-width: 7rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.tag-item-bg {
  width: 5.5rem;
  height: 5.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.tag-item-bg img {
  width: 3.5rem;
  min-height: 1rem;
}

.tag-item-name {
  width: 6rem;
  height: 2rem;
  text-align: center;
  font-size: 0.85rem;
  color: #fddf88;
  padding: 0.5rem 0;
  font-weight: 600;
}

.tag-list2 .tag-item-bg {
  border: none;
}

/* value-box */
.value-box {
  width: 100%;
  height: 4.1875rem;
  padding: 0 1.5rem;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: absolute;
  bottom: 0;
}

.value-left {
  width: 50%;
  height: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  color: #fddf88;
  font-size: 0.85rem;
}

.diamonds {
  width: 1.5rem;
  height: 1.5rem;
  background: url("@/static/common/diamond@2x.png");
  background-size: 100% 100%;
}

.diamond-text {
  padding: 0 0.5rem;
}

.value-right {
  height: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.buy-btn {
  min-width: 6rem;
  height: 2rem;
  padding: 0 1rem;
  background: linear-gradient(130deg, #ffc673 0%, #e9aa28 100%);
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
}

.tag-v0 {
  background: url("@/static/tag-v1@2x.png");
  /* background: url('https://file.pawalive.com/Fo9cRnAhZhIVzgg3_vDSiQ0ou0kJ?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.tag-v1 {
  background: url("@/static/tag-v2@2x.png");
  /* background: url('https://file.pawalive.com/FptiW7MFA9vlVJ38p5AATDevZBjE?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.tag-v2 {
  background: url("@/static/tag-v3@2x.png");
  /* background: url('https://file.pawalive.com/FmI4MNIEysAK1a1c1mrKMyYmkSWB?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.tag-v3 {
  background: url("@/static/tag-v4@2x.png");
  /* background: url('https://file.pawalive.com/FnenPsJq7gFpqntaZH03lRwUi0by?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.tag-v4 {
  background: url("@/static/tag-v5@2x.png");
  /* background: url('https://file.pawalive.com/FlazwQtAa_0BiHqBHQduHCTtje7A?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.tag-v5 {
  background: url("@/static/tag-v6@2x.png");
  /* background: url('https://file.pawalive.com/FqgvDx2jUWMkgqAg2BzjyDSpQWHu?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.tag-v6 {
  background: url("@/static/tag-v7@2x.png");
  /* background: url('https://file.pawalive.com/FugTBSPqhqB0uCQDquNTFI7d5zEJ?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}
.tag-v7 {
  background: url("@/static/tag-v8@2x.png");
  /* background: url('https://file.pawalive.com/FugTBSPqhqB0uCQDquNTFI7d5zEJ?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}
.tag-v8 {
  background: url("@/static/tag-v9@2x.png");
  /* background: url('https://file.pawalive.com/FugTBSPqhqB0uCQDquNTFI7d5zEJ?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}
.tag-v9 {
  background: url("@/static/tag-v10@2x.png");
  /* background: url('https://file.pawalive.com/FugTBSPqhqB0uCQDquNTFI7d5zEJ?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1'); */
  background-size: 100%;
}

.bottom-v0 {
  /* background: url('@/static/bottom-v1.png'); */
  background: url("https://file.pawalive.com/FjbfeO9D4eqgY7lTlG_IFd9pbIPc?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.bottom-v1 {
  /* background: url('@/static/bottom-v2.png'); */
  background: url("https://file.pawalive.com/Fhp4JM9GKXYXlCNqvA9R2kNDIUDt?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.bottom-v2 {
  /* background: url('@/static/bottom-v3.png'); */
  background: url("https://file.pawalive.com/Foday_co--fbX4bifScSAMBjeG2_?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.bottom-v3 {
  /* background: url('@/static/bottom-v4.png'); */
  background: url("https://file.pawalive.com/FmjcgXF2Zvna76HOV9vgGDzqd-UY?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.bottom-v4 {
  /* background: url('@/static/bottom-v5.png'); */
  background: url("https://file.pawalive.com/FkCiPkSi0wFIkyVfICLsrUslGsbC?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.bottom-v5 {
  /* background: url('@/static/bottom-v6.png'); */
  background: url("https://file.pawalive.com/FtOkX4a8zNzqwp9oaP86ek6RAMbo?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.bottom-v6 {
  /* background: url('@/static/bottom-v7.png'); */
  background: url("https://file.pawalive.com/FmLWgP8TiqdrnDOJVAcgvDRlW3jU?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.item-bg-v0 {
  background: url("@/static/item-bg-v1.png");
  background-size: 100% 100%;
}

.item-bg-v1 {
  background: url("@/static/item-bg-v2.png");
  background-size: 100% 100%;
}

.item-bg-v2 {
  background: url("@/static/item-bg-v3.png");
  background-size: 100% 100%;
}

.item-bg-v3 {
  background: url("@/static/item-bg-v4.png");
  background-size: 100% 100%;
}

.item-bg-v4 {
  background: url("@/static/item-bg-v5.png");
  background-size: 100% 100%;
}

.item-bg-v5 {
  background: url("@/static/item-bg-v6.png");
  background-size: 100% 100%;
}

.item-bg-v6 {
  background: url("@/static/item-bg-v7.png");
  background-size: 100% 100%;
}

.value-v0 {
  background-color: #223f2e;
  background-image: url("@/static/value-v1.png");
  background-size: 100% 100%;
}

.value-v1 {
  background-color: #151937;
  background-image: url("@/static/value-v2.png");
  background-size: 100% 100%;
}

.value-v2 {
  background-color: #1d403e;
  background-image: url("@/static/value-v3.png");
  background-size: 100% 100%;
}

.value-v3 {
  background-color: #26112f;
  background-image: url("@/static/value-v4.png");
  background-size: 100% 100%;
}

.value-v4 {
  background-color: #291312;
  background-image: url("@/static/value-v5.png");
  background-size: 100% 100%;
}

.value-v5 {
  background-color: #2b1227;
  background-image: url("@/static/value-v6.png");
  background-size: 100% 100%;
}

.value-v6 {
  background-color: #2a2312;
  background-image: url("@/static/value-v7.png");
  background-size: 100% 100%;
}
.value-v7 {
  background-color: #2a2312;
  background-image: url("@/static/value-v7.png");
  background-size: 100% 100%;
}
.value-v8 {
  background-color: #2a2312;
  background-image: url("@/static/value-v7.png");
  background-size: 100% 100%;
}
.value-v9 {
  background-color: #2a2312;
  background-image: url("@/static/value-v7.png");
  background-size: 100% 100%;
}
</style>
