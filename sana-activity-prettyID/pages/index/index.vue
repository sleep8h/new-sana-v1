<template>
  <view class="home-container">
    <view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
    <view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
      <view class="loading-box" v-if="!isDataLoaded"> {{ $t("load") }} ... </view>
      <view class="safe-contianer">
        <!-- 导航 -->
        <view class="nav-view" v-if="!this.isAppVersionHigher">
          <view class="nav-back" @click="getBack">
            <img v-if="this.language != 'ar'" src="../../static/arrow.png" alt="" />
            <img v-else src="../../static/rightArrow.png" alt="" />
          </view>
          <view class="nav-title">{{ $t("title") }}</view>
        </view>
        <!-- scroll区域 -->
        <view class="scroll-view" :class="!this.isAppVersionHigher ? 'nav-scrollBox' : 'no-nav-box'">
          <!-- 首图 -->
          <view class="backup—content">
            <!--  侧边栏 -->
            <view class="backup-sidebar" @click="getRule">{{ $t("rules") }}</view>
          </view>
          <!-- 用户靓号信息 -->
          <view class="padding-contentBox">
            <view class="info-card-box">
              <view class="info-card-title">{{ $t("infoTitle") }}</view>
              <view class="info-user">
                <view class="info-userImg">
                  <view class="info-user-avatar"></view>
                  <img :src="userData.avatar || '../../activity/prettyID/static/logo.png'" alt="" />
                </view>
                <view class="info-usertext">
                  <view class="user-text-info">{{ $t("userInfo1") }}：{{ userData.erBanNo || "null" }}</view>
                  <view class="user-text-info">
                    <text>{{ $t("title") }}：{{ userData.prettyErbBanNo || "null" }} </text>
                  </view>
                  <view class="user-text-info">
                    <text>{{ $t("expire") }}：</text>
                    <view class="time-box">
                      <CountDown :time="userData.expire || 0" format="DD:HH" />
                    </view>
                  </view>
                  <view class="user-text-info">
                    <text>{{ $t("level") }}：{{ userData.level || "0" }} </text>
                  </view>
                </view>
              </view>
              <view class="info-refresh-btn" @click="openRenewBox(this.userData.prettyErbBanNo)">
                {{ $t("renew") }}
              </view>
            </view>
            <!-- 搜索靓号 -->
            <view class="info-search-box">
              <view class="left-inputbox">
                <view class="search-icon"></view>
                <input
                  class="input-box"
                  v-model="keywords"
                  type="number"
                  :maxlength="6"
                  :placeholder="$t('placeholderText')"
                  placeholder-class="input-placeholder"
                />
                <view class="close-icon" v-if="this.keywords != ''" @click="clearKeyword"></view>
              </view>
              <view class="info-refresh-btn" @click="getSearch">
                {{ $t("search") }}
              </view>
            </view>
            <!--  靓号卡 -->
            <view class="flash-cardBox">
              <!-- 靓号标题 -->
              <view class="flash-card-title">{{ $t("nextTitle") }}</view>
              <view class="flash-card-text"> {{ $t("nextTitle") }} : {{ userData.availableCount || 0 }} </view>
              <!-- 靓号卡选项 -->
              <view class="pretty-cardList">
                <view class="pretty-item" v-for="item in prettyCardList" @click="getCardNo(item)">
                  <text>{{ item }}</text>
                </view>
              </view>
            </view>
            <!-- 财富等级 -->
            <view class="wealth-levelBox">
              <view class="wealth-level-title">{{ $t("column1") }}</view>
              <!-- 表格-->
              <view class="table-box">
                <img src="../../static/table.png" alt="" />
                <!-- <tableExcel :isChange="dirChange"></tableExcel> -->
              </view>
            </view>
            <!-- Content END -->
          </view>
        </view>
        <!-- END -->
      </view>
    </view>
    <view class="safeBottom" :style="{ height: safeBottom + 'px' }"></view>
    <!-- 规则 -->
    <PopupView01 :showPopup="showMask" @close="closeModal">
      <view class="rule-container">
        <view class="rule-title">{{ $t("rules") }}</view>
        <view class="rule-tabContent">
          <view class="rule-tab" :class="activeTab == 'rules' ? 'rule-tab-active' : ''" @click="activeTab = 'rules'">
            {{ $t("rules") }}
          </view>
          <view class="rule-tab" :class="activeTab == 'task' ? 'rule-tab-active' : ''" @click="activeTab = 'task'">
            {{ $t("task") }}
          </view>
        </view>
        <view class="rule-infoContent">
          <view class="rule-box" v-show="activeTab === 'rules'">
            <text>{{ $t("tip1") }}</text>
            <text>{{ $t("tip2") }}</text>
            <text>{{ $t("tip3") }}</text>
            <text>{{ $t("tip4") }}</text>
            <text>{{ $t("tip5") }}</text>
          </view>
          <view class="rule-box" v-show="activeTab === 'task'">
            <text>{{ $t("task1") }}</text>
            <view class="line-box">
              <ProgressLine :now="rechargeItem.value" :total="rechargeItem.taskValue" />
            </view>
            <text>{{ $t("task2") }}</text>
            <view class="line-box">
              <ProgressLine :now="goldItem.value" :total="goldItem.taskValue" />
            </view>
            <text>{{ $t("task3") }}</text>
          </view>
        </view>
        <view class="rule-close" @click="closeModal"></view>
      </view>
    </PopupView01>
    <!-- 续期弹窗 -->
    <PopupView01 :showPopup="isRenew" @close="closeRenewBox">
      <view class="renew-itemBox">
        <view class="popup-text">
          <text class="popup-faqText">{{ RenewID(this.userData.prettyErbBanNo) }}</text>
        </view>
        <view class="popup-buttonBox">
          <view class="info-op-btn info-error" @click="closeRenewBox()">
            {{ $t("cancel") }}
          </view>
          <view class="info-op-btn info-ok" @click="confrimRenew()">
            {{ $t("confrim") }}
          </view>
        </view>
      </view>
    </PopupView01>
    <!-- 选靓号弹窗 (有靓号和有靓号卡)-->
    <PopupView01 :showPopup="isShow" @close="closeCardView">
      <view class="prettyId-container">
        <view class="change-text">{{ $t("changeTip") }}</view>
        <view class="change-info">
          <text>{{ userData.prettyErbBanNo }}</text>
          <view class="change-icon"></view>
          <text>{{ cardNo }}</text>
        </view>
        <view class="popup-buttonBox">
          <view class="info-op-btn info-error" @click="closeCardView">
            {{ $t("cancel") }}
          </view>
          <view class="info-op-btn info-ok" @click="confrimCardNo">
            {{ $t("confrim") }}
          </view>
        </view>
      </view>
    </PopupView01>
    <!-- 选靓号弹窗(没有靓号但有靓号卡) -->
    <PopupView01 :showPopup="isUse" @close="closeUseView">
      <view class="select-prettyId-container">
        <view class="change-text">{{ $t("use") }}</view>
        <view class="use-item">
          <text>{{ cardNo }}</text>
        </view>
        <view class="popup-buttonBox">
          <view class="info-op-btn info-error" @click="closeUseView">
            {{ $t("cancel") }}
          </view>
          <view class="info-op-btn info-ok" @click="confrimUseNo">
            {{ $t("confrim") }}
          </view>
        </view>
      </view>
    </PopupView01>
    <!-- 消息提示框 -->
    <Toast :message="toastMessage" :visible="isToastVisible" :icon="iconType" />
    <!-- 没有靓号&购买靓号 -->
    <PopupView01 :showPopup="isBuy" @close="closeBuyView">
      <view class="no-pretty-container">
        <!-- <view class="change-text">{{$t('nocard')}}</view> -->
        <view class="buy-item">
          <text>{{ cardNo }}</text>
        </view>
        <view class="buy-money"> <view class="diamond-icon"></view> {{ buyCardMoney || 0 }} </view>
        <view class="buy-btn info-ok" @click="confirmBuy">{{ $t("buy") }}</view>
      </view>
    </PopupView01>
  </view>
</template>

<script>
import maskModal from "../../components/maskModal/maskModal.vue";
import tableExcel from "../../components/tableExcel/tableExcel.vue";
import CountDown from "../../components/CountDown/CountDown.vue";
import Toast from "../../components/Toast/Toast.vue";
import PopupView01 from "../../components/PopupView01/PopupView01.vue";
import { getRequest, postUrlEncoded } from "../../utils/api.js";
export default {
  data() {
    return {
      isDataLoaded: false, // 用来控制数据加载状态
      // platform: '', //IOS或Andriod平台
      safeTop: uni.getStorageSync("safeTop") || 0,
      safeBottom: uni.getStorageSync("safeBottom") || 0,
      safeContent: uni.getStorageSync("safeContent") || 0,
      hours: 0, // 倒计时
      minutes: 0,
      seconds: 0,
      intervalId: null,
      showMask: false,
      keywords: "",
      // dirChange: false,
      userData: {
        avatar: "",
        erBanNo: "",
        prettyErbBanNo: "", // 目前的靓号
        availableCount: 0, //可用靓号卡数量
        erbanNoColor: "",
        erbanNoUrl: "",
        expire: 0,
      }, //用户信息
      prettyCardList: [], //靓号卡片
      toastMessage: "",
      isToastVisible: false,
      iconType: 1, //
      //
      isRenew: false, //是否续期
      isShow: false, //靓号弹窗显示
      cardNo: 0,
      activeTab: "rules",
      isBuy: false,
      buyCardMoney: 0,
      rechargeItem: {},
      goldItem: {},
      isUse: false,
    };
  },
  onShow() {
    console.log("onShow");
    this.getUserInfo();
  },
  async mounted() {
    try {
      // await this.getUserInfo()
      await this.getPrettyID("");
      await this.getPurseMoney();
      await this.getRule();
      await this.closeModal();

      this.isDataLoaded = true;
    } catch (error) {
      //TODO handle the exception
      console.error(error);

      this.isDataLoaded = true;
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
    dirChange() {
      return this.$store.state.dirChange;
    },
    platform() {
      return this.$store.state.platform;
    },
    isAppVersionHigher() {
      return this.$store.getters.isAppVersionHigher;
    },
  },
  methods: {
    // 确认（无靓号+有靓号卡）
    confrimUseNo() {
      this.getRenew(this.cardNo);
      this.closeUseView();
    },
    // 关闭弹窗（无靓号+有靓号卡）
    closeUseView() {
      this.isUse = false;
      this.cardNo = 0;
    },
    // 任务进度
    getTask() {
      getRequest("pretty/taskInfo", {
        uid: this.uid,
        ticket: this.ticket,
      }).then((res) => {
        if (res.code == 200) {
          this.rechargeItem = res.data[0];
          this.goldItem = res.data[1];
        }
      });
    },
    // 获取购买靓号金额
    async getPurseMoney() {
      await postUrlEncoded("pretty/purseConf").then((res) => {
        if (res.code == 200) {
          this.buyCardMoney = res.data.goldPrice;
        }
      });
    },
    // 关闭购买靓号弹窗
    closeBuyView() {
      this.isBuy = false;
    },
    //购买靓号
    async confirmBuy() {
      // （金额充足）购买靓号
      if (this.userData.gold > this.buyCardMoney) {
        await postUrlEncoded("pretty/purse", {
          uid: this.uid,
          ticket: this.ticket,
          prettyErBanNo: this.cardNo,
        })
          .then((res) => {
            if (res.code == 200) {
              this.showCustomToast(res.message, 1, 3000);
              this.closeBuyView();
              this.getUserInfo(); //更新购买靓号并续期
            } else {
              this.showCustomToast(res.message, 2, 3000);
            }
          })
          .catch((err) => {
            this.showCustomToast(err.message, 2, 3000);
          });
      } else {
        //(金额不足）跳转移动端

        if (this.platform === "ios") {
          console.log("跳转ios");
          WKWebViewJavascriptBridge.callHandler("goto", {
            page: "1",
          });
        }

        if (this.platform === "android") {
          console.log("跳转安卓");
          WebViewJavascriptBridge.goto("{'page':'1','uid':''}", null);
        }
      }
    },
    // 清除输入栏
    clearKeyword() {
      this.keywords = "";
      this.getPrettyID("");
    },
    // 关闭【续期弹窗】
    closeRenewBox() {
      this.isRenew = false;
    },
    // 打开【续期弹窗】
    openRenewBox(val) {
      if (val === "" || val === null) {
        this.showCustomToast(this.$t("noCardText"), 2, 3000);
        return;
      }

      if (val != "" && this.userData.availableCount == 0) {
        this.isBuy = true;
        this.cardNo = val;
      }

      if (val != "" && this.userData.availableCount != 0) {
        this.isRenew = true;
      }
    },
    //确认【续期】
    confrimRenew() {
      // console.log(this.userData.prettyErbBanNo)
      this.getRenew(this.userData.prettyErbBanNo);
      this.closeRenewBox();
    },
    //国际化文本显示【续期弹窗】
    RenewID(val) {
      return this.$t("refreshText", {
        cardID: val,
      });
    },
    // 续期
    getRenew(val) {
      postUrlEncoded("pretty/useCard", {
        uid: this.uid,
        ticket: this.ticket,
        prettyErBanNo: val,
      }).then((res) => {
        if (res.code == 200) {
          this.showCustomToast(res.data, 1, 3000);
          this.getUserInfo(); //更新卡片
        } else {
          this.showCustomToast(res.message, 2, 3000);
        }
      });
    },
    // 弹窗-显示Toast信息
    showCustomToast(errorText, iconType, duration) {
      this.iconType = iconType;
      this.toastMessage = errorText;
      this.isToastVisible = true;
      setTimeout(() => {
        this.isToastVisible = false;
      }, duration); // 5秒后自动隐藏
    },
    // 搜索靓号
    getSearch() {
      this.getPrettyID(this.keywords);
    },
    // 刷新靓号
    getRefresh() {
      this.getPrettyID(this.keywords);
    },
    // 显示【规则弹窗】
    getRule() {
      this.showMask = true;
      this.getTask();
    },
    // 关闭【规则弹窗】
    closeModal() {
      this.showMask = false;
    },
    // 获取用户信息
    async getUserInfo() {
      await getRequest("pretty/userInfo", {
        uid: this.uid,
        ticket: this.ticket,
      }).then((res) => {
        if (res.code == 200) {
          this.userData = res.data;
        } else {
          uni.showToast({
            title: res.message,
            icon: "error",
          });
        }
      });
    },
    // 搜索靓号卡
    async getPrettyID(val) {
      uni.showLoading({
        title: "Loading...",
      });

      await getRequest("pretty/getPrettyErbanNo", {
        uid: this.uid,
        ticket: this.ticket,
        prefix: val,
      })
        .then((res) => {
          if (res.code == 200) {
            this.prettyCardList = res.data;
          } else {
            this.showCustomToast(res.message, 2, 3000);
          }
          uni.hideLoading();
        })
        .catch((err) => {
          console.error(err);
        });

      uni.hideLoading();
    },
    // 打开【获取靓号弹窗】
    getCardNo(val) {
      const isExit = this.userData.availableCount;

      this.cardNo = val;

      if (isExit == 0) {
        this.isBuy = true;
        return;
      }

      if (isExit != 0 && this.userData.prettyErbBanNo == null) {
        this.isUse = true;
        return;
      }

      this.isShow = true;
    },
    // 国际化文本显示【获取靓号】
    chooseID(cardNo) {
      return this.$t("outTipText", {
        cardID: cardNo,
      });
    },
    //关闭【获取靓号弹窗】
    closeCardView() {
      this.isShow = false;
      this.cardNo = 0;
    },
    // 确认【获取靓号弹窗】
    confrimCardNo() {
      this.getRenew(this.cardNo);
      this.closeCardView();
    },

    // 回退APP端
    getBack() {
      if (this.platform === "android") {
        console.log("执行andriod回退");
        WebViewJavascriptBridge.backToFront(null, null);
      }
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
  .safeTop {
    width: 100%;
  }
  .safeContent {
    width: 100%;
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
    .safe-contianer {
      width: 100%;
      height: 100%;
      position: relative;
    }
    /* 导航 */
    .nav-view {
      width: 100%;
      height: 3rem;
      display: flex;
      align-items: center;
      box-sizing: border-box;
      padding: 0 0.8rem;
      .nav-back {
        width: 1.5rem;
        height: 1.5rem;
        > img {
          width: 100%;
          height: 100%;
        }
      }
      .nav-title {
        width: calc(100vw - 1.5em);
        text-align: center;
        font-size: 1rem;
        font-weight: 600;
      }
    }
    .scroll-view {
      width: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      background: #011a3d;
      margin-bottom: 1rem;
      position: relative;
      .backup—content {
        width: 100%;
        height: 26.25rem;
        background: url("@/static/top.png") no-repeat;
        background-size: 100% 100%;
        position: relative;
        .backup-sidebar {
          min-width: 3.0625rem;
          height: 1.3125rem;
          position: absolute;
          right: 0;
          bottom: 3.9375rem;
          background: url("@/static/rules.png") no-repeat;
          background-size: 100% 100%;
          font-family: MicrosoftYaHei, MicrosoftYaHei;
          font-weight: bold;
          font-size: 12px;
          padding-bottom: 0.1875rem;
          padding-left: 0.1875rem;
          color: #ffe1a2;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
      .padding-contentBox {
        width: 100%;
        box-sizing: border-box;
        position: absolute;
        top: 27.5rem;
        .info-card-box {
          width: 100%;
          height: 20.6875rem;
          background: url("@/static/bg1.png") no-repeat;
          background-size: 100% 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          padding: 5.3125rem 2.5rem 3.25rem 1.8125rem;
          box-sizing: border-box;
          position: relative;
          .info-card-title {
            width: 17.625rem;
            height: 4.375rem;
            background: url("@/static/title.png") no-repeat;
            background-size: 100% 100%;
            position: absolute;
            top: -0.3125rem;
            left: 50%;
            transform: translateX(-50%);
            box-sizing: border-box;
            padding-bottom: 0.3125rem;
            display: flex;
            justify-content: center;
            align-items: center;
            font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;
            font-size: 1.3125rem;
            line-height: 1.3125rem;
            color: #043e93;
          }
          .info-user {
            width: 100%;
            height: 109px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            .info-userImg {
              width: 6.6875rem;
              height: 6.5625rem;
              border-radius: 50%;
              background: url("@/static/avatar.png") no-repeat;
              background-size: 100% 100%;
              display: flex;
              justify-content: center;
              align-items: center;
              position: relative;
              .info-user-avatar {
                position: absolute;
                width: 6.6875rem;
                height: 6.5625rem;
                border-radius: 50%;
                background: url("@/static/avatar.png") no-repeat;
                background-size: 100% 100%;
                z-index: 2;
              }
              > img {
                position: absolute;
                z-index: 1;
                width: 4.5rem;
                height: auto;
                border-radius: 50%;
              }
            }
            .info-usertext {
              width: 11.9375rem;
              height: 6.8125rem;
              background: url("@/static/idBg.png") no-repeat;
              background-size: 100% 100%;
              box-sizing: border-box;
              padding: 1.375rem 0 1.1875rem 0.8125rem;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              align-items: flex-start;
              .user-text-info {
                width: 100%;
                height: 0.9375rem;
                line-height: 0.9375rem;
                font-family: MicrosoftYaHei;
                font-size: 0.875rem;
                color: #ffe1a2;
                text-align: left;
                display: flex;
                justify-content: flex-start;
                align-items: center;
              }
            }
          }
          .info-refresh-btn {
            width: 13.375rem;
            height: 3.875rem;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            font-size: 1.1875rem;
            padding-bottom: 0.3125rem;
            font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;
            color: #ffe1a2;
            background: url("@/static/btn.png") no-repeat;
            background-size: 100% 100%;
            margin-top: 1.5rem;
          }
        }
        .info-search-box {
          width: 100%;
          height: 12.75rem;
          margin-bottom: 0.6875rem;
          background: url("@/static/bg2.png") no-repeat;
          background-size: 100% 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          padding: 3.5rem 3.5625rem 2.375rem;
          box-sizing: border-box;
          .left-inputbox {
            width: 16.375rem;
            height: 2.375rem;
            background: url("@/static/search.png") no-repeat;
            background-size: 100% 100%;
            display: flex;
            justify-content: flex-start;
            align-items: center;
            .search-icon {
              width: 1.25rem;
              height: 1.25rem;
              background: url("@/static/searchBth.png") no-repeat;
              background-size: 100% 100%;
              margin: 0 0.5rem 0 0.4375rem;
            }
            .input-box {
              width: calc(100% - 4.0625rem);
              height: 1.875rem;
              line-height: 1.875rem;
              font-size: 1rem;
              color: #fff;
              font-family: MicrosoftYaHei;
              color: #ffe1a2;
              text-align: left;
            }

            .close-icon {
              width: 1.375rem;
              height: 1.4375rem;
              background: url("@/static/close.png") no-repeat;
              background-size: 100% 100%;
            }
          }
          .info-refresh-btn {
            width: 13.375rem;
            height: 3.875rem;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            font-size: 1.1875rem;
            box-sizing: border-box;
            padding-bottom: 0.3125rem;
            font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;
            color: #ffe1a2;
            background: url("@/static/btn.png") no-repeat;
            background-size: 100% 100%;
            margin-top: 1.5rem;
          }
        }
        .flash-cardBox {
          width: 100%;
          height: 31.3125rem;
          background: url("@/static/bg3.png") no-repeat;
          background-size: 100% 100%;
          padding: 4.0625rem 2rem 0 2.25rem;
          box-sizing: border-box;
          position: relative;
          .flash-card-title {
            width: 17.625rem;
            height: 4.375rem;
            background: url("@/static/title.png") no-repeat;
            background-size: 100% 100%;
            font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;
            position: absolute;
            top: -0.3125rem;
            left: 50%;
            transform: translateX(-50%);
            box-sizing: border-box;
            padding-bottom: 0.3125rem;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 1.3125rem;
            line-height: 1.3125rem;
            color: #043e93;
          }
          .flash-card-text {
            width: 100%;
            height: 2.1875rem;
            line-height: 2.1875rem;
            box-sizing: border-box;
            color: #ffe1a2;
          }
          .pretty-cardList {
            width: 100%;
            height: 21.25rem;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            .pretty-item {
              height: 3.625rem;
              background: url("@/static/number.png") no-repeat;
              background-size: 100% 100%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-family: MicrosoftYaHei, MicrosoftYaHei;
              font-weight: bold;
              font-size: 1.0625rem;
              text {
                color: #212876;
              }
            }
          }
        }
        .wealth-levelBox {
          width: 100%;
          height: 31.25rem;
          background: url("@/static/bg4.png") no-repeat;
          box-sizing: border-box;
          background-size: 100% 100%;
          padding: 5rem 1.875rem 4.125rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          margin-top: 0.4375rem;
          margin-bottom: 1rem;
          position: relative;
          .wealth-level-title {
            width: 17.625rem;
            height: 4.375rem;
            background: url("@/static/title.png") no-repeat;
            background-size: 100% 100%;
            font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;
            position: absolute;
            top: -0.3125rem;
            left: 50%;
            transform: translateX(-50%);
            box-sizing: border-box;
            padding-bottom: 0.3125rem;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 1.3125rem;
            line-height: 1.3125rem;
            color: #043e93;
          }
          .table-box {
            width: 19.6875rem;
            height: 22.0625rem;
            > img {
              // width: 19.6875rem;
              height: 22.0625rem;
            }
          }
        }
      }
    }
    .no-nav-box {
      height: 100%;
    }
    .nav-scrollBox {
      height: calc(100% - 3rem);
    }
  }
  .safeBottom {
    width: 100%;
    position: fixed;
    bottom: 0;
    background: #fff;
  }
  .rule-container {
    width: 20.4375rem;
    height: 26.875rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-sizing: border-box;
    background: url("/static/rules-bg.png") no-repeat;
    background-size: 100% 100%;
    position: relative;
    .rule-title {
      position: absolute;
      top: -5px;
      left: 50%;
      width: 11.4375rem;
      height: 2.8125rem;
      display: flex;
      justify-content: center;
      align-items: center;
      transform: translateX(-50%);
      background: url("/static/rules-title.png") no-repeat;
      background-size: 100% 100%;
      font-family: LogoSCUnboundedSans, system-ui, Avenir, Helvetica, Arial, sans-serif;
      box-sizing: border-box;
      padding-bottom: 0.125rem;
      font-size: 1.3125rem;
      line-height: 1.3125rem;
      color: #043e93;
    }
    .rule-close {
      width: 1.125rem;
      height: 1.125rem;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: -1.125rem;
      background: url("/static/rules-close.png") no-repeat;
      background-size: 100% 100%;
    }
    .rule-tabContent {
      width: 100%;
      height: 1.875rem;
      display: flex;
      justify-content: center;
      align-items: center;
      margin-top: 2.8125rem;
      box-sizing: border-box;
      color: #fff;
      .rule-tab {
        width: 6.375rem;
        height: 1.875rem;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        cursor: pointer;
        transition: all 0.3s ease;
        margin: 0 0.125rem;
        color: #ffe0a2;
        background: url("/static/toast-btn-hide.png") no-repeat;
        background-size: 100% 100%;
      }
      .rule-tab-active {
        background: url("/static/toast-btn-show.png") no-repeat;
        background-size: 100% 100%;
      }
    }
    .rule-infoContent {
      margin-top: 0.3125rem;
      height: 18.75rem;
      overflow-y: auto;
      &::-webkit-scrollbar {
        display: none;
      }
      .rule-box {
        width: 100%;
        box-sizing: border-box;
        padding: 0 2.1875rem;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        text-align: left;
        text {
          margin-bottom: 0.5rem;
          font-size: 0.75rem;
          color: #ffe0a2;
        }
        .line-box {
          margin-bottom: 0.5rem;
        }
      }
    }
  }
  .renew-itemBox {
    width: 19.75rem;
    height: 13.5625rem;
    background: url("/static/toast-bg.png") no-repeat;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    position: relative;
    .popup-text {
      width: 100%;
      height: auto;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      color: #ffe1a2;
      font-size: 0.85rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0 30px;
      .popup-faqText {
        text-align: center;
      }
    }
    .popup-buttonBox {
      margin-top: 0.5rem;
      margin-bottom: 2.5rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0 1.375rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .info-op-btn {
        width: 134px;
        height: 51px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }
      .info-error {
        background: url("/static/toast-cancle.png") no-repeat;
        background-size: 100% 100%;
        color: #ffffff;
      }
      .info-ok {
        background: url("/static/toast-confirm.png") no-repeat;
        background-size: 100% 100%;
        color: #ffe1a2;
      }
    }
  }
  .prettyId-container {
    width: 19.75rem;
    height: 13.5625rem;
    background: url("/static/toast-bg.png") no-repeat;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    position: relative;
    .change-text {
      width: 100%;
      height: auto;
      margin: 0 auto;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      color: #ffe1a2;
      font-size: 0.85rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0 30px;
      .popup-faqText {
        text-align: center;
      }
    }
    .change-info {
      display: flex;
      justify-content: center;
      align-items: center;
      text {
        font-size: 1rem;
        color: #ffe1a2;
        font-weight: 600;
      }
      .change-icon {
        width: 2rem;
        height: 2rem;
        background: url("/static/frame.png") no-repeat;
        background-size: 100% 100%;
        margin: 0 1rem;
      }
    }
    .popup-buttonBox {
      margin-bottom: 2.5rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0 1.375rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .info-op-btn {
        width: 134px;
        height: 51px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }
      .info-error {
        background: url("/static/toast-cancle.png") no-repeat;
        background-size: 100% 100%;
        color: #ffffff;
      }
      .info-ok {
        background: url("/static/toast-confirm.png") no-repeat;
        background-size: 100% 100%;
        color: #ffe1a2;
      }
    }
  }
  .select-prettyId-container {
    width: 19.75rem;
    height: 18.5625rem;
    background: url("/static/toast-bg.png") no-repeat;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    position: relative;
    .change-text {
      width: 100%;
      height: auto;
      margin: 0 auto;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      color: #ffe1a2;
      font-size: 0.85rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0 30px;
      .popup-faqText {
        text-align: center;
      }
    }
    .use-item {
      width: 8.875rem;
      height: 5.125rem;
      background: url("@/static/number.png") no-repeat;
      background-size: 100% 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      font-weight: 600;
      margin: 0.75rem 0;
      text {
        color: #043e93;
      }
    }
    .popup-buttonBox {
      margin-bottom: 3rem;
      width: 100%;
      box-sizing: border-box;
      padding: 0 1.375rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .info-op-btn {
        width: 134px;
        height: 51px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }
      .info-error {
        background: url("/static/toast-cancle.png") no-repeat;
        background-size: 100% 100%;
        color: #ffffff;
      }
      .info-ok {
        background: url("/static/toast-confirm.png") no-repeat;
        background-size: 100% 100%;
        color: #ffe1a2;
      }
    }
  }
  .no-pretty-container {
    width: 19.75rem;
    height: 18.5625rem;
    background: url("/static/toast-bg.png") no-repeat;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    position: relative;
    .buy-item {
      width: 8.875rem;
      height: 5.125rem;
      background: url("@/static/number.png") no-repeat;
      background-size: 100% 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      font-weight: 600;
      margin: 4.625rem 0 0;
      text {
        color: #043e93;
      }
    }
    .buy-money {
      width: 100%;
      margin: 0.5rem 0 0.9375rem;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 1rem;
      color: #ddcead;
      .diamond-icon {
        width: 1.125rem;
        height: 1.125rem;
        margin: 0 0 0;
        box-sizing: border-box;
        background: url("@/static/diamond.png") no-repeat;
        background-size: 100% 100%;
        margin-right: 0.3125rem;
      }
    }
    .buy-btn {
      width: 13.375rem;
      height: 3.875rem;
      color: #ffe1a2;
      background: url("/static/toast-confirm.png") no-repeat;
      background-size: 100% 100%;
      display: flex;
      font-size: 1.5rem;
      justify-content: center;
      align-items: center;
    }
  }
}
</style>
