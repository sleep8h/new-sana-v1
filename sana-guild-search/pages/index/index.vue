<template>
  <div class="union-container">
    <!-- 顶部安全区 -->
    <div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
    <!-- 内容视图 -->
    <div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
      <div class="backup-box"></div>
      <div class="safe-mainBox" v-if="isJoind">
        <div class="nav-container-home">
          <navBar
            :isText="true"
            themeType="black"
            :dirArrow="dirChange"
            :rightLink="true"
            :rightType="'text'"
            @onLeftClick="back"
            @onRightClick="nextPage"
          >
            <template #center>{{ $t("title") }}</template>
            <template #right-text>
              <text class="nav-rightText">{{ $t("create") }}</text>
            </template>
          </navBar>
        </div>
        <!-- 搜索框 -->
        <div class="searchbox-container">
          <div class="search-container">
            <div class="cancle-icon">
              <img src="/static/apply/search@2x.png" alt="" />
            </div>
            <input
              class="search-input"
              type="text"
              :placeholder="$t('placeText')"
              v-model="inputValue"
              @confirm="getSearch"
            />
            <div class="cancle-icon" v-if="inputValue != '' ? isShow : ''" @click="clearVal">
              <img src="/static/cancel@2x.png" alt="" />
            </div>
          </div>
        </div>
        <!-- 工会信息 -->
        <div class="searchDetail-container" v-if="isLoading">
          <!-- 正式数据 -->
          <div class="scroll-container" v-show="isSearch" @scroll="handleScroll">
            <!-- 选择加入 -->
            <div class="list-detail">
              <div
                :class="['list-item', index + 1 > 3 ? 'top-normal' : 'top-v' + (index + 1)]"
                v-for="(item, index) in guildList"
                :key="index"
              >
                <div class="left-list-detail">
                  <div class="list-img">
                    <img :src="item.coverPicUrl" alt="" />
                  </div>
                  <!--  -->
                  <div class="list-info">
                    <div class="list-lable">{{ item.guildName }}</div>
                    <div class="list-info-v2">
                      <div class="member-count">
                        <div class="member-icon"></div>
                        {{ item.memberCount }}
                      </div>
                      <div class="id-info">ID:{{ item.guildId }}</div>
                    </div>
                  </div>
                </div>
                <div class="right-list-detail" :class="this.language == 'ar' ? 'left-op-btn' : 'right-op-btn'">
                  <div
                    class="operate-btn"
                    :class="[item.joinStatus != 0 ? 'withdraw-btn' : 'apply-btn']"
                    @click.stop="getIsApply(item)"
                  >
                    {{ item.joinStatus != 0 ? $t("withdraw") : $t("apply") }}
                  </div>
                  <!--  -->
                  <div class="down-time" v-if="item.seconds">
                    {{ formatTime(item.seconds) }}
                  </div>
                </div>
              </div>
            </div>

            <div v-if="this.isBottom && this.guildList.length < 3" class="bottom-text-box">
              {{ $t("bottomText") }}
            </div>
          </div>
          <!-- 搜索数据 -->
          <div class="scroll-container" v-show="!isSearch" @scroll="handleScroll">
            <div class="list-item" v-if="this.searchList.length > 0 && this.isExitData" v-for="item in searchList">
              <div class="left-list-detail">
                <div class="list-img">
                  <img :src="item.coverPicUrl" alt="" />
                </div>
                <!--  -->
                <div class="list-info">
                  <div class="list-lable">
                    {{ $t("guildName") }}：<text>{{ item.guildName }}</text>
                  </div>
                  <div class="list-lable">
                    {{ $t("guildId") }}：<text>{{ item.guildId || 0 }}</text>
                  </div>
                  <div class="list-lable">
                    {{ $t("presidentNick") }}：<text>{{ item.nick }}</text>
                  </div>
                </div>
              </div>
              <div class="right-list-detail" :class="this.language == 'ar' ? 'left-op-btn' : 'right-op-btn'">
                <div
                  class="operate-btn"
                  :class="[item.joinStatus != 0 ? 'withdraw-btn' : 'apply-btn']"
                  @click.stop="getIsApply(item)"
                >
                  {{ getBtnText(item.joinStatus) }}
                </div>
                <div class="down-time" v-if="!isSearch && item.seconds">
                  {{ formatTime(item.seconds) }}
                </div>
              </div>
            </div>
            <!--  -->
            <div v-if="this.isBottom && this.isExitData && this.searchList.length > 9" class="bottom-text-box">
              {{ $t("bottomText") }}
            </div>
            <!--  -->
            <div class="no-data-box" v-if="!this.isExitData">
              <div class="no-data-img"></div>
            </div>
            <!--  -->
          </div>
          <!--  -->
        </div>
        <div class="searchDetail-container" v-else>{{ $t("loading") }}</div>
        <!-- 工会信息END  -->
      </div>
    </div>
    <!-- 底部安全区 -->
    <div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>
  </div>
</template>

<script>
import navBar from "../../components/navBar/navBar.vue";
import { getRequest, postUrlEncoded } from "../../utils/api.js";
import { ref, reactive, computed } from "vue";

export default {
  components: {
    navBar,
  },
  data() {
    return {
      dirChange: uni.getStorageSync("dirChange"),
      deviceId: uni.getStorageSync("deviceId"),
      safeTop: uni.getStorageSync("safeTop"),
      safeBottom: uni.getStorageSync("safeBottom"),
      safeContent: uni.getStorageSync("safeContent"),
      whetherLastPage: false,
      pageNum: 1,
      pageSearchNum: 1,
      isBottom: false,
      guildList: uni.getStorageSync("guildList") || ref([]),
      searchList: [],
      isSearch: true,
      inputValue: "",
      isExitData: false,
      isShow: true,
      guildId: 0,
      status: 0,
      isJoind: false,
      guildDetail: [],
      showPopup: false,
      interval: null,
      platform: "",
      isLoading: false,
    };
  },
  created() {
    this.checkPlatform();
  },
  mounted() {
    Promise.allSettled([this.isJoinGuild(), this.getCountry()]).catch((err) => {
      console.error("Loading api NetError");
    });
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
    code() {
      return this.$store.state.code;
    },
  },
  beforeDestroy() {
    if (this.interval) {
      clearInterval(this.interval); // 防止内存泄漏
    }
  },
  onUnload() {
    if (this.interval) {
      clearInterval(this.interval); // 防止内存泄漏
    }
  },
  methods: {
    // 获取国家列表
    getCountry() {
      getRequest("country/info/list", {
        uid: this.uid,
        searchKey: "",
      }).then((res) => {
        const countryList = res.data;
        uni.setStorageSync("countryList", countryList);
      });
    },
    // ios回退预处理
    checkPlatform() {
      // 获取系统信息
      const systemInfo = uni.getSystemInfoSync();
      this.platform = systemInfo.platform; // 平台信息 'ios', 'android', 'devtools'
      console.log("环境:", process.env.UNI_PLATFORM, "设备:", this.platform);
      uni.setStorageSync("platform", this.platform);
      if (process.env.UNI_PLATFORM != "h5") {
        if (this.platform === "ios") {
          console.log("ios回退预处理");
          window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
        }
      }
    },
    // 开始倒计时
    startCountdown() {
      // 找到 `guildList` 中有倒计时的项
      const countdownItem = this.guildList.find((item) => item.seconds > 0);

      // 如果存在，启动倒计时
      if (countdownItem) {
        this.$nextTick(() => {
          this.interval = setInterval(() => {
            this.guildList.forEach((item) => {
              // 如果 `seconds` 大于 0，进行倒计时
              if (item.seconds > 0) {
                item.seconds--;
              } else if (item.seconds === 0) {
                // 如果倒计时结束，清除间隔
                clearInterval(this.interval);
              }
            });
          }, 1000); // 每秒减少
        });
      }
    },
    // 获取时间格式
    formatTime(seconds) {
      const hours = Math.floor(seconds / 3600); // 获取小时
      const minutes = Math.floor((seconds % 3600) / 60); // 获取分钟
      const formattedTime = `${this.padZero(hours)}:${this.padZero(minutes)}`; // 格式化为 00:00 的形式
      return formattedTime;
    },
    // 补零函数，确保小时和分钟都是两位数
    padZero(number) {
      return number < 10 ? `0${number}` : number;
    },
    // 是否加入公会
    isJoinGuild() {
      getRequest("guild/home/detail", {
        uid: Number(this.uid),
        ticket: this.ticket,
      }).then((res) => {
        if (res.code == 200) {
          this.guildDetail = res.data;

          if (this.guildDetail) {
            this.isJoind = false;
            uni.setStorageSync("guildDetail", this.guildDetail);
            uni.navigateTo({
              url: "/pages/detail/anchor",
            });
          } else {
            this.isJoind = true;
            this.getGuildList();
          }
        }
      });
    },
    // 返回安卓
    back() {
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
    // 按钮事件
    getIsApply(item) {
      this.guildId = item.guildId;
      this.status = item.joinStatus;

      if (this.status == 0) {
        // 申请加入公会
        this.getApply(item);
      } else {
        // 撤销加入公会
        this.getWithdraw(item);
      }
    },
    // 服务：申请加入
    async getApply(item) {
      console.log("申请加入");

      await postUrlEncoded("guild/join/apply", {
        uid: this.uid,
        ticket: this.ticket,
        guildId: this.guildId,
        deviceId: this.deviceId,
      }).then((res) => {
        if (res.code == 200) {
          item.joinStatus = 1;

          uni.showToast({
            icon: "success",
            title: res.message,
          });

          if (this.guildList.length > 0) {
            this.guildList = [];
            // 查询公会列表
            this.getGuildList();
          }
        } else {
          uni.showToast({
            icon: "error",
            title: res.message,
          });
        }
      });
    },
    // 服务：撤销申请
    async getWithdraw(item) {
      console.log("取消加入");

      // 更新 joinStatus 为未申请
      item.joinStatus = 0;

      await postUrlEncoded("guild/cancel/apply", {
        uid: this.uid,
        ticket: this.ticket,
        guildId: this.guildId,
      }).then((res) => {
        if (res.code == 200) {
          uni.showToast({
            icon: "success",
            title: res.message,
          });

          if (this.guildList.length > 0) {
            this.guildList = [];
            // 查询公会列表
            this.getGuildList();
          }
        } else {
          uni.showToast({
            icon: "error",
            title: res.message,
          });
        }
      });
    },
    // 查看公会详情
    getDetail(item) {
      uni.navigateTo({
        url: `/pages/detail/detail?guildId=${item.guildId}`,
      });
    },
    // 滚动事件
    handleScroll(event) {
      const { scrollTop, scrollHeight, clientHeight } = event.target;

      if (scrollTop + clientHeight >= scrollHeight - 10 && !this.whetherLastPage) {
        if (this.isBottom) {
          this.isBottom = false;

          // 显示加载提示
          uni.showLoading({
            title: this.$t("loadText"),
          });

          if (this.isSearch) {
            this.pageNum += 1;
            this.getGuildList();
          } else {
            this.pageNum += 1;
            this.getSearch();
          }

          // 数据加载完成后关闭加载提示
          setTimeout(() => {
            uni.hideLoading();
          }, 2000); // 示例中设置为 2 秒
        }
      }
    },
    // 服务：获取公会信息
    async getGuildList() {
      await getRequest("guild/search", {
        uid: Number(this.uid),
        ticket: this.ticket,
        pageNum: this.pageNum,
        pageSize: 10,
        searchKey: "",
      })
        .then((res) => {
          if (res.code == 200) {
            const newItem = res.data.list;

            if (newItem == null) {
              this.guildList = this.guildList;
            } else {
              this.guildList = this.guildList.concat(newItem);
            }

            if (this.guildList.length > 0) {
              this.startCountdown();
            }

            // console.log(this.guildList)
            this.whetherLastPage = res.data.whetherLastPage;
            // console.log('whetherLastPage',this.whetherLastPage)
            this.isBottom = true;
          } else {
            uni.showToast({
              icon: "error",
              title: res.message,
            });
          }

          this.isLoading = true;
        })
        .catch((err) => {
          this.isLoading = false;
          uni.showToast({
            title: err.message,
            icon: "error",
          });
        });
    },
    // 服务：模糊搜索
    getSearch() {
      if (this.inputValue == "") {
        this.searchList = [];
        this.inputValue = "";
        this.isSearch = true;
        return;
      }

      this.searchList = [];

      getRequest("guild/search", {
        uid: Number(this.uid),
        ticket: this.ticket,
        pageNum: "",
        pageSize: "",
        searchKey: this.inputValue,
      }).then((res) => {
        if (res.code == 200) {
          const newItem = res.data.list;
          if (newItem) {
            this.searchList = this.searchList.concat(newItem);
            this.isExitData = true;
          } else {
            this.searchList = [];
            this.isExitData = false;
          }

          this.whetherLastPage = res.data.whetherLastPage;
          this.isBottom = true;
        } else {
          uni.showToast({
            icon: "error",
            title: res.message,
          });
        }

        this.isSearch = false;
      });
    },
    // 清空文本框
    clearVal() {
      this.inputValue = "";
      this.searchList = [];
      this.isSearch = true;
      this.isExitData = false;
      this.isShow = true;
    },
    // 倒计时
    getBtnText(val) {
      if (val == 0) {
        return this.$t("apply");
      } else {
        return this.$t("withdraw");
      }
    },
    // 跳转到指定页面
    nextPage() {
      uni.navigateTo({
        url: "/pages/uploadCard/uploadCard",
      });
    },
  },
};
</script>

<style scoped>
.union-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.nav-container-home {
  width: 100%;
  height: 3rem;
  box-sizing: border-box;
  padding: 0 1rem;
  margin-top: 2rem;
}

.nav-rightText {
  font-size: 0.8rem;
  color: rgba(34, 34, 34, 0.7);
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
  position: relative;
  background: #f6f7f9;
}

.backup-box {
  width: 100%;
  height: 20rem;
  /* background: url('@/static/apply/guild-create-bg@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/FqN453xsFqkUnf30Wf1SJkOFwPt7?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1");
  background-size: 100% 100%;
}

.safe-mainBox {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
}

.searchbox-container {
  padding: 0 1rem;
}

.search-container {
  width: 100%;
  height: 2.5rem;
  display: flex;
  align-items: center;
  margin: 0.5rem 0;
  border-radius: 50px;
  box-sizing: border-box;
  padding: 0 0.5rem;
  background: rgba(255, 255, 255, 0.5);
  border: 2px solid rgba(255, 255, 255, 1);
}

.search-input {
  width: calc(100% - 4rem);
  height: 100%;
  line-height: 2.5rem;
  box-sizing: border-box;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  color: #333;
}

.search-container .uni-input-input:placeholder {
  color: #878e9a !important;
}

.cancle-icon {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancle-icon img {
  width: 1.5rem;
  height: 1.5rem;
}

.searchDetail-container {
  width: 100%;
  height: calc(100% - 9rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.scroll-container {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 1rem;
  overflow: hidden;
  overflow-y: auto;
}

.list-detail {
  width: 100%;
  height: 100%;
}

.list-item {
  width: 100%;
  margin-bottom: 10px;
  box-sizing: border-box;
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.8rem;
  position: relative;
  border-radius: 10px;
}

.top-v1 {
  background: url("@/static/apply/topbg-v1@2x.png");
  background-size: 100% 100%;
}

.top-v2 {
  background: url("@/static/apply/topbg-v2@2x.png");
  background-size: 100% 100%;
}

.top-v3 {
  background: url("@/static/apply/topbg-v3@2x.png");
  background-size: 100% 100%;
}

.top-normal {
  background: #fff;
}

.left-list-detail {
  display: flex;
  align-items: center;
}

.list-info {
  display: flex;
  flex-direction: column;
  padding: 0 0.5rem;
  box-sizing: border-box;
}

.list-lable {
  display: flex;
  align-items: flex-end;
  width: 10rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.9rem;
  font-weight: 600;
  color: #000;
  padding-bottom: 10px;
}

.list-info-v2 {
  width: 100%;
  display: flex;
  align-items: center;
  color: #878e9a;
}

.member-count {
  min-width: 2rem;
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 5px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

.member-icon {
  width: 1rem;
  height: 1rem;
  margin: 0 2px;
  background: url("@/static/apply/memebrcount-icon@2x.png") no-repeat;
  background-size: 100% 100%;
}

.id-info {
  font-size: 0.8rem;
  padding: 0 10px;
}

.list-img {
  width: 4rem;
  height: 4rem;
}

.listImg-right {
  margin-right: 0.5rem;
}

.listImg-left {
  margin-left: 0.5rem;
}

.list-img img {
  width: 100%;
  height: 100%;
  border-radius: 5px;
}

.right-list-detail {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: absolute;
  top: 30%;
}

.right-op-btn {
  right: 0.8rem;
}

.left-op-btn {
  left: 0.8rem;
}

.operate-btn {
  min-width: 3.5rem;
  padding: 0.4rem 0.5rem;
  border-radius: 50px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.apply-btn {
  background: url("@/static/apply/apply-icon@2x.png");
  background-size: 100% 100%;
}

.withdraw-btn {
  background: #d8dadc;
}

.down-time {
  padding-top: 0.5rem;
}

.bottom-text-box {
  text-align: center;
  font-size: 0.8rem;
}

.no-data-box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-data-img {
  width: 80%;
  height: 15rem;
  background: url("../../static/noData.png") no-repeat;
  background-size: 100% 100%;
}
</style>
