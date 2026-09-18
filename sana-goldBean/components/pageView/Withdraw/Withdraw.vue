<template>
  <view>
    <view class="withdraw-user-box">
      <!-- 用户卡片 -->
      <view class="withdraw-card">
        <view class="card-item" v-if="withdrawType">
          <view class="user-info">
            <view class="user-avatar">
              <img :src="cardData.avatar || '../../goldBean/static/pawa_avatar.png'" alt="" />
            </view>
            <view class="user-info-text">
              <text class="username-weight">{{ cardData.nick || "USERNAME" }}</text>
              <text class="id-normal">ID : {{ cardData.pawaId || 0 }}</text>
            </view>
          </view>
          <view class="user-balance">
            <text>{{ $t("exCard") }} : </text>
            <text class="diamond-weight">{{ cardData.diamond || 0 }} ≈ ${{ cardData.desc || 0 }}</text>
          </view>
          <view class="user-isbind">
            {{ $t("wtCard") }} :
            <text v-if="!cardData.cardNo" @click="yetBound('0')">{{ $t("isBind") }} &gt; </text>
            <text v-else @click="yetBound('1')">{{ cardData.cardNo }} &gt;</text>
          </view>
        </view>
        <view class="card-item" v-else>
          <view class="user-info">
            <view class="user-avatar">
              <img :src="cardData.guildInfoVO.avatar || '../../goldBean/static/pawa_avatar.png'" alt="" />
            </view>
            <view class="user-info-text">
              <text class="username-weight">{{ cardData.guildInfoVO.nick || "GuildName" }}</text>
              <text class="id-normal">ID : {{ cardData.guildInfoVO.erbanNo || 0 }}</text>
            </view>
          </view>
          <view class="user-balance">
            <text>{{ $t("exCard") }} : </text>
            <text class="diamond-weight">{{ cardData.diamond || 0 }} ≈ ${{ cardData.desc || 0 }}</text>
          </view>
          <view class="user-isbind">
            {{ $t("wtCard") }} :
            <text>{{ !cardData.guildAccountInfo ? $t("isBind") : cardData.guildAccountInfo.cardNo }} </text>
            <!-- <text v-else>{{cardData.guildAccountInfo.cardNo}}</text> -->
          </view>
        </view>
        <view
          class="withdraw-change"
          :class="this.language != 'ar' ? 'with-right' : 'with-left'"
          @click="changeWithdrawType"
        >
          <view class="withdraw-icon"></view>
          <view class="withdraw-text">{{ withdrawType ? $t("withdraw1") : $t("withdraw2") }}</view>
        </view>
      </view>
      <!--  -->
      <view class="withdraw-alert" v-if="!withdrawType">* {{ $t("withdrawtext") }}</view>
      <!-- 充值项 -->
      <view class="withdraw-recharge" v-if="this.beanToUSDlist">
        <view
          class="recharge-item"
          v-for="(item, index) in beanToUSDlist"
          :key="item.amount"
          :class="{ selected: selectedIndex === index }"
          @click="selectItem(index, item)"
        >
          <view class="recharge-top">
            <view class="recharge-top-text">${{ item.amount }}</view>
          </view>
          <!-- {{item.beans}} {{$t('beans')}} -->
          <view class="recharge-bottom">
            <view class="recharge-bean"></view>
            <view class="recharge-bottom-text">{{ item.beans }}</view>
          </view>
        </view>
      </view>
      <!-- 提现按钮 -->
      <view class="withdraw-btn">
        <!-- <button @click="getWithdraw">{{$t('wtBtn')}}</button> -->
        <view class="withdraw-modal-btn" @click="getModalWtBtn">
          <slot name="modalTrBtn"></slot>
        </view>
        <view class="ex-diamond-text">
          {{ $t("surplus") }}:<text class="ex-diamond-font">{{ cardData.goldNum || 0 }}</text>
        </view>
        <view class="withdraw-tips">
          <text>{{ $t("wiTip1") }}</text>
          <text>{{ $t("wiTip2") }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getRequest, postUrlEncoded } from "../../../utils/api.js";

export default {
  name: "Withdraw",
  props: {
    cardData: {
      type: Object,
      default: {},
    },
  },
  emits: ["getModalWtBtn"],
  data() {
    return {
      selectedIndex: 0, // 默认选中第一个
      cashAmount: 0,
      beanToUSDlist: uni.getStorageSync("beanToUSDlist") || [],
      withdrawType: true,
    };
  },
  mounted() {
    this.getBeansUSD();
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
    changeWithdrawType() {
      if (this.cardData.guildInfoVO) {
        this.withdrawType = !this.withdrawType;
      }

      if (!this.cardData.guildAccountInfo) {
        uni.showToast({
          title: this.$t("withalert2"),
          icon: "error",
        });
        return;
      }
    },
    // 提现金额传递父组件
    getModalWtBtn() {
      this.$emit("getModalWtBtn", this.cashAmount, this.withdrawType);
    },
    // 跳转提现账户详情页面
    yetBound(val) {
      uni.navigateTo({
        url: `/pages/tranferInto/tranferInto?val=${val}`,
      });
    },
    // 获取选项
    selectItem(index, item) {
      this.selectedIndex = index;
      this.cashAmount = item.amount;
    },
    // 获取提现金额列表
    async getBeansUSD() {
      await getRequest("h5/withdrawal/list").then((res) => {
        if (res.code == 200) {
          this.beanToUSDlist = res.data;
          uni.setStorageSync("beanToUSDlist", this.beanToUSDlist);
          if (this.beanToUSDlist) {
            this.selectItem(0, this.beanToUSDlist[0]);
          }
        }
      });
    },
  },
};
</script>

<style lang="scss">
.withdraw-user-box {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.5rem 1rem;
}

.withdraw-card {
  width: 100%;
  min-height: 9.5rem;
  background: linear-gradient(130deg, #ffd262 0, #ff8205 100%);
  box-shadow: 0px 4px 8px rgba(255, 130, 5, 0.38);
  border-radius: 10px;
  box-sizing: border-box;
  padding: 1rem 1.2rem;
  color: #714509;
  position: relative;
}

.withdraw-change {
  min-width: 4rem;
  height: 2rem;
  position: absolute;
  top: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.8rem;
  border-radius: 1rem;
  background: linear-gradient(to bottom, #ffdbad 0%, #fff5e8 100%);
}

.with-left {
  left: 1rem;
}

.with-right {
  right: 1rem;
}

.withdraw-icon {
  width: 1.5rem;
  height: 1.5rem;
  background: url("@/static/withdraw-icon@2x.png") no-repeat;
  background-size: 100% 100%;
}

.withdraw-text {
  padding: 0 0.25rem;
  color: #ff8205;
  font-size: 0.75rem;
}

.user-info {
  display: flex;
  align-items: center;
  padding: 0.5rem 0;
}

.user-avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 2px solid #fff;
}

.wiImg-right {
  margin-right: 1rem;
}

.wiImg-left {
  margin-left: 1rem;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.user-info-text {
  width: calc(100% - 3rem);
  display: flex;
  flex-direction: column;
  padding: 0 1rem;
  box-sizing: border-box;
}

.username-weight {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  max-width: 8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.diamond-weight {
  font-weight: 600;
}

.id-normal {
  font-size: 0.8rem;
}

.user-balance {
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.user-isbind {
  width: 100%;
  font-size: 0.85rem;
  white-space: nowrap;
}

.withdraw-alert {
  width: 100%;
  padding: 0.8rem 0.25rem 0;
  box-sizing: border-box;
  font-size: 0.7rem;
  text-align: left;
  color: #e44d45;
}

.withdraw-recharge {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  /* 每行显示3个 */
  gap: 0.5rem;
  /* 设置每个网格项之间的间距 */
  padding: 1rem 0.5rem 0.5rem;
}

.recharge-item {
  background-color: #f3f3f3;
  border-radius: 0.5rem;
  text-align: center;
  margin-bottom: 0.8rem;
  box-sizing: border-box;
}

.recharge-top {
  font-size: 1.4em;
  font-weight: bold;
  padding: 1rem;
  background: #fff;
  border-top-right-radius: 0.5rem;
  border-top-left-radius: 0.5rem;
  color: #674f9d;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.recharge-top-text {
  width: 100%;
  height: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.recharge-bottom {
  font-size: 0.8rem;
  background: #eeeff4;
  padding: 0.3rem;
  text-align: center;
  border-bottom-right-radius: 0.5rem;
  border-bottom-left-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.recharge-bean {
  width: 1rem;
  height: 1rem;
  background: url("../../../static/bean@2x.png") no-repeat;
  background-size: 100% 100%;
  margin: 0 0.2rem;
}

.selected {
  border: 0.1rem solid #674f9d;
}

/* 按钮 */
.withdraw-btn {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding-top: 1rem;
  margin-bottom: 64px;
}

.withdraw-modal-btn {
  width: 100%;
}

.withdraw-btn button {
  display: block;
  width: 100%;
  height: 2.5rem;
  line-height: 2.5rem;
  background: #936aff;
  color: #fff;
  border-radius: 2rem;
  font-size: 1rem;
}

.withdraw-tips {
  display: flex;
  flex-direction: column;
  margin-top: 1rem;
  font-size: 0.8rem;
}

.withdraw-tips text {
  padding: 0.2rem 0;
  word-break: break-word;
}

.ex-diamond-text {
  padding-top: 1rem;
  font-size: 0.8rem;
}

.ex-diamond-font {
  font-weight: 600;
  margin-left: 0.5rem;
}
</style>
