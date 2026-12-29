<template>
  <div class="main-container">
    <div class="main-topup-box"></div>
    <div class="main-contain-box">
      <div class="nav-div-home">
        <div :class="['left', this.language != 'ar' ? 'left-icon' : 'right-icon']" @click="getBack"></div>
        <div class="center">{{ $t("title") }}</div>
        <div class="right" @click="uni.navigateTo({ url: '/pages/list/anchor' })"></div>
      </div>

      <div class="guild-content">
        <!-- 公会长信息 -->
        <div class="guild-mainInfo">
          <div class="guild-cover" @click="uploadImgCard('cover')">
            <img :src="list.coverPicUrl || list.masterAvatar || defaultSana" alt="" />
          </div>
          <div class="guild-info">
            <div class="guild-id">{{ $t("agencyId") }}：{{ list.guildId || 0 }}</div>
            <div class="guild-name">
              {{ $t("guildName") }}：{{ list.guildName || "null" }}
              <div class="guild-eidt" @click="openGuildName"></div>
            </div>
          </div>
        </div>
        <!-- 公会副信息 -->
        <div class="guild-levelInfo">
          <div class="bean-box">
            <div class="bean-info">
              <p class="bean-num">{{ thousandsFormat(list.totalGemIncome) || "0" }}</p>
              <p class="bean-text">{{ $t("beans") }}</p>
            </div>
            <div class="ratio-text">{{ $t("ratio") }}：</div>
            <div class="ratio-usd">
              <span>{{ list.currentGearRatio * 100 || 0 }}% </span>
              <span class="ratio-dollar">{{ thousandsFormat(list.currentIncomeDollar) || "0" }}USD</span>
            </div>
          </div>
          <div class="progress-div">
            <div class="data-div">
              <div class="data-text" v-html="highlightText"></div>
              <div class="away-text">{{ list?.nextLevelGearRatio * 100 || 0 }} %</div>
            </div>
            <div class="progressInfo-div">
              <div class="progress-active" :style="{ width: list?.nextLevelGearRatio * 100 + '%' }"></div>
            </div>
          </div>
          <div class="bottom-bean">
            <div class="count-down-label">{{ $t("pageItemName") }}：</div>
            <div class="count-down-text">
              <CountDown :time="list.guildContributionWeekTaskEndTime || 0" format="DD:HH:MM" color="#F4D688" />
            </div>
          </div>
          <div :class="['decorate-box', this.language != 'ar' ? 'decorate-box-right' : 'decorate-box-left']"></div>
        </div>
        <!-- total data -->
        <div class="total-box">
          <div class="total-label">Total data</div>
          <div class="pannel-content">
            <div class="panel-div total-v1">
              <p class="font-text">{{ thousandsFormat(list.totalGemIncome) || 0 }} {{ $t("beans") }}</p>
              <p class="pannel-label">{{ $t("thisWeek") }}</p>
            </div>
            <div class="panel-div total-v2">
              <p class="font-text">{{ thousandsFormat(list.lastWeekMemberGemIncome) || 0 }} {{ $t("beans") }}</p>
              <p class="pannel-label">{{ $t("lastWeek") }}</p>
            </div>
            <div class="panel-div total-v3" @click="getMemberListPage">
              <p class="font-text">
                {{ thousandsFormat(list.memberCount) || 0 }}/{{ thousandsFormat(list.memberCountMax) || 0 }}
              </p>
              <p class="pannel-label">{{ $t("member") }}</p>
            </div>
          </div>
        </div>
        <!--  -->
        <div class="list-box">
          <div class="list-itemBox" v-for="(item, index) in listItems" :key="item.key" @click="item.action">
            <div class="list-icon">
              <img :src="item.icon" alt="" />
            </div>
            <div class="list-item-name">{{ $t(item.label) }}</div>
          </div>
        </div>
        <!--  -->
      </div>
    </div>
    <!--  -->
    <!-- 修改工会名称 -->
    <PopupView01 :showPopup="showGuildName" @close="closeGuildPop">
      <div class="popup-title">
        {{ $t("addPopTitle1") }}
      </div>
      <div class="popup-text">
        <div class="label-name">
          {{ $t("guildName") }}
        </div>
        <div class="popup-input">
          <input type="text" v-model="guildNameVal" auto-focus="true" />
        </div>
      </div>
      <div class="popup-actions">
        <button @click="updateGuildName">{{ $t("update") }}</button>
      </div>
    </PopupView01>
    <!-- showPenaltyPopup -->
    <PopupView01 :showPopup="showPenalty" @close="closePenaltyPop">
      <div class="popup-title">
        {{ $t("tips") }}
      </div>
      <div class="popup-text">
        <text class="popup-faqText">{{ $t("outTip") }}</text>
        <view class="radio-list">
          <radio-group @change="radioChange">
            <label class="radio-color" v-for="(item, index) in penaltyList" :key="item.diamonds">
              <view>
                <radio color="#9469fe" :value="item.diamonds" :checked="item.check" />
              </view>
              <view>{{ thousandsFormat(item.diamonds) }}</view>
            </label>
          </radio-group>
        </view>
        <view class="alert-text" v-if="false">
          <view class="alert-icon"></view>
          <view class="alert-faq">
            {{ $t("alertGuild") }}
          </view>
        </view>
      </div>
      <div class="popup-buttonBox">
        <button class="cancelBtn" @click="closePenaltyPop">{{ $t("cancelText") }}</button>
        <button class="confirmBtn" @click="getPenalty">{{ $t("confirmText") }}</button>
      </div>
    </PopupView01>
    <!-- 添加成员弹窗  -->
    <div v-if="showPopup" class="popup-overlay" @click="closePopup">
      <div class="popup-content" @click.stop>
        <div class="pop-tips" @click="openPicPopup">
          <img src="/static/icon/yiwen.png" alt="" />
        </div>
        <div class="popup-title">
          {{ $t("addPopTitle") }}
        </div>
        <div class="popup-text">
          <div class="label-name">
            {{ $t("inviteCode") }}
          </div>
          <div class="popup-input">
            <input type="text" v-model="guildInviteCode" auto-focus="true" />
          </div>
        </div>
        <div class="popup-actions">
          <button @click="confrim">{{ $t("confirm") }}</button>
        </div>
      </div>
    </div>
    <!-- 图片弹窗  -->
    <div v-if="picPopup" class="popup-overlay" @click="closePicPopup">
      <div class="popup-content-tip" @click.stop>
        <div class="popup-cancel" @click="closePicPopup">
          <div class="popup-cancel-icon">
            <img src="/static/icon/cancel@2x.png" alt="" />
          </div>
        </div>

        <div class="popup-img-list">
          <text class="img-list-title">{{ $t("picTipTitle") }}</text>
          <text>{{ $t("picTip1") }}</text>
          <text>{{ $t("picTip2") }}</text>
          <text>{{ $t("picTip3") }}</text>
          <text>{{ $t("picTip4") }}</text>
          <text>{{ $t("picTip5") }}</text>

          <text>{{ $t("picTip6") }}</text>
          <div>
            <img src="/static/icon/id-tip.png" v-if="this.language != 'ar'" alt="" />
            <img src="/static/icon/ar-tip.png" v-else alt="" />
          </div>
          <text>{{ $t("picTip7") }}</text>
          <div>
            <img src="/static/icon/code-tip.png" v-if="this.language != 'ar'" alt="" />
            <img src="/static/icon/code-tip-ar.png" v-else alt="" />
          </div>
        </div>
      </div>
    </div>
    <!-- 添加子公会 -->
    <div v-if="showSubInvite" class="popup-overlay" @click="cancelInviteSub">
      <div class="popup-content" @click.stop>
        <div class="popup-textBox">
          <div class="label-name">{{ $t("subInviteText") }}</div>
          <div class="popup-input">
            <input type="text" v-model="subInviteCode" @input="handleSubInviteInput" auto-focus="true" />
          </div>
        </div>
        <div class="popup-actionBox">
          <button class="cancel-btn" @click="cancelInviteSub">{{ $t("cancel") }}</button>
          <button class="sure-btn" @click="inviteSubGuild">{{ $t("confirm") }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { postUrlEncoded, getRequest } from "../../utils/api.js";
import PopupView01 from "../../components/PopupView01/PopupView01.vue";
import CountDown from "../../components/CountDown/CountDown.vue";
import { thousandsFormat } from "../../utils/common.js";
import { computed } from "vue";
export default {
  components: {
    PopupView01,
    CountDown,
  },
  data() {
    return {
      defaultSana: "http://apitest.makilive.com/asset/image/sana_icon.png",
      listItems: [
        {
          key: "cycleReward",
          icon: "../../agent/static/guild/main/icon/Weekly-bonus@2x.png",
          label: "pageTitle1",
          action: () => this.navigateTo("/pages/list/cycleReward/cycleReward"),
        },
        {
          key: "member",
          icon: "../../agent/static/guild/main/icon/Member-income@2x.png",
          label: "memberIncome",
          action: () => this.navigateTo("/pages/list/meberIncome/meberIncome"),
        },
        {
          key: "invite",
          icon: "../../agent/static/guild/main/icon/Invite-members@2x.png",
          label: "inviteMember",
          action: () => this.showInvitePopup(),
        },
        {
          key: "manager",
          icon: "../../agent/static/guild/main/icon/Apple-management@2x.png",
          label: "Manger",
          action: () => this.navigateTo("/pages/list/applyManage/applyManage"),
        },
        {
          key: "Penalty",
          icon: "../../agent/static/guild/main/icon/Guild-quitting-penalty@2x.png",
          label: "pageTitle2",
          action: () => this.showPenaltyPopup(),
        },
        {
          key: "income",
          icon: "../../agent/static/guild/main/icon/Income-rewards@2x.png",
          label: "incomeReward",
          action: () => this.navigateTo("/pages/list/incomeReward/incomeReward"),
        },
        {
          key: "withdraw",
          icon: "../../agent/static/guild/main/icon/Agency-withdrawal@2x.png",
          label: "withdraw",
          action: () => this.navigateTo("/pages/list/withdrawRecord/withdrawRecord"),
        },

        // {
        // 	key:'subIncome',
        // 	icon: '../../agent/static/guild/main/icon/Sub-guild-income@2x.png',
        // 	label: 'subIncome',
        // 	action: () => this.navigateTo('/pages/list/subIncome/subIncome'),
        // },
        // {
        // 	key:'subInvite',
        // 	icon: '../../agent/static/guild/main/icon/Invite-sub-guild@2x.png',
        // 	label: 'subInvite',
        // 	action: () => {this.showSubInvite = true;},
        // }
      ],
      list: {},
      guildId: 0,
      showPopup: false,
      picPopup: false,
      showPenalty: false,
      picTip: "",
      showGuildName: false,
      guildNameVal: "",
      count: 0,
      dirChange: false,
      interval: null,
      penaltyList: {},
      current: 0,
      cost: 0, //罚金
      showSubInvite: false,
      subInviteCode: "", //子公会创建邀请码
      guildInviteCode: "", //好友邀请码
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
    appVersion() {
      return this.$store.state.appVersion;
    },
    highlightText() {
      // 检查数据是否存在
      if (!this.list || this.list.nextLevelValue === undefined || this.list.nextLevelValue === null) {
        return this.$t("levelText", { gold: "0" }); // 提供默认值
      }

      const gold = `<span class="highlight-number" style="color:#F4D688;font-weight:bold;">${thousandsFormat(this.list.nextLevelValue) || 0}</span>`;
      const result = this.$t("levelText", { gold });
      return result;
    },
    platform() {
      return this.$store.state.platform;
    },
  },
  created() {},
  async mounted() {
    await this.getCheckGuild();
    await this.getSumCount();
    window.getBaseImg = this.getBaseImg.bind(this);
    this.checkPlatform();
  },
  beforeUnmount() {
    delete window.getBaseImg;
  },
  methods: {
    thousandsFormat: thousandsFormat,
    async getCheckGuild() {
      await postUrlEncoded("guild/getMyGuildDetail", {
        uid: this.uid,
        ticket: this.ticket,
      }).then((res) => {
        this.list = res.data || [];
        uni.setStorageSync("list", this.list);
        this.getQuitCostList(); //获取罚金列表
      });
    },
    // 关闭弹窗
    closePopup() {
      this.showPopup = false;
    },
    // 关闭邀请码操作提示
    closePicPopup() {
      this.picPopup = false;
    },
    // 打开邀请码操作提示
    openPicPopup() {
      this.picPopup = true;
    },
    // 确认
    confrim() {
      postUrlEncoded("guild/join/invite", {
        uid: this.uid,
        ticket: this.ticket,
        guildInviteCode: this.guildInviteCode,
      })
        .then((res) => {
          if (res.code == 200) {
            this.guildInviteCode = "";
            uni.showToast({
              icon: "success",
              title: res.message,
            });

            this.closePopup();
          } else {
            uni.showToast({
              icon: "error",
              title: res.message,
            });
          }
        })
        .catch((error) => {
          uni.showToast({
            icon: "exception",
            title: error.message,
          });
        });
    },
    // 成员管理页面
    getMemberListPage() {
      uni.navigateTo({
        url: "/pages/list/memberManage/memberManage",
      });
    },
    // 获取申请总人数
    getSumCount() {
      getRequest("guild/guildCounts", {
        uid: this.uid,
        ticket: this.ticket,
      }).then((res) => {
        if (res.code == 200) {
          this.count = res.data;
        }
      });
    },

    // 打开【退出罚金弹窗】
    showPenaltyPopup() {
      this.showPenalty = true;
      this.getNormalCost();
    },
    // 获取默认项罚金
    getNormalCost() {
      this.cost = this.penaltyList?.find((item) => item.check == true).diamonds;
    },
    // 关闭【退出罚金弹窗】
    closePenaltyPop() {
      this.showPenalty = false;
      this.getNormalCost();
    },
    // 设置会员退出工会罚金
    getPenalty() {
      // if(!this.list.needPayExitFee) {
      //     this.cost = 0
      // }

      postUrlEncoded("guild/setQuitCost", {
        uid: this.uid,
        ticket: this.ticket,
        cost: Number(this.cost),
      })
        .then(async (res) => {
          if (res.code == 200) {
            uni.showToast({
              icon: "success",
              content: res.message,
            });

            //关闭弹窗
            this.showPenalty = false;
            await this.getQuitCostList(); //更新罚金列表
          } else {
            uni.showToast({
              icon: "error",
              title: res.message,
            });
          }
        })
        .catch((err) => {
          uni.showToast({
            icon: "error",
            title: err.message,
            content: err.message,
          });
        });
    },
    // 获取退出工会罚金列表
    async getQuitCostList() {
      await getRequest("guild/quitCostList", {
        uid: this.uid,
        ticket: this.ticket,
        guildId: this.list.guildId || 0,
      }).then((res) => {
        if (res.code == 200) {
          const apiData = res.data; //[40000,60000,80000]
          const updatedData = apiData.map((item) => ({
            ...item,
            diamonds: String(item.diamonds), // 将 diamonds 转为字符串
          }));
          this.penaltyList = updatedData;
        }
      });
    },
    // 获取选项
    radioChange: function (evt) {
      this.cost = evt.detail.value;

      for (let i = 0; i < this.penaltyList.length; i++) {
        if (this.penaltyList[i].diamonds === evt.detail.value) {
          this.current = i;
          break;
        }
      }
    },
    // 打开【邀请码弹窗】
    showInvitePopup() {
      this.showPopup = true;
    },
    // 打开【修改工会名称弹窗】
    openGuildName() {
      this.showGuildName = true;
      this.guildNameVal = this.list.guildName;
    },
    //关闭【修改工会名称弹窗】
    closeGuildPop() {
      this.showGuildName = false;
    },
    // 修改 【修改工会名称弹窗】-API
    updateGuildName() {
      getRequest("guild/update", {
        uid: this.uid,
        ticket: this.ticket,
        guildName: this.guildNameVal,
      }).then((res) => {
        if (res.code == 200) {
          uni.showToast({
            icon: "success",
            title: res.message,
            duration: 2000,
          });

          this.list.guildName = this.guildNameVal;
          uni.setStorageSync("list", this.list);
          this.showGuildName = false;
        } else {
          uni.showToast({
            icon: "error",
            title: res.message,
            duration: 2000,
          });
        }
      });
    },
    // 邀请创建子公会
    inviteSubGuild() {
      getRequest("guild/sub/v2/invite", {
        uid: this.uid,
        ticket: this.ticket,
        language: this.language,
        code: this.subInviteCode,
      })
        .then((res) => {
          if (res.code == 200) {
            uni.showToast({
              title: res.message,
              icon: "success",
            });
            this.showSubInvite = false;
          } else {
            uni.showToast({
              title: res.message,
              icon: "error",
            });
          }
        })
        .catch((err) => {
          uni.showToast({
            title: err.message,
            icon: "error",
          });
        });
    },
    cancelInviteSub() {
      this.showSubInvite = false;
      this.subInviteCode = "";
    },

    // 处理子公会邀请码输入，自动转换为大写
    handleSubInviteInput(event) {
      const value = event.detail.value || "";
      this.subInviteCode = value.toUpperCase();
    },

    // 检查平台（iOS需要特殊处理）
    checkPlatform() {
      if (this.platform === "ios") {
        console.log("iOS回退预处理");
        window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
        setTimeout(() => {
          window.webkit.messageHandlers.registerHandler.postMessage("getBaseImg", function (data) {
            getBaseImg(data.type, data.url);
          });
        }, 1000);
      }
    },
    uploadImgCard(type) {
      if (this.platform === "android") {
        WebViewJavascriptBridge.showAvatarPopView(null, type);
      } else if (this.platform === "ios") {
        // WKWebViewJavascriptBridge.callHandler('showAvatarPopView', {
        // 	'type': type
        // })
        window.webkit.messageHandlers.showAvatarPopView.postMessage({
          type: type,
        });
      }
    },
    // 调用移动端方法打开相册
    uploadImgCard(type) {
      if (this.platform === "android") {
        WebViewJavascriptBridge.showAvatarPopView(null, type);
      } else if (this.platform === "ios") {
        window.webkit.messageHandlers.showAvatarPopView.postMessage({
          type: type,
        });
      }
    },
    // 移动端调用H5传递图片地址
    getBaseImg(type, val) {
      if (val != "") {
        uni.showToast({
          title: this.$t("uploadSuccess"),
          icon: "success",
        });
        if (type == "cover") {
          this.updateCoverPicUrl(val);
        }
      } else {
        uni.showToast({
          title: this.$t("uploadFail"),
          icon: "error",
        });
      }
    },
    // 更新公会封面图
    updateCoverPicUrl(coverPicUrl) {
      getRequest("guild/update", {
        uid: this.uid,
        ticket: this.ticket,
        coverPicUrl: coverPicUrl,
      }).then((res) => {
        if (res.code == 200) {
          uni.showToast({
            icon: "success",
            title: res.message,
            duration: 2000,
          });
          this.list.coverPicUrl = coverPicUrl;
          uni.setStorageSync("list", this.list);
        } else {
          uni.showToast({
            icon: "error",
            title: res.message,
            duration: 2000,
          });
        }
      });
    },
    // 返回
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

    // 通用跳转方法
    navigateTo(url) {
      uni.navigateTo({
        url,
      });
    },
  },
};
</script>

<style scoped>
.main-container {
  /* width: 100%; */
  height: 100vh;
  background: #f6f7f9;
  position: relative;
}

.main-topup-box {
  width: 100%;
  height: 23.5rem;
  /* background: url('@/static/guild/main/guild-cardBg@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/Ft1FZYOXt53yg764Ni-UsLQZUKFC?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
}

.main-contain-box {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
}

.nav-div-home {
  width: 100%;
  height: 3rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 0.8rem;
  color: #fff;
  font-weight: 600;
  margin-top: 3rem;
}

.left {
  width: 2rem;
  height: 2rem;
}

.left-icon {
  background: url("@/static/guild/common/left-icon@2x.png") no-repeat;
  background-size: 100% 100%;
}

.right-icon {
  background: url("@/static/guild/common/right-icon@2x.png") no-repeat;
  background-size: 100% 100%;
}

.center {
  width: calc(100% - 4rem);
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.right {
  width: 1.5rem;
  height: 1.5rem;
  margin: 0 0.25rem;
  box-sizing: border-box;
  background: url("@/static/guild/common/exchange-icon@2x.png") no-repeat;
  background-size: 100% 100%;
}

.guild-content {
  width: 100%;
  height: calc(100% - 6rem);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0.5rem 1rem;
  box-sizing: border-box;
}

.guild-mainInfo {
  width: 100%;
  height: 4rem;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  color: #fff;
}

.guild-cover {
  width: 3rem;
  height: 3rem;
  background: #fff;
  border-radius: 50%;
}

.guild-cover img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.guild-info {
  width: calc(100% - 3rem);
  height: 100%;
  padding: 0 1rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
}

.guild-name {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.guild-eidt {
  width: 1.2rem;
  height: 1.2rem;
  background: url("@/static/guild/common/edit-icon@2x.png") no-repeat;
  background-size: 100% 100%;
  margin: 0 0.5rem;
}

/*  */
.guild-levelInfo {
  width: 100%;
  height: 11rem;
  /* background: url('@/static/guild/main/card-bg@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/FqTEqpIVPakUrifvJ07K04MbUiPS?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
  margin: 1rem 0;
  padding: 1rem;
  box-sizing: border-box;
  position: relative;
}

.bean-box {
  width: 50%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  gap: 5px;
  margin-bottom: 1rem;
}

.bean-info {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 2rem;
}

.bean-num {
  height: 100%;
  font-size: 1.5rem;
  font-weight: 600;
  background: linear-gradient(179deg, #f4da93 0%, #f2cc6a 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.bean-text {
  font-size: 0.75rem;
  color: #f4d688;
}

.ratio-text {
  font-size: 0.75rem;
  color: rgba(244, 214, 136, 0.5);
}

.ratio-usd {
  font-size: 0.75rem;
  color: #f4d688;
  display: flex;
  font-weight: bold;
}

.ratio-dollar {
  padding: 0 1rem;
}

/* 进度条 */
.progress-div {
  width: 100%;
  margin-bottom: 0.5rem;
  font-size: 0.75rem;
  color: rgba(244, 214, 136, 0.5);
}

.data-div {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.data-text {
  color: rgba(244, 214, 136, 0.5);
}

.away-text {
  color: #f2cc6a;
  font-weight: bold;
}

.data-text .highlight-number {
  color: #f4d688 !important;
  font-weight: 600;
}

.progressInfo-div {
  width: 100%;
  height: 0.25rem;
  background: #fff;
  border-radius: 1.25rem;
  position: relative;
  margin: 0.5rem 0;
}

.progress-active {
  position: absolute;
  height: 0.25rem;
  background: #e78d07;
  border-radius: 1.25rem;
}

.bottom-bean {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
}

.count-down-label {
  color: rgba(244, 214, 136, 0.5);
}

.count-down-text {
  color: #f4d688;
  font-weight: bold;
}

.decorate-box {
  width: 6.5rem;
  height: 5rem;
  /* background: url('@/static/guild/main/decorate@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/FpbXiUI8cOe8RFs7uw-w9GpUnXsW?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
  position: absolute;
  top: -0.5rem;
}

.decorate-box-right {
  position: absolute;
  right: 1.5rem;
  top: -0.5rem;
}

.decorate-box-left {
  position: absolute;
  left: 1.5rem;
  top: -0.5rem;
}

/*  */
.total-box {
  width: 100%;
  min-height: 9rem;
  background: #fff;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  padding: 1rem 0.8rem;
  box-sizing: border-box;
}

.total-label {
  width: 100%;
  height: 2rem;
  font-size: 1rem;
  font-weight: 600;
}

.pannel-content {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  gap: 10px;
}

.panel-div {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 5px;
  padding: 5px 8px;
  box-sizing: border-box;
}

.font-text {
  margin-bottom: 0.5rem;
  font-weight: 600;
  font-size: 0.9rem;
  height: 40%;
  text-align: center;
}

.pannel-label {
  font-size: 0.75rem;
  text-align: center;
  width: 100%;
  /* height: 60%; */
  min-height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #878e9a;
}

.total-v1 {
  background: #e8fffb;
}

.total-v2 {
  background: #fff7e5;
}

.total-v3 {
  background: #e8f5ff;
}

/* list-box */
.list-box {
  width: 100%;
  padding: 1rem;
  box-sizing: border-box;
  background: #fff;
  margin: 1rem 0;
  border-radius: 10px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.list-itemBox {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
}

.list-item-name {
  width: 100%;
  text-align: center;
  font-size: 0.8rem;
  padding: 0 5px;
  box-sizing: border-box;
  white-space: wrap;
}

.list-icon {
  width: 3rem;
  height: 3rem;
}

.list-icon img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

/*  */
/*遮罩层*/
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

/* 弹出框 */
.popup-content {
  width: 80%;
  max-width: 30rem;
  /* height: auto; */
  background-color: white;
  border-radius: 0.75rem;
  padding: 1.25rem;
  text-align: center;
  box-shadow: 0 0 0.6rem rgba(0, 0, 0, 0.1);
  position: relative;
}

.pop-tips {
  display: inline;
  position: absolute;
  right: 1rem;
  width: 2rem;
  height: 2rem;
}

.pop-tips-img {
  width: 100%;
  height: 100%;
}

.popup-content-tip {
  width: 80%;
  max-width: 30rem;
  height: 80vh;
  background-color: white;
  border-radius: 0.75rem;
  padding: 1.25rem;
  text-align: center;
  box-shadow: 0 0 0.6rem rgba(0, 0, 0, 0.1);
  position: relative;
}

.popup-cancel {
  width: 100%;
  height: 2.5rem;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.popup-cancel-icon {
  width: 2rem;
  height: 2rem;
}

.popup-cancel-icon img {
  width: 100%;
  height: 100%;
}

.popup-img-list {
  width: 100%;
  height: calc(100% - 2.5rem);
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
}

.popup-img-list text {
  text-align: left;
  padding: 0.4rem 0;
}

.img-list-title {
  font-weight: 600;
}

.pic-tip-img {
  width: 100%;
}

.pic-tip-img img {
  width: 100%;
  height: 100%;
}

.popup-text {
  width: 100%;
  height: auto;
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.popup-textBox {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 15px;
}

.popup-textBox input {
  text-align: left;
  height: 2rem;
  padding: 0.5rem 1rem;
  background: #f3f3f3;
  border-radius: 10px;
}

.popup-input {
  width: 100%;
}

.popup-text input {
  text-align: left;
  padding: 0.5rem 1rem;
  background: #f3f3f3;
  border-radius: 3.125rem;
}

.popup-text .label-name {
  margin: 0.5rem 0;
  font-size: 0.8rem;
  font-weight: 600;
}

.popup-content text {
  padding: 0.6rem 0;
}

.popup-actions {
  display: flex;
  justify-content: space-around;
  align-items: center;
  margin-top: 0.5rem;
}

.popup-actions button {
  width: 100%;
  height: 2rem;
  line-height: 2rem;
  font-size: 1rem;
  color: #333;
  background: #9469fe;
  border-radius: 1.125rem;
  color: #fff;
}

.popup-actionBox {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
  gap: 25px;
}

.popup-actionBox button {
  width: 100%;
  height: 2.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  border-radius: 25px;
}

.sure-btn {
  background: #00dbb3;
  color: #fff;
}

.cancel-btn {
  background: #e6e7eb !important;
  color: #878e9a;
}

.popup-title {
  width: 100%;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
}

.close-div {
  width: 100%;
  text-align: right;
}

.close-div text {
  padding: 0.625rem;
  font-size: 1.5rem;
}

.radio-color {
  display: flex;
  margin-bottom: 1rem;
}

.radio-color radio {
  transform: scale(0.7);
}

.popup-faqText {
  text-align: left;
  word-break: break-word;
  font-size: 1rem;
  font-weight: 600;
}

.alert-text {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.alert-icon {
  width: 1.2rem;
  height: 1.2rem;
  background: url("@/static/icon/alert.png") no-repeat;
  background-size: 100% 100%;
}

.alert-faq {
  width: calc(100% - 1.5rem);
  padding: 0 0.5rem;
  box-sizing: border-box;
  text-align: left;
}

.popup-buttonBox {
  width: 100%;
  height: 50px;
  display: flex;
  align-items: center;
}

.popup-buttonBox uni-button:after {
  border: none;
}

.popup-actionBox uni-button:after {
  border: none;
}

.cancelBtn {
  width: 104px;
  height: 40px;
  line-height: 40px;
  background: #e6e7eb;
  color: #9fa2b3;
  border-radius: 20px;
}

.confirmBtn {
  width: 104px;
  height: 40px;
  line-height: 40px;
  background: #9469fe;
  color: #fff;
  border-radius: 20px;
  border-radius: 20px;
}
</style>
