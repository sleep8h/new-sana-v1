<template>
  <div class="subIncome-container">
    <div class="backup-bg"></div>
    <div class="subIncome-content">
      <!-- 导航栏 -->
      <div class="nav-container">
        <navBar :isText="false" :rightLink="true" color="none" @onLeftClick="handleLeftClick">
          <template #center>{{ $t("subIncome") }}</template>
        </navBar>
      </div>
      <div class="income-box">
        <!-- 卡片 -->
        <div class="income-card">
          <div class="scope-box" @click="getTimeScope">
            {{ $t("scope") }}: {{ currentTimeRange }}
            <div class="down-arrow" :class="{ rotate: showTime }"></div>
            <div class="scope-list" v-if="showTime">
              <div class="scope-arrow"></div>
              <div
                class="scope-time-item"
                v-for="(item, index) in timeRanges"
                :key="index"
                @click.stop="getTimeRange(item, $event)"
                :class="{ 'scope-time-active': item.display === currentTimeRange }"
              >
                {{ item.display }}
              </div>
            </div>
          </div>
          <div class="income-money">
            <div class="income-total">{{ list.diamondNumSum || 0 }}</div>
            <div class="income-label">{{ $t("totalIcome") }}</div>
          </div>
        </div>
        <!-- 滚动区域 -->
        <div class="sub-guildincome-box">
          <div
            v-if="list.subGuilds && list.subGuilds.length > 0"
            class="sub-guild-item"
            v-for="(item, index) in list.subGuilds"
            :key="index"
          >
            <div class="sub-info">
              <div class="sub-rd">{{ index + 1 }}</div>
              <div class="sub-cover">
                <img :src="item.avatar || defaultSana" alt="" />
              </div>
              <div class="sub-userBox">
                <div class="sub-guildInfo">
                  <p class="sub-name">{{ item?.guildName || "guildName" }}</p>
                  <p class="sub-id">ID:{{ item.guildId }}</p>
                </div>
                <div class="sub-icnome">{{ item.diamond || 0 }}</div>
              </div>
            </div>
            <button v-if="item.status != 0" class="remove-btn" @click="removeStatus(item.guildId)">Remove</button>
          </div>
          <div class="no-data" v-else>{{ $t("nodata") }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from "vue";
import { getRequest, postUrlEncoded } from "../../../utils/api.js";

export default {
  data() {
    return {
      safeTop: uni.getStorageSync("safeTop") || 0,
      safeBottom: uni.getStorageSync("safeBottom") || 0,
      safeContent: uni.getStorageSync("safeContent") || 0,
      isBottom: false,
      pageNum: 1,
      isShow: false,
      defaultSana: "https://apitest.makilive.com/asset/image/sana_icon.png",
      list: {},
      showTime: false,
      timeRanges: [],
      currentTimeRange: "",
      selectedDate: "",
    };
  },
  computed: {
    //
    uid() {
      return this.$store.state.uid;
    },
    ticket() {
      return this.$store.state.ticket;
    },
    language() {
      return this.$store.state.language;
    },
    appid() {
      return this.$store.state.appid;
    },
  },
  created() {},
  mounted() {
    this.initTimeRanges();
    this.getSubGuildIncome();
  },
  methods: {
    handleLeftClick() {
      uni.navigateBack({
        delta: 1,
      });
    },
    handleScroll(event) {
      const { scrollTop, scrollHeight, clientHeight } = event.target;

      if (scrollTop + clientHeight >= scrollHeight - 10) {
        // 防止多次触发
        if (this.isBottom) {
          this.pageNum += 1;
          this.isBottom = false;
          // 滚动到底部时加载更多数据
          // this.loadData();
        }
      }
    },
    getSubGuildIncome() {
      postUrlEncoded("guild/sub/v2/get/diamond", {
        uid: this.uid,
        ticket: this.ticket,
        time: this.selectedDate,
      }).then((res) => {
        if (res.code == 200) {
          this.list = res.data;
        }
      });
    },
    getTimeScope() {
      this.showTime = !this.showTime;
    },
    getTimeRange(timeItem, event) {
      // 阻止事件冒泡
      if (event) {
        event.stopPropagation();
      }

      this.currentTimeRange = timeItem.display;
      this.selectedDate = timeItem.startDate;
      this.showTime = false;
      console.log(this.currentTimeRange, this.selectedDate);
      // 重新获取数据
      this.getSubGuildIncome();
    },
    // 初始化时间范围
    initTimeRanges() {
      const today = new Date();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth(); // 0-based (0=1月, 8=9月)
      const ranges = [];

      // 生成当月+前两个月的时间范围 (共3个月，每月2个时间段 = 6个选项)
      for (let monthOffset = 2; monthOffset >= 0; monthOffset--) {
        const targetMonth = currentMonth - monthOffset;
        const targetYear = targetMonth < 0 ? currentYear - 1 : currentYear;
        const adjustedMonth = targetMonth < 0 ? targetMonth + 12 : targetMonth;

        // 获取该月的天数
        const daysInMonth = new Date(targetYear, adjustedMonth + 1, 0).getDate();

        // 第一个时间段：1-15日
        const firstHalfStart = new Date(targetYear, adjustedMonth, 1);
        const firstHalfEnd = new Date(targetYear, adjustedMonth, 15);

        ranges.push({
          display: `${this.formatDateToMMDD(firstHalfStart)}-${this.formatDateToMMDD(firstHalfEnd)}`,
          startDate: this.formatDateToAPI(firstHalfStart),
          startDateObj: firstHalfStart,
          endDateObj: firstHalfEnd,
        });

        // 第二个时间段：16日-月末
        const secondHalfStart = new Date(targetYear, adjustedMonth, 16);
        const secondHalfEnd = new Date(targetYear, adjustedMonth, daysInMonth);

        ranges.push({
          display: `${this.formatDateToMMDD(secondHalfStart)}-${this.formatDateToMMDD(secondHalfEnd)}`,
          startDate: this.formatDateToAPI(secondHalfStart),
          startDateObj: secondHalfStart,
          endDateObj: secondHalfEnd,
        });
      }

      this.timeRanges = ranges;
      // 设置默认选中当月份当天时间所属的时间范围
      if (ranges.length > 0) {
        const today = new Date();
        const currentDay = today.getDate();

        // 判断当天属于前半月还是后半月
        let defaultIndex = ranges.length - 1; // 默认选择最后一个

        if (currentDay <= 15) {
          // 当天在前半月 (1-15日)，选择倒数第二个范围
          defaultIndex = ranges.length - 2;
        } else {
          // 当天在后半月 (16-月末)，选择最后一个范围
          defaultIndex = ranges.length - 1;
        }

        // 确保索引有效
        defaultIndex = Math.max(0, Math.min(defaultIndex, ranges.length - 1));

        this.currentTimeRange = ranges[defaultIndex].display;
        this.selectedDate = ranges[defaultIndex].startDate;
      }
    },
    // 格式化日期为 MMDD 格式
    formatDateToMMDD(date) {
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${month}${day}`;
    },
    // 格式化日期为 API 需要的格式 YYYY-MM-DD
    formatDateToAPI(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    removeStatus(guildId) {
      // 可选：调用 API 通知服务器
      postUrlEncoded("guild/sub/v2/relieve", {
        uid: this.uid,
        ticket: this.ticket,
        subGuild: guildId,
      })
        .then((res) => {
          if (res.code == 200) {
            if (this.list.subGuilds && Array.isArray(this.list.subGuilds)) {
              this.list.subGuilds = this.list.subGuilds.filter((item) => item.guildId !== guildId);
              this.list.diamondNumSum = this.list.subGuilds.reduce((sum, item) => sum + (item.diamond || 0), 0);
            }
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
  },
};
</script>

<style>
.subIncome-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.backup-bg {
  width: 100%;
  height: 15rem;
  /* background: url('@/static/guild/main/backup-bg@2x.png') no-repeat; */
  background: url("https://file.sanalive.online/FpAigeef_wT1_64pUOvJlzCJFF75?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1")
    no-repeat;
  background-size: 100% 100%;
}

.subIncome-content {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
}

.nav-container {
  width: 100%;
  height: 3rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 0.8rem;
  margin-top: 3rem;
}

.income-box {
  width: 100%;
  height: calc(100% - 6rem);
  padding: 0 1rem;
  box-sizing: border-box;
}

.income-card {
  width: 100%;
  height: 8rem;
  background: url("@/static/guild/main/income-card@2x.png") no-repeat;
  background-size: 100% 100%;
  padding: 1rem;
  box-sizing: border-box;
}

.scope-box {
  width: 100%;
  height: 2rem;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  position: relative;
  cursor: pointer;
  font-size: 0.9rem;
}

.scope-list {
  position: absolute;
  width: 9.5rem;
  padding: 0.5rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  top: 2rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.scope-arrow {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-bottom: 8px solid #fff;
}

.scope-time-item {
  width: 100%;
  padding: 8px 0;
  text-align: center;
  color: #878e9a;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.scope-time-item:hover {
  background-color: #f5f5f5;
}

.scope-time-active {
  color: #222222;
  background-color: #e8f4ff;
  font-weight: 600;
}

.down-arrow {
  width: 1rem;
  height: 1rem;
  background: url("@/static/guild/main/down-arrow@2x.png") no-repeat;
  background-size: 100% 100%;
  transition: transform 0.3s ease;
}

.down-arrow.rotate {
  transform: rotate(180deg);
}

.income-money {
  width: 100%;
  height: calc(100% - 2rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.income-total {
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 5px;
}

.income-label {
  font-size: 0.85rem;
}

/*  */
.sub-guildincome-box {
  width: 100%;
  height: calc(100% - 8rem);
  padding: 1rem 0.5rem;
  box-sizing: border-box;
}

.sub-guild-item {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.no-data {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.sub-cover {
  width: 3rem;
  height: 3rem;
}

.sub-cover img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.sub-name {
  font-size: 0.9rem;
  margin-bottom: 2px;
}

.sub-id {
  color: #878e9a;
  font-size: 0.75rem;
}

.sub-info {
  width: calc(100% - 4rem);
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
}

.sub-userBox {
  width: calc(100% - 4rem);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sub-icnome {
  margin: 0 0.5rem;
  font-size: 0.85rem;
  color: #1e2531;
  font-weight: 600;
}

.remove-btn {
  width: 5rem;
  height: 2rem;
  font-size: 0.85rem;
  background-color: #ff4a74;
  color: #fff;
  border-radius: 50px;
  margin: 0;
  padding: 0;
}
</style>
