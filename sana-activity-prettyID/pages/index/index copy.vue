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
            <!-- 标题 -->
            <view class="backup-titleBox">
              <view class="backup-title">
                <view class="backup-text"></view>
              </view>
            </view>
            <!--  侧边栏 -->
            <view class="backup-sidebar" @click="getRule">{{ $t("rules") }}</view>
          </view>
          <!--  -->
          <view class="padding-contentBox">
            <!-- 用户靓号信息 -->
            <view class="info-card-box">
              <view class="info-userImg">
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
              <view
                class="info-refresh-btn"
                :class="{
                  'right-dirBox': language !== 'ar',
                  'left-dirBox': language === 'ar',
                  'info-ok': userData.prettyErbBanNo,
                  'info-error': !userData.prettyErbBanNo,
                }"
                @click="openRenewBox(this.userData.prettyErbBanNo)"
              >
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
              <view
                class="info-refresh-btn info-ok"
                :class="this.language != 'ar' ? 'right-dirBox' : 'left-dirBox'"
                @click="getSearch"
              >
                {{ $t("search") }}
              </view>
            </view>
            <!--  靓号卡-->
            <view class="flash-cardBox">
              <!-- 靓号标题 -->
              <view class="flash-title-box">
                <view class="flash-left">
                  <view class="flash-left-line"></view>
                  <view class="flash-text">
                    <text>{{ $t("nextTitle") }}</text>
                  </view>
                  <view class="flash-right-line"></view>
                </view>
                <view class="refresh-icon" @click="getRefresh"></view>
              </view>
              <view class="flash-card-text"> {{ $t("nextTitle") }} : {{ userData.availableCount || 0 }} </view>
              <!-- 靓号卡选项 -->
              <view class="pretty-cardList">
                <view class="pretty-item" v-for="item in prettyCardList" @click="getCardNo(item)">
                  <text>{{ item }}</text>
                </view>
              </view>
            </view>
            <!--  -->
            <view class="wealth-levelBox">
              <!-- 财富等级 -->
              <view class="wealth-Title">
                <view class="flash-left-line"></view>
                <view class="flash-text">
                  <text>{{ $t("column1") }}</text>
                </view>
                <view class="flash-right-line"></view>
              </view>
              <!-- 表格-->
              <view class="table-box">
                <tableExcel :isChange="dirChange"></tableExcel>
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
        <view class="rule-close" @click="closeModal"></view>
        <view class="rule-tabContent">
          <view
            class="rule-tab"
            :class="activeTab == 'rules' ? 'rule-active-left' : 'rule-normal-left'"
            @click="activeTab = 'rules'"
          >
            {{ $t("rules") }}
          </view>
          <view
            class="rule-tab"
            :class="activeTab == 'task' ? 'rule-active-right' : 'rule-normal-right'"
            @click="activeTab = 'task'"
          >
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
      </view>
    </PopupView01>
    <!-- 续期弹窗 -->
    <PopupView01 :showPopup="isRenew" @close="closeRenewBox">
      <view class="renew-itemBox">
        <view class="rule-close" @click="closeRenewBox"></view>
        <view class="popup-text">
          <text class="popup-faqText">{{ RenewID(this.userData.prettyErbBanNo) }}</text>
        </view>
        <view class="use-item">
          <text>{{ this.userData.prettyErbBanNo }}</text>
        </view>
      </view>
      <view class="popup-buttonBox">
        <view class="info-op-btn info-error" @click="closeRenewBox()">
          {{ $t("cancel") }}
        </view>
        <view class="info-op-btn info-ok" @click="confrimRenew()">
          {{ $t("confrim") }}
        </view>
      </view>
    </PopupView01>
    <!-- 选靓号弹窗 (有靓号和有靓号卡)-->
    <PopupView01 :showPopup="!isShow" @close="closeCardView">
      <view class="rule-container">
        <view class="rule-close" @click="closeCardView"></view>
        <view class="change-box">
          <view class="change-text">{{ $t("change") }}</view>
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
      </view>
    </PopupView01>
    <!-- 选靓号弹窗(没有靓号但有靓号卡) -->
    <PopupView01 :showPopup="isUse" @close="closeUseView">
      <view class="rule-container">
        <view class="rule-close" @click="closeUseView"></view>
        <view class="change-box">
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
      </view>
    </PopupView01>
    <!-- 消息提示框 -->
    <Toast :message="toastMessage" :visible="isToastVisible" :icon="iconType" />
    <!-- 没有靓号&购买靓号 -->
    <PopupView01 :showPopup="isBuy" @close="closeBuyView">
      <view class="rule-container">
        <view class="rule-close" @click="closeBuyView"></view>
        <view class="buy-box">
          <view class="change-text">{{ $t("nocard") }}</view>
          <view class="buy-item">
            <text>{{ cardNo }}</text>
          </view>

          <view class="buy-money"> <view class="diamond-icon"></view> {{ buyCardMoney || 0 }} </view>

          <view class="buy-btn info-ok" @click="confirmBuy">
            {{ $t("buy") }}
          </view>
        </view>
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
      background: #390506;
      margin-bottom: 1rem;
      position: relative;
      .backup—content {
        width: 100%;
        height: 32rem;
        background: url("@/static/headBg.png") no-repeat;
        background-size: 100% 100%;
        position: relative;
        .backup-titleBox {
          width: 100%;
          position: absolute;
          top: 3rem;
          display: flex;
          align-items: center;
          justify-content: center;
          .backup-title {
            color: #fff;
            width: 80%;
            height: 6rem;
            background: url("@/static/titleOuter.png") no-repeat;
            background-size: 100% 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            .backup-text {
              width: 9rem;
              height: 2.2rem;
              background: url("@/static/titleText.png") no-repeat;
              background-size: 100% 100%;
              position: absolute;
              top: 2.2rem;
            }
          }
        }
        .backup-sidebar {
          min-width: 4.5rem;
          height: 2.2rem;
          background: pink;
          position: absolute;
          right: 0;
          bottom: 8rem;
          background: url("@/static/rules.png") no-repeat;
          background-size: 100% 100%;
          color: #ffd941;
          font-size: 0.85rem;
          font-weight: 600;
          padding-left: 15px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
      .padding-contentBox {
        width: 100%;
        padding: 0.5rem;
        box-sizing: border-box;
        position: absolute;
        top: 25rem;
        .info-card-box {
          width: 100%;
          height: 9rem;
          background: url("@/static/border.png") no-repeat;
          background-size: 100% 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 2rem 1rem 0.5rem;
          box-sizing: border-box;
          position: relative;
          .info-userImg {
            width: 3rem;
            height: 3rem;
            border: 2px solid #ffd941;
            border-radius: 50px;
            > img {
              width: 100%;
              height: 100%;
              border-radius: 50px;
            }
          }
        }
        .info-search-box {
          width: 100%;
          height: 7rem;
          background: url("@/static/border.png") no-repeat;
          background-size: 100% 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 2rem 1rem 0.5rem;
          box-sizing: border-box;
          position: relative;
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
}

.info-usertext {
  width: calc(100% - 3rem);
  padding: 0 0.8rem;
  box-sizing: border-box;
  .user-text-info {
    width: 100%;
    padding: 0.2rem 0;
    color: #ffe1a2;
    font-size: 0.8rem;
    display: flex;
    .time-box {
      color: #ffe1a2;
      font-size: 0.8rem;
    }
  }
}

.info-refresh-btn {
  min-width: 5rem;
  height: 2rem;
  background: pink;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem 0.2rem;
  box-sizing: border-box;
  font-size: 0.85rem;
  position: absolute;
}

.right-dirBox {
  right: 1rem;
}

.left-dirBox {
  left: 1rem;
}

.info-ok {
  background: url("@/static/btn.png") no-repeat;
  background-size: 100% 100%;
  color: #610e00;
}

.info-error {
  background: url("@/static/cancel-btn.png") no-repeat;
  background-size: 100% 100%;
  color: #fff;
}

/*  */

.left-inputbox {
  width: calc(100% - 6rem);
  height: 2.5rem;
  /* background: pink; */
  border: 2px solid #ffb039;
  padding: 0 0.5rem;
  border-radius: 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.search-icon {
  width: 1.5rem;
  height: 1.5rem;
  background: url("@/static/search-icon.png") no-repeat;
  background-size: 100% 100%;
}

.close-icon {
  width: 1.5rem;
  height: 1.5rem;
  background: url("@/static/close-icon.png") no-repeat;
  background-size: 100% 100%;
}

.input-box {
  width: calc(100% - 3rem);
  height: 1.5rem;
  padding: 0 0.5rem;
  font-size: 1rem;
  color: #fff;
}

.input-placeholder {
  color: #fff;
  font-size: 0.85rem;
}

/*  */
.flash-cardBox {
  width: 100%;
  min-height: 32rem;
  background: url("@/static/numberBox.png") no-repeat;
  background-size: 100% 100%;
  padding: 1rem;
  box-sizing: border-box;
  position: relative;
}

.flash-title-box {
  width: 100%;
  height: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  /* background: pink; */
}

.flash-text {
  width: calc(100% - 8rem);
  height: 1.5rem;
  text-align: center;
  font-size: 1.1rem;
  font-weight: 600;
}

.flash-card-text {
  color: #ffe1a2;
  padding-bottom: 0.5rem;
}

.flash-text text {
  background: linear-gradient(0deg, #ff9b00 0%, #ffd14e 100%);
  -webkit-background-clip: text;
  /* 将背景裁剪为文字形状 */
  -webkit-text-fill-color: transparent;
  /* 透明文字填充颜色 */
}

.flash-left {
  width: calc(100% - 2rem);
  display: flex;
  justify-content: center;
  align-items: center;
}

.flash-left-line {
  width: 4rem;
  height: 3px;
  background: url("@/static/leftLine.png") no-repeat;
  background-size: 100% 100%;
  /* background: pink; */
}

.flash-right-line {
  width: 4rem;
  height: 3px;
  background: url("@/static/rightLine.png") no-repeat;
  background-size: 100% 100%;
  /* background: pink; */
}

.refresh-icon {
  width: 1.5rem;
  height: 1.5rem;
  background: url("@/static/refresh.png") no-repeat;
  background-size: 100% 100%;
  /* position: absolute; */
  /* top: 2.2rem;
		right: 1rem; */
}

.pretty-cardList {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.pretty-item {
  height: 4rem;
  background: url("@/static/card.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 600;
}

.pretty-item text {
  color: #9c0c14;
}

/*  */
.wealth-levelBox {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-bottom: 1rem;
}

.wealth-Title {
  width: calc(100% - 2rem);
  display: flex;
  justify-content: center;
  align-items: center;
  /* background: pink; */
  padding: 1rem;
  box-sizing: border-box;
}

.table-box {
  width: 100%;
  min-height: 30rem;
  color: #d4c6a7;
}

.popup-title {
  width: 100%;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
}

.popup-text {
  width: 100%;
  height: auto;
  margin-top: 2.5rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  color: #fff;
  font-size: 0.85rem;
}

.popup-buttonBox {
  width: 100%;
  padding: 1rem 0;
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.popup-faqText {
  text-align: left;
}

.info-op-btn {
  min-width: 8rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem 0.2rem;
  box-sizing: border-box;
  font-size: 1rem;
}

/*  */

.rule-container {
  width: 100%;
  height: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0 1rem;
  box-sizing: border-box;
  position: relative;
}

.rule-close {
  width: 2rem;
  height: 2rem;
  position: absolute;
  right: -0.5rem;
  top: 0.5rem;
  background: url("/static/close@2x.png") no-repeat;
  background-size: 100% 100%;
}

.rule-tabContent {
  width: 80%;
  height: 2.2rem;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 2rem;
  /* border: 2px solid #dfaf5c; */
  box-sizing: border-box;
  color: #fff;
}

.rule-tab {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  cursor: pointer;
  transition: all 0.3s ease;
}

.rule-active-left {
  background: #dfaf5c;
  border-radius: 10px 0 0 10px;
}

.rule-normal-left {
  background: none;
  border: 2px solid #dfaf5c;
  border-right: 0;
  border-radius: 10px 0 0 10px;
}

.rule-normal-right {
  /* background: none; */
  border: 2px solid #dfaf5c;
  border-radius: 0 10px 10px 0;
  border-left: 0;
}

.rule-active-right {
  background: #dfaf5c;
  border-radius: 0 10px 10px 0;
}

/*  */
.rule-box {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  text-align: left;
}

.rule-box text {
  margin-bottom: 0.8rem;
  font-size: 0.9rem;
  color: #ffe0a2;
}

.rule-infoContent {
  margin-top: 1rem;
  min-height: 24rem;
}

.line-box {
  margin-bottom: 0.5rem;
}

/*  */
.buy-box {
  width: 100%;
  min-height: 15rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 1rem;
}

.buy-item {
  width: 10rem;
  height: 5rem;
  background: url("@/static/card.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 600;
  margin-top: 1rem;
}

.buy-item text {
  color: #9c0c14;
}

.buy-money {
  width: 100%;
  margin: 0.5rem 0 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1rem;
  color: #ddcead;
}

.diamond-icon {
  width: 1.5rem;
  height: 2rem;
  margin: 0 0.5rem;
  box-sizing: border-box;
  background: url("@/static/diamonds.png") no-repeat;
  background-size: 100% 100%;
}

.buy-btn {
  min-width: 8rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem 0.2rem;
  box-sizing: border-box;
  font-size: 1rem;
}

.change-box {
  width: 100%;
  min-height: 12rem;
  padding: 1.5rem 0 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.change-info {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 1rem 0;
}

.change-icon {
  width: 4rem;
  height: 2.5rem;
  background: url("/static/change@2x.png") no-repeat;
  background-size: 100% 100%;
  margin: 0 1rem;
}

.change-info text {
  font-size: 1rem;
  color: #ffe1a2;
  font-weight: 600;
}

.change-text {
  color: #ffe1a2;
  font-size: 0.85rem;
  text-align: left;
  margin-top: 1rem;
}

.renew-itemBox {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.use-item {
  width: 10rem;
  height: 5rem;
  background: url("@/static/card.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 1rem 0;
}

.use-item text {
  color: #9c0c14;
}
</style>
