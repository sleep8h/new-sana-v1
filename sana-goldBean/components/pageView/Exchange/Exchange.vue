<template>
  <view class="exchange-user-box">
    <!-- 用户卡片 -->
    <view class="exchange-card">
      <view class="exchange-user-info">
        <view class="exchange-user-avatar">
          <img :src="cardData.avatar || '../../goldBean/static/pawa_avatar.png'" alt="" />
        </view>
        <view class="exchange-info-text">
          <text class="exchange-weight">{{ cardData.nick || "USERNAME" }}</text>
          <text class="exchange-normal exchange-padding">ID : {{ cardData.pawaId || 0 }}</text>
          <text class="exchange-normal" v-if="true">{{ $t("exCard") }} : {{ cardData.diamond || 0 }}</text>
        </view>
      </view>
    </view>
    <!-- 充值项 -->
    <view class="exchange-recharge">
      <view
        class="exchange-item"
        v-for="(item, index) in beanToDiamonds"
        :key="item.id"
        :class="{ exSelected: selectedIndex === index }"
        @click="selectItem(index, item)"
      >
        <view class="exchange-top">
          <view class="exchange-diamond"></view>
          <view class="exchange-top-text">{{ item.gold }}</view>
          <view class="exchange-extra-number" v-if="item.gold2 > 0">{{
            `${$t("extra")} +${item.gold2 || 0} (${this.formatExtraPercent(item.bili)} %)`
          }}</view>
        </view>
        <view class="exchange-bottom">
          <view class="exchange-bean"></view>
          <view class="exchange-bottom-text">{{ item.diamonds }}</view>
        </view>
      </view>
    </view>
    <!--  -->
    <view class="exchange-btn">
      <!-- 按钮插槽 -->
      <view class="exchange-modal-btn" @click="getModalBtn">
        <slot name="modalBtn"></slot>
      </view>

      <view class="ex-diamond-text">
        {{ $t("surplus") }}:<text class="ex-diamond-font">{{ cardData.goldNum || 0 }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getRequest, postUrlEncoded } from "../../../utils/api.js";

export default {
  name: "Exchange",
  props: {
    cardData: {
      type: Object,
      default: {},
    },
  },
  emits: ["getModalBtn"], // 显式声明 getModalBtn 事件
  data() {
    return {
      selectedIndex: 0, // 默认选中第一个
      cashAmountId: 1,
      gold: 0,
      diamonds: 0,
      beanToDiamonds: uni.getStorageSync("beanToDiamonds") || [],
      // ticket: uni.getStorageSync('ticket'),
      // uid: uni.getStorageSync('uid'),
      // language: uni.getStorageSync('language'),
    };
  },
  mounted() {
    this.getBeansToDiamond();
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
    dirChange() {
      return this.$store.state.dirChange;
    },
  },
  methods: {
    //
    getModalBtn() {
      const params = {
        gold: this.gold,
        diamonds: this.diamonds,
        cashAmountId: this.cashAmountId,
      };
      // console.log(params)
      this.$emit("getModalBtn", params);
    },

    // 金豆换钻石配置项
    getBeansToDiamond() {
      getRequest("h5/diamond/exchange/list", {
        uid: this.uid,
      }).then((res) => {
        if (res.code == 200) {
          this.beanToDiamonds = res.data;
          uni.setStorageSync("beanToDiamonds", this.beanToDiamonds);

          if (this.beanToDiamonds) {
            this.selectItem(0, this.beanToDiamonds[0]);
          }
        }
      });
    },
    formatExtraPercent(amount2) {
      const value = Number(amount2);
      if (Number.isNaN(value)) {
        return 0;
      }
      return Number(((value - 1) * 100).toFixed(0));
    },
    // 获取配置项
    selectItem(index, item) {
      this.selectedIndex = index;
      this.cashAmountId = item.id; //传递id
      this.gold = item.gold; //金豆
      this.diamonds = item.diamonds; //钻石
      // console.log("Selected Item:",this.cashAmountId); // 输出选中项的信息
    },
  },
};
</script>

<style lang="scss">
.exchange-user-box {
  box-sizing: border-box;
  padding: 0.5rem 1rem;
}

.exchange-card {
  width: 100%;
  min-height: 6rem;
  // background: url('../../../static/card.png') no-repeat;
  // background-size: 100% 100%;
  background: linear-gradient(130deg, #ffd262 0, #ff8205 100%);
  box-shadow: 0px 4px 8px rgba(255, 130, 5, 0.38);
  border-radius: 10px;
  box-sizing: border-box;
  padding: 0.5rem 1rem;
  color: #714509;
}

.exchange-user-info {
  width: 100%;
  display: flex;
  align-items: center;
  padding: 0.5rem 0;
}

.exchange-user-avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 2px solid #fff;
}

.exchange-user-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 2rem;
}

.exchange-info-text {
  width: calc(100% - 3rem);
  display: flex;
  flex-direction: column;
  padding: 0 1rem;
  box-sizing: border-box;
}

.exchange-weight {
  width: 100%;
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.exchange-normal {
  font-size: 0.8rem;
}

.exchange-padding {
  padding: 0.3rem 0;
}

.exchange-balance {
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.exchange-recharge {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  padding: 1rem 0.5rem 0.5rem;
}

.exchange-item {
  background-color: #f3f3f3;
  border-radius: 0.5rem;
  text-align: center;
  margin-bottom: 0.8rem;
  box-sizing: border-box;
  border: 0.1rem solid transparent;
}

.exchange-top {
  // padding: 1rem;
  // padding: 0 3px;
  height: 104px;
  background: #fff;
  border-top-right-radius: 0.5rem;
  border-top-left-radius: 0.5rem;
  color: #674f9d;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.exchange-top-text {
  font-size: 1.2rem;
  font-weight: bold;
}

.exchange-extra-number {
  max-width: 94px;
  font-size: 0.625rem;
  color: #333333;
  word-wrap: break-word;
  word-break: break-all;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.exchange-bottom {
  font-size: 0.8rem;
  background: #eeeff4;
  padding: 0.3rem;
  text-align: center;
  border-bottom-right-radius: 0.5rem;
  border-bottom-left-radius: 0.5rem;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.exSelected {
  border: 0.1rem solid #674f9d;
}

/* 按钮 */
.exchange-btn {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin-top: 1rem;
  margin-bottom: 64px;
}

.exchange-btn button {
  display: block;
  width: 100%;
  height: 2.5rem;
  line-height: 2.5rem;
  background: #936aff;
  color: #fff;
  border-radius: 2rem;
  font-size: 1rem;
}

.ex-diamond-text {
  padding-top: 1rem;
  font-size: 0.8rem;
}

.ex-diamond-font {
  font-weight: 600;
  margin-left: 0.5rem;
}

.exchange-diamond {
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
  background: url("../../../static/diamonds@2x.png") no-repeat;
  background-size: 100% 100%;
}

.exchange-bean {
  width: 1rem;
  height: 1rem;
  background: url("../../../static/bean@2x.png") no-repeat;
  background-size: 100% 100%;
  margin: 0 0.2rem;
}

.exchange-tip-box {
  width: 100%;
  height: auto;
  padding: 1rem 0;
}

.exchange-tip-title {
  font-weight: 600;
  font-size: 1.2rem;
}

.exchange-tip-userInfo {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0;
}

.exchange-img {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  margin-right: 1rem;
}

.exchange-img img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.exchange-tip-user-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
}

.exchange-tip-text {
  width: 100%;
  text-align: left;
  word-break: break-word;
}

.exchange-tip-btn {
  width: 100%;
  padding-top: 2rem;
  display: flex;
  align-items: center;
}

.exchange-tip-btn button {
  width: 6.25rem;
  height: 2rem;
  line-height: 2rem;
  border-radius: 1.5625rem;
  font-size: 1rem;
  background: rgba(207, 208, 217, 0.5);
  color: #9fa2b3;
  border: 0;
}

.exchange-tip-btn button:last-child {
  background-color: #836cff;
  color: #fff;
}

.exchange-modal-btn {
  width: 100%;
  // padding: 1rem 0;
}

/* 屏幕宽度大于等于 768px 时应用的样式 */
@media (max-width: 390px) {
  .exchange-top-text {
    font-size: 1rem;
  }
}
</style>
