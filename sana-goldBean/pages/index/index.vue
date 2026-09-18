<template>
  <view class="home-container">
    <view class="Loading-box" v-if="isLoading">
      <view class="loading-spinner"></view>
      <view class="loading-text">{{ $t("loading") }}</view>
    </view>

    <view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
    <!-- Start -->
    <view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
      <!-- Nav  -->
      <view class="nav-div">
        <view class="nav-back" @click="getBack">
          <img v-if="this.language != 'ar'" src="../../static/arrow.png" alt="" />
          <img v-else src="../../static/rightArrow.png" alt="" />
        </view>
        <view class="nav-title">
          <view class="main-title">{{ $t("title") }}</view>
          <view class="nav-detail" @click="getWithdrawPage">
            {{ this.tabPage == "page3" ? $t("withdrawDetail") : "" }}
          </view>
        </view>
      </view>

      <view class="scroll-contentDiv">
        <!-- 其中tabConf:[exchangeConf：true,transferConf:false,withdrawConf:true] -->
        <!-- Tab -->
        <view class="tabContent">
          <view class="tab-item" :class="{ active: tabPage == 'page1' }" @click="switchTab('page1')">{{
            $t("tab1")
          }}</view>
          <view class="tab-item" :class="{ active: tabPage == 'page2' }" @click="switchTab('page2')">{{
            $t("tab2")
          }}</view>
          <view class="tab-item" :class="{ active: tabPage == 'page3' }" @click="switchTab('page3')">{{
            $t("tab3")
          }}</view>
        </view>
        <!-- 切换页Tab-to-Page -->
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
            <Exchange ref="exchangePage" :cardData="userData" @getModalBtn="getTabBtn1">
              <template #modalBtn>
                <view class="tabPage-btn">
                  <button>{{ $t("tab1") }}</button>
                </view>
              </template>
            </Exchange>
          </swiper-item>
          <!-- 转账 -->
          <swiper-item class="tabPage-item">
            <Transfer ref="transferPage" :cardData="userData" @getModalTrBtn="getTabBtn2">
              <template #modalTrBtn>
                <view class="tabPage-btn">
                  <button>{{ $t("tab2") }}</button>
                </view>
              </template>
            </Transfer>
          </swiper-item>
          <!-- 提现 -->
          <swiper-item class="tabPage-item">
            <Withdraw ref="withdrawPage" :cardData="userData" @getModalWtBtn="getWithdraw">
              <template #modalTrBtn>
                <view class="tabPage-btn">
                  <button>{{ $t("wtBtn") }}</button>
                </view>
              </template>
            </Withdraw>
          </swiper-item>
        </swiper>
      </view>
      <!--  -->
    </view>
    <!--  -->
    <view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>

    <Toast :message="toastMessage" :visible="isToastVisible" />
    <!-- 兑换弹窗 -->
    <Modal :showPopup="isExchange" @update:showPopup="isExchange = $event">
      <view class="exchange-tip-box">
        <view class="exchange-tip-title">{{ $t("tip") }}</view>
        <view class="exchange-tip-userInfo">
          <view class="exchange-img">
            <img :src="userData.avatar || '../../../static/pawa_avatar.png'" alt="" />
          </view>
          <view class="exchange-tip-user-info">
            <text>{{ userData.nick }}</text>
            <text>ID：{{ userData.pawaId }}</text>
          </view>
        </view>
        <view class="exchange-tip-text">
          <text>{{ $t("exTip1") }}【{{ diamonds }}】{{ $t("exTip2") }}【{{ gold }}】{{ $t("diamonds") }}？</text>
        </view>
        <view class="exchange-tip-btn">
          <button @click="cancelTranfer">{{ $t("cancelBtn") }}</button>
          <button @click="confirmTranfer">{{ $t("confirmBtn") }}</button>
        </view>
      </view>
    </Modal>
    <!-- 转账弹窗 -->
    <Modal :showPopup="isTransfer" @update:showPopup="isTransfer = $event">
      <view class="exchange-tip-box">
        <view class="exchange-tip-title">{{ $t("tip") }}</view>
        <view class="exchange-tip-userInfo">
          <view class="exchange-img">
            <img :src="trUserData.avatar || '../../../static/pawa_avatar.png'" alt="" />
          </view>
          <view class="exchange-tip-user-info">
            <text>{{ trUserData.nick }}</text>
            <text>ID：{{ trUserData.erBanNo }}</text>
          </view>
        </view>
        <view class="exchange-tip-text">
          <text>{{ $t("trTip4") }}【{{ sumSurpls }}】？</text>
        </view>
        <view class="exchange-tip-btn">
          <button @click="cancelTranfer1">{{ $t("cancelBtn") }}</button>
          <button @click="confirmTranfer1">{{ $t("confirmBtn") }}</button>
        </view>
      </view>
    </Modal>
    <!-- END -->
  </view>
</template>

<script>
import { getRequest, postUrlEncoded } from "../../utils/api.js";
import Exchange from "../../components/pageView/Exchange/Exchange.vue";
import Transfer from "../../components/pageView/Transfer/Transfer.vue";
import Withdraw from "../../components/pageView/Withdraw/Withdraw.vue";
import Modal from "../../components/uniComponent/Modal/Modal.vue";
import Toast from "../../components/uniComponent/Toast/Toast.vue";
export default {
  components: {
    Exchange,
    Transfer,
    Withdraw,
    Modal,
    Toast,
  },
  data() {
    return {
      tabIndex: uni.getStorageSync("tabIndex") || 0, // 当前页索引
      deviceId: uni.getStorageSync("deviceId") || "",
      safeTop: uni.getStorageSync("safeTop") || 0,
      safeBottom: uni.getStorageSync("safeBottom") > 64 ? 64 : uni.getStorageSync("safeBottom") || 0,
      safeContent: uni.getStorageSync("safeContent") || 0,
      tabPage: uni.getStorageSync("tabPage") || "",
      diamondsList: uni.getStorageSync("beanToDiamonds") || [],
      tabConf: uni.getStorageSync("tabConf") || [],
      isShow: false,
      //
      isExchange: false,
      isTransfer: false,
      userData: {},
      gold: 0,
      diamonds: 0,
      cashAmountId: 1,
      isOpenBtn: true,
      trUserData: [],
      toUid: 0,
      sumSurpls: 0,
      amount: "",
      platform: "",
      toastMessage: "",
      isToastVisible: false,
      dropList: [],
      isLoading: true,
    };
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
  created() {
    this.checkPlatform();
  },
  onShow() {
    this.getUserInfo(); // 每次页面显示时更新用户数据
  },
  async mounted() {
    try {
      await Promise.all([this.getTab(), this.loadData(), this.getPayChannel()]);
    } catch (err) {
      console.error("出错了", err);
    } finally {
      this.isLoading = false;
    }
  },
  unmounted() {
    uni.removeStorageSync("uid");
    uni.removeStorageSync("ticket");
  },
  methods: {
    // 获取平台信息
    checkPlatform() {
      // 获取系统信息
      const systemInfo = uni.getSystemInfoSync();
      this.platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'

      if (this.platform === "ios") {
        console.log("ios回退预处理");
        this.tabPage = "";
        window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
      }
    },
    // 跳转到提现记录页面
    getWithdrawPage() {
      uni.navigateTo({
        url: "/pages/withdrawRecord/withdrawRecord",
      });
    },
    // 弹窗-显示Toast信息
    showCustomToast(errorText) {
      this.toastMessage = errorText;
      this.isToastVisible = true;
      setTimeout(() => {
        this.isToastVisible = false;
      }, 4000); // 5秒后自动隐藏
    },
    // 获取提现列表
    getPayChannel() {
      if (this.dropList.length > 0) {
        return;
      }

      getRequest("h5/withdrawal/pay/channel").then((res) => {
        const list = res.data.map((item) => ({
          ...item,
          channelId: item.channelId.toString(),
        }));
        this.dropList = list;
        uni.setStorageSync("dropList", this.dropList);
      });
    },

    // 【兑换】按钮点击事件
    getTabBtn1(event) {
      this.gold = event.gold;
      this.diamonds = event.diamonds;
      this.cashAmountId = event.cashAmountId;
      this.isExchange = true;
    },
    // 【兑换】关闭弹窗
    cancelTranfer() {
      this.isExchange = false;
    },
    // 【兑换】确认执行
    confirmTranfer() {
      this.getChangeDiamond();
      this.cancelTranfer();
    },
    // 【转账】按钮点击事件
    getTabBtn2(event) {
      this.isOpenBtn = event.isOpenBtn;
      if (this.isOpenBtn) {
        this.trUserData = event.trUserData; //转账用户信息
        this.toUid = event.toUid; //
        this.amount = event.amount; //转账树木

        this.sumSurpls = event.sumSurpls;
        this.isTransfer = true;
      } else {
        this.$refs.transferPage.getToastParent();
      }
    },

    // 【转账】关闭弹窗
    cancelTranfer1() {
      this.isTransfer = false;
    },
    // 【转账】确认转账
    confirmTranfer1() {
      this.getChangeBean();
      this.cancelTranfer();
    },
    // 【转账】按钮点击事件
    getTabBtn3(val, type) {
      this.getWithdraw(val, type);
    },
    // 提现
    getWithdraw(cashAmount, type) {
      let agencyId;

      if (type == true) {
        agencyId = "";
      } else {
        if (!this.userData.guildInfoVO) {
          // 用户没用加入公会
          uni.showToast({
            title: this.$t("nojoin"),
          });
          return;
        } else {
          agencyId = this.userData.guildInfoVO.presidentUid;
        }
      }

      postUrlEncoded("h5/withdrawal/cash", {
        cashAmount: Number(cashAmount),
        uid: Number(this.uid),
        ticket: this.ticket,
        useQuota: false,
        presidentUid: agencyId,
      })
        .then((res) => {
          if (res.code == 200) {
            uni.showToast({
              icon: "success",
              title: res.message,
            });

            this.getUserInfo(); //更新用户数据
          } else {
            uni.showToast({
              icon: "error",
              title: res.message,
            });
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },

    // 兑换
    getChangeDiamond() {
      postUrlEncoded("h5/diamond/exchange", {
        uid: Number(this.uid),
        ticket: this.ticket,
        exchangeId: this.cashAmountId,
      }).then((res) => {
        if (res.code == 200) {
          uni.showToast({
            icon: "success",
            title: res.message,
          });
          // this.$refs.exchangePage.getUserInfo()
          this.getUserInfo(); //更新用户数据
        } else {
          this.showCustomToast(res.message);
        }
      });
    },

    // 转账
    async getChangeBean() {
      await postUrlEncoded("h5/diamond/transfer", {
        uid: this.uid,
        ticket: this.ticket,
        toUid: this.toUid,
        amount: this.amount,
      }).then((res) => {
        if (res.code == 200) {
          uni.showToast({
            icon: "success",
            title: res.message,
          });
          this.cancelTranfer1();
          this.$refs.transferPage.clearAll(); //调用子组件清空数据方法
          this.getUserInfo(); //更新用数据
          // this.$refs.transferPage.getUserInfo()
        } else {
          this.showCustomToast(res.message);
          this.cancelTranfer1();
        }
      });
    },
    // 切换tab标签事件
    switchTab(tab) {
      const tabMap = ["page1", "page2", "page3"].filter((page, index) => {
        const confKey = ["exchangeConf", "transferConf", "withdrawConf"][index];
        return this.tabConf[confKey];
      });

      this.tabPage = tab;
      this.tabIndex = tabMap.indexOf(tab);
      uni.setStorageSync("tabPage", this.tabPage);
      uni.setStorageSync("tabIndex", this.tabIndex);
    },
    // 页面切换滑动事件
    onTabChange(event) {
      const tabMap = ["page1", "page2", "page3"].filter((page, index) => {
        const confKey = ["exchangeConf", "transferConf", "withdrawConf"][index];
        return this.tabConf[confKey];
      });

      this.tabIndex = event.detail.current;
      this.tabPage = tabMap[this.tabIndex];

      uni.setStorageSync("tabIndex", this.tabIndex);
    },
    // 安卓返回事件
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
    // 选项开关
    getTab() {
      let devtools = ""; // 在外部声明 devtools 变量

      if (this.platform == "ios") {
        devtools = "ios"; // 在 if 或 else 里修改 devtools 的值
      } else {
        devtools = "";
      }

      getRequest("h5/diamond/conf", {
        os: devtools,
      }).then((res) => {
        if (res.code == 200) {
          this.tabConf = res.data; //
          uni.setStorageSync("tabConf", this.tabConf);
          this.setTabPage(); // 设置第一个key为true的active页面
        }
      });
    },
    // 打开第一个
    getFirstTrueKey() {
      const tabConfKeys = Object.keys(this.tabConf);
      for (let key of tabConfKeys) {
        if (this.tabConf[key] === true) {
          return key; // 返回第一个为 true 的键
        }
      }
      return null; // 如果没有找到，返回 null
    },
    // 活跃tab首项
    setTabPage() {
      if (this.tabPage != "") {
        console.log("不触发");
      } else {
        const firstTrueKey = this.getFirstTrueKey();
        if (firstTrueKey === "exchangeConf") {
          this.tabPage = "page1";
        } else if (firstTrueKey === "transferConf") {
          this.tabPage = "page2";
        } else if (firstTrueKey === "withdrawConf") {
          this.tabPage = "page3";
        }
      }
    },
    // 获取提现用户信息（purse/home）（h5/withdrawal/account/get）
    getUserInfo() {
      getRequest("h5/withdrawal/account/get", {
        uid: Number(this.uid),
        ticket: this.ticket,
      })
        .then((res) => {
          if (res.code == 200) {
            this.userData = res.data;
            uni.setStorageSync("userData", this.userData);
          } else {
            uni.showToast({
              icon: "error",
              title: res.message,
            });
            console.log("用户数据请求", res.message);
          }
        })
        .catch((error) => {
          uni.showToast({
            icon: "exception",
            title: error.message,
          });
          console.log("用户数据请求", res.message);
        });
    },
    // 初始化
    loadData() {
      if (this.language === "ar") {
        document.documentElement.setAttribute("dir", "rtl");
        this.tabPage == "page3";
      } else {
        document.documentElement.removeAttribute("dir");
      }
    },
  },
};
</script>

<style>
.Loading-box {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #201b29;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  color: #fff;
}

.loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 2px solid #fff;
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

.home-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background: #f6f7f9;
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
  min-height: calc(100% - 64px) !important;
  overflow-y: auto;
}

/* 导航 */

.nav-div {
  width: 100%;
  height: 3rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 1rem;
}

.nav-back {
  width: 3rem;
  height: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  /* background: lightblue; */
}

.nav-back img {
  width: 1.5rem;
  height: 1.5rem;
  /* background: pink; */
}

.nav-title {
  width: calc(100% - 2rem);
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.main-title {
  width: calc(100% - 3rem);
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
}

.nav-detail {
  width: 3rem;
  font-size: 0.85rem;
  font-weight: 400;
}

/* 滚动视图 */
.scroll-contentDiv {
  width: 100%;
  height: calc(100% - 3rem);
  overflow-y: auto;
  overflow-x: hidden;
  /* background: pink; */
}

/* tab */
.tabContent {
  width: 100%;
  height: 3rem;
  padding: 0.5rem 0;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  place-items: center;
}

.tab-item {
  color: #9fa2b3;
  font-size: 1rem;
  font-weight: 600;
  /* 必须设置为相对定位，便于使用伪元素定位 */
  position: relative;
  cursor: pointer;
}

.tab-item.active {
  color: #936aff;
  /* 激活状态文字颜色 */
}

.tab-item.active::after {
  content: "";
  position: absolute;
  bottom: -5px;
  /* 设置下划线距离文字的间距 */
  left: 50%;
  transform: translateX(-50%);
  width: 30%;
  /* 下划线宽度 */
  height: 3px;
  /* 下划线高度 */
  background-color: #936aff;
  /* 下划线颜色 */
  border-radius: 2px;
  /* 圆角效果 */
}

/* tab-to-page */
.tabPage {
  width: 100%;
  /* height: 100%;
		min-height: 35rem; */
  height: calc(100% - 3rem);
  box-sizing: border-box;
  padding: 0.5rem 0;
  overflow-y: auto;
  /deep/ .uni-swiper-wrapper {
    overflow-y: auto;
  }
}

.tabPage-item {
  width: 100%;
  height: auto !important;
  /* overflow-y: auto; */
}

.swiper-item {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

/*  */
.test-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.test-title {
  text-align: center;
  font-weight: 600;
  padding: 1rem 0;
}

.test-list-item {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0.5rem 0 0.5rem;
}

.test-list-item label {
  width: 5rem;
  height: 2rem;
  line-height: 2rem;
  background-color: #936aff;
  color: #fff;
  font-weight: 600;
  text-align: center;
}

.test-list-item input {
  width: calc(100% - 4rem);
  height: 2rem;
  box-sizing: border-box;
  padding: 0 0.5rem;
  background: #f6f7f9;
}

.test-btn {
  width: 100%;
  display: flex;
  padding-top: 2rem;
}

.test-btn button {
  width: 5rem;
  height: 2rem;
  line-height: 2rem;
  border: 0;
}

.test-cancel-btn {
  background: #9fa2b3;
  color: #fff;
}

.test-ok-btn {
  background: #936aff;
  color: #fff;
}

.test-has-item {
  display: flex;
}

.test-user-img {
  width: 2rem;
  height: 2rem;
}

.test-user-img img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.test-list-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 1rem;
}

.picker {
  padding: 10px;
  background-color: #f0f0f0;
  border-radius: 5px;
}

.nav-test {
  font-size: 1rem;
  font-weight: 600;
}

.global-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
}

.scroll-view {
  flex: 1;
  /* 占满剩余空间 */
  white-space: nowrap;
  /* 确保子元素水平排列 */
}

.page-scroll {
  display: inline-block;
  width: 100%;
  /* 每个页面占满屏幕宽度 */
  height: 100%;
  overflow: auto;
  box-sizing: border-box;
}

.tabPage-btn {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.tabPage-btn button {
  display: block;
  width: 100%;
  height: 2.5rem;
  line-height: 2.5rem;
  background: #936aff;
  color: #fff;
  border-radius: 2rem;
  font-size: 1rem;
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

/* .tr-open-btn {
		background: #936aff !important;
		color: #fff !important;
		margin: 1rem 0;
	}
	
	.tr-no-btn {
		background: #936aff !important;
		opacity: 0.5 !important;
		color: #fff !important;
	} */
</style>
