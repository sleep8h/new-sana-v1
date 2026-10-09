<template>
  <view class="anchor-container">
    <view class="backup-agent"></view>
    <view class="anchor-scroll-box">
      <view class="nav-container">
        <navBar :isText="false" :rightLink="true" @onLeftClick="back" themeType="black">
          <template #center>{{ $t("title") }}</template>
        </navBar>
      </view>
      <view class="scroll-container">
        <view class="main-box">
          <!-- 公会长 -->
          <view class="guild-box">
            <view class="guild-cover">
              <img :src="agentData?.coverPicUrl || defaultPic" alt="" />
              <view class="guild-border"></view>
            </view>
            <view class="guild-name">{{ agentData?.guildName || "Sana GuildName" }}</view>
            <view class="guild-id"
              >ID：{{ agentData?.guildId || "****" }}
              <view class="copy-id" @click="copyId(agentData?.guildId)"></view>
            </view>
          </view>
          <!--  -->
          <view class="guildInfo-box">
            <view class="agent-box">
              <view class="agent-cover"><img :src="agentData?.usersMin?.avatar || defaultPic" alt="" /> </view>
              <view class="agent-introduce">
                <view class="agent-name">{{ agentData?.usersMin?.nick || $t("guildleader") }}</view>
                <view class="agent-tag">
                  <img
                    v-if="agentData?.usersMin?.experienceLevelUrl"
                    :src="agentData?.usersMin?.experienceLevelUrl"
                    alt="experienceLevelUrl"
                  />
                  <img
                    v-if="agentData?.usersMin?.charmLevelUrl"
                    :src="agentData?.usersMin?.charmLevelUrl"
                    alt="charmLevelUrl"
                  />
                  <img v-if="agentData?.usersMin?.vipIconUrl" :src="agentData?.usersMin?.vipIconUrl" alt="" />
                </view>
              </view>
            </view>
            <view class="agent-enter">
              <view class="agent-numbox">
                <view class="agent-numItem">
                  <span>{{ agentData?.memberCounts || "0" }}</span>
                  <span class="agent-num-lable">{{ $t("anchorNum") }}</span></view
                >
                <!-- 缺少财富值字段 -->
                <view class="agent-numItem">
                  <span>{{ agentData?.rankTotal || "0" }}</span>
                  <span class="agent-num-lable">{{ $t("anchorMoney") }}</span></view
                >
                <view class="agent-numItem">
                  <span>{{ agentData?.rankNo || "0" }}</span>
                  <span class="agent-num-lable">{{ $t("anchorRank") }}</span>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="anchor-box">
          <view class="anchor-content reward-box">
            <!-- 主播每周奖励 -->
            <view class="anchor-title reward-title-cirle"></view>
            <view class="reward-sumBox">
              <view class="agent-cover">
                <img :src="agentData?.memberAvatar || defaultPic" alt="" />
                <view class="agent-cover-border"></view>
              </view>
              <view class="anchor-info">
                <view class="anchor-info-name">{{ agentData?.memberNick || "sana name" }}</view>
                <view class="anchor-info-time"
                  >{{ $t("lastweek") }}
                  <span class="time-line">({{ anchorData?.lastWeekTime || "2025.xx.xx-2025.xx.xx" }})</span></view
                >
                <view class="anchor-info-time"
                  >{{ $t("diamondSum") }}
                  <span class="time-line">{{ anchorData?.lastTotalIncomeValue || 0 }}</span></view
                >
              </view>
            </view>
            <view class="reward-receiveBox">
              <view class="reward-diamond-box">
                <view class="diamond-label"> {{ $t("lastweekText") }}: </view>
                <view class="diamond-text">
                  <view class="diamond-icon"></view>
                  <span class="diamond-num">{{ anchorData.lastRewardValue || "0" }}</span>
                </view>
              </view>
              <!-- :disabled="this.anchorData.lastRewardReceiveStatus != 1" -->
              <view
                class="reward-btn"
                :class="{
                  activeBtn: this.anchorData.lastRewardReceiveStatus == 1,
                  hasBtn: this.anchorData.lastRewardReceiveStatus != 1,
                }"
                @click="getReward(this.anchorData.lastRewardReceiveStatus)"
                >{{ getRewardText(anchorData.lastRewardReceiveStatus || 0) }}</view
              >
            </view>
          </view>

          <view class="anchor-content level-box">
            <!-- 主播奖励等级 -->
            <view class="anchor-title level-title-cirle"></view>
            <view class="level-notice">
              <text>{{ $t("in-tips1") }}</text>
              <text>{{ $t("in-tips2") }}</text>
              <text>{{ $t("in-tips3") }}</text>
            </view>
            <view class="level-table">
              <custom-table
                :columns="columns"
                :rows="getColumn(this.anchorData.taskInfoList)"
                tableType="2"
              ></custom-table>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { computed } from "vue";
import { getRequest, postUrlEncoded } from "../../utils/api.js";
import navBar from "../../components/navBar/navBar.vue";
import CustomTable from "../../components/CustomTable/CustomTable.vue";
export default {
  components: {
    navBar,
    CustomTable,
  },
  data() {
    return {
      safeTop: uni.getStorageSync("safeTop") || 0,
      safeBottom: uni.getStorageSync("safeBottom") || 0,
      safeContent: uni.getStorageSync("safeContent") || 0,
      defaultPic: "https://apitest.makilive.com/asset/image/sana_icon.png",
      columns: [this.$t("in-column1"), this.$t("in-column2"), this.$t("in-column3")],
      agentData: {},
      anchorData: {},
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
  },
  mounted() {
    this.getAnchorInfo();
    this.getAnchorReward();
  },
  methods: {
    getAnchorInfo() {
      getRequest("guild/home/detail", {
        uid: this.uid,
        ticket: this.ticket,
        language: this.language,
      })
        .then((res) => {
          if (res.code == 200) {
            this.agentData = res.data;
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
    getAnchorReward() {
      postUrlEncoded("anchorIncomeTask/getTaskInfo", {
        uid: this.uid,
        ticket: this.ticket,
        language: this.language,
        taskType: "week",
      })
        .then((res) => {
          if (res.code == 200) {
            this.anchorData = res.data;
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
    getRewardText(val) {
      if (val == 0) {
        return this.$t("nodraw");
      } else if (val == 1) {
        return this.$t("draw");
      } else if (val == 2) {
        return this.$t("hasdraw");
      } else {
        return this.$t("nodraw");
      }
    },
    getColumn(data) {
      // 确保data是一个数组
      const rowData = Array.isArray(data) ? data : [];
      // 使用 map 方法对数组进行处理
      const output = rowData.map((item, index) => [
        index + 1 || "0", // 默认值处理
        item.incomeValue || "0",
        item.rewardValue || "0", // 默认值处理
      ]);

      return output;
    },
    async getReward(status) {
      if (status != 1) {
        return;
      }

      await postUrlEncoded("anchorIncomeTask/receiveReward", {
        uid: this.uid,
        ticket: this.ticket,
        taskType: "week",
      })
        .then((res) => {
          if (res.code == 200) {
            this.anchorData.lastRewardReceiveStatus = 2;
            this.anchorData.lastRewardValue = res.data.lastRewardValue;
          } else {
            uni.showToast({
              icon: "error",
              title: res.message,
            });
          }
        })
        .catch((err) => {
          console.error("领取奖励失败");
        });
    },
    back() {
      uni.navigateBack({
        delta: 1,
      });
    },
    leaveGuild() {
      postUrlEncoded("guild/sub/v2/relieve", {
        uid: this.uid,
        ticket: this.ticket,
        language: this.language,
      })
        .then((res) => {
          if (res.code == 200) {
            uni.showToast({
              title: res.message,
              icon: "success",
            });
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
    copyId(id) {
      uni.setClipboardData({
        data: id,
        success: function () {
          uni.showToast({
            title: "Copied",
            icon: "success",
          });
        },
        fail: function () {
          uni.showToast({
            title: "Copy failed",
            icon: "error",
          });
        },
      });
    },
  },
};
</script>

<style>
.anchor-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #312107;
}

.backup-agent {
  width: 100%;
  height: 25rem;
  /* background: url('@/static/guild/detail/backup-bg@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/Ft421KAoAIaSqzgDSsQZQmWtFdVK?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
}

.anchor-scroll-box {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
}

.nav-container {
  width: 100%;
  height: 3rem;
  box-sizing: border-box;
  padding: 0 0.8rem;
  background: none;
  color: #fff;
  margin-top: 3rem;
}

.scroll-container {
  width: 100%;
  height: calc(100% - 6rem);
  overflow-x: hidden;
  overflow-y: scroll;
}

.main-box {
  width: 100%;
  height: 25rem;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 0.5rem;
  box-sizing: border-box;
}

/*  */
.guild-box {
  width: 100%;
  height: 15rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  color: #fff;
}

.guild-cover {
  width: 5rem;
  height: 5rem;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guild-cover img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #333;
}

.guild-border {
  width: 11rem;
  height: 7rem;
  /* background: url('@/static/guild/detail/subcover@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/FqdU5Up30U-ynESlK9EdVcUHC3wU?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
  position: absolute;
  top: -1.5rem;
}

.guild-name {
  font-size: 1rem;
  font-weight: 600;
}

.guild-id {
  display: flex;
  gap: 10px;
  font-size: 0.85rem;
}

.copy-id {
  width: 1rem;
  height: 1rem;
  background: url("@/static/guild/detail/copy-icon@2x.png") no-repeat;
  background-size: 100% 100%;
}

.guildInfo-box {
  width: 100%;
  height: 10rem;
  border-radius: 25px 25px 0 0;
  position: absolute;
  bottom: 0;
  padding: 0.5rem 1.5rem;
  box-sizing: border-box;
  position: relative;
  /* background: url('@/static/guild/detail/card@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/Fkacm1m4Taw7YNb5Ed6kkuwv_ZyA?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
  color: #fff;
}

.agent-box {
  width: 100%;
  height: 4rem;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0 0.5rem;
  box-sizing: border-box;
  gap: 10px;
}

.agent-name {
  font-size: 0.85rem;
  font-weight: 600;
}

.agent-cover {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.agent-cover img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.agent-cover-border {
  width: 3.5rem;
  height: 3.5rem;
  background: url("@/static/guild/detail/cover-border@2x.png") no-repeat;
  background-size: 100% 100%;
  position: absolute;
}

.agent-introduce {
  width: calc(100% - 3rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.agent-tag {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 4px;
}

.agent-tag img {
  width: 2.4rem;
  height: 1.1rem;
  border-radius: 50%;
}

.agent-enter {
  width: 100%;
  height: 5rem;
  border-radius: 10px 10px 0 0;
  box-sizing: border-box;
}

.agent-numbox {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  gap: 15px;
}

.agent-numItem {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 5px;
}

.agent-num-lable {
  text-align: center;
  font-size: 0.8rem;
}

/*  */
.anchor-box {
  width: 100%;
  /* padding: 3rem 0.5rem 1rem; */
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.anchor-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  background: #efefef;
  border-radius: 20px;
  margin-bottom: 1rem;
}

.anchor-content:last-child {
  margin-bottom: 0;
}

.reward-box {
  height: 30rem;
  padding: 8rem 1rem 1rem;
  box-sizing: border-box;
  /* background: url('@/static/guild/detail/reward-backup.png') no-repeat; */
  background: url("https://file.sanalive.online/FlxTE1MlBcikzo4CLSXksj1b1ZVY?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
}

.level-box {
  min-height: 52rem;
  padding: 8rem 2rem 1rem;
  box-sizing: border-box;
  /* background: url('@/static/guild/detail/level-backup.png') no-repeat; */
  background: url("https://file.sanalive.online/FvA58vxwjnhn7QfcEv3Oe9A4UfNl?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
}

.anchor-title {
  width: 16rem;
  background: #fff;
  height: 2.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  border-radius: 10px;
}

.reward-title-cirle {
  background: url("@/static/guild/detail/StreamerWeekly-Rewards@2x.png") no-repeat;
  background-size: 100% 100%;
  transform: scale(0.8);
  top: 4rem;
}

.level-title-cirle {
  background: url("@/static/guild/detail/Anchor-Reward-Level@2x.png") no-repeat;
  background-size: 100% 100%;
  transform: scale(0.7);
  top: 3.8rem;
}

.reward-sumBox {
  width: 90%;
  padding: 0.5rem 2rem;
  box-sizing: border-box;
  background: #fff;
  border-radius: 0 20px 20px 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  background: url("@/static/guild/detail/info-card@2x.png") no-repeat;
  background-size: 100% 100%;
  margin-bottom: 1rem;
}

.anchor-info {
  width: calc(100% - 3rem);
  padding: 0 0.5rem;
  box-sizing: border-box;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 5px;
  font-size: 0.8rem;
}

.anchor-info-name {
  min-width: 5rem;
  height: 1.6rem;
  background: url("@/static/guild/detail/reward-name@2x.png") no-repeat;
  background-size: 100% 100%;
  padding: 0 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f9e595;
  font-weight: 600;
}

.anchor-info-time {
  display: inline-block;
  white-space: wrap;
  word-break: keep-all;
  color: #36150f;
  font-weight: 600;
}

.time-line {
  color: #fff;
}

.reward-receiveBox {
  width: 90%;
  height: 8rem;
  background: #fff;
  padding: 1rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-radius: 25px;
  background: url("@/static/guild/detail/text-box@2x.png") no-repeat;
  background-size: 100% 100%;
  font-weight: 600;
}

.diamond-label {
  color: #36150f;
  font-size: 0.85rem;
}

.diamond-text {
  display: flex;
  gap: 5px;
  color: #fff;
  font-size: 0.9rem;
}

.diamond-icon {
  width: 1.1rem;
  height: 1.3rem;
  background: url("@/static/guild/common/diamonds@2x.png") no-repeat;
  background-size: 100% 100%;
}

.diamond-num {
  font-size: 1rem;
}

.reward-diamond-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
}

.level-notice {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 5px;
  color: #fff;
  font-size: 0.8rem;
}

.level-table {
  width: 100%;
  margin: 1rem 0;
}

.reward-btn {
  min-width: 8rem;
  height: 3rem;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 0.85rem;
  border-radius: 2rem;
  border: 0;
  letter-spacing: 1px;
  padding: 0 1rem;
}

.reward-receiveBox button:disabled {
  background: none;
  color: #fff;
}

uni-button[disabled]:not([type]) {
  color: rgba(0, 0, 0, 0.3);
  background-color: none;
}

.activeBtn {
  background: url("@/static/guild/detail/recevie-btn@2x.png") no-repeat;
  background-size: 100% 100%;
  color: #ffeb99;
}

.hasBtn {
  color: #fff;
  font-weight: 600;
  background: url("@/static/guild/detail/cancel-btn@2x.png") no-repeat;
  background-size: 100% 100%;
}
</style>
