<template>
  <view :class="['level-cardBox', cardType == 0 ? 'bk-wealth' : 'bk-charm']">
    <view :class="['level-avatar', language != 'ar' ? 'lt-box' : 'rt-box']">
      <view class="avatar-frame"></view>
      <img class="avatar" :src="data.avatar" alt="" v-if="data.avatar != '' && data.avatar != null" />
      <img :src="defaultPic" alt="" v-else />
    </view>
    <view class="level-top">
      <view class="level-space"></view>
      <view class="level-info">
        <view class="level-row1">
          <view class="user-name">{{ data.nick || "sana user" }}</view>
        </view>
        <view class="level-row2">
          <text>
            {{ $t("levelTextPrefix") }}
            <text class="light-text">{{ data.leftExperienceValue || 0 }}</text>
            {{ $t("levelTextSuffix", { val: data.nextLevelName || 0 }) }}
          </text>
        </view>
      </view>
    </view>
    <view class="level-bottom">
      <view class="level-text">
        <text>{{ data.levelName || "LV.0" }}</text>
        <text>{{ (data.levelPercent * 100).toFixed(2) || 0 }}%</text>
      </view>
      <view class="progress-comp-box">
        <view :class="['progress-line-container', cardType == 0 ? 'out-wealth' : 'out-charm']">
          <view
            :class="['progress-line', cardType == 0 ? 'in-wealth' : 'in-charm']"
            :style="{ width: (data.levelPercent * 100).toFixed(2) + '%' }"
          ></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: "userCard",
  props: {
    cardType: {
      type: Number,
      default: 0,
    },
    data: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      value: 10,
      max: 100,
      defaultPic: "https://apitest.makilive.com/asset/image/sana_icon.png",
    };
  },
  computed: {
    language() {
      return this.$store.state.language;
    },
  },
};
</script>

<style lang="scss">
.level-cardBox {
  width: 100%;
  height: 151.5px;
  border-radius: 4px;
  position: relative;
  padding: 15px 0 21px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .level-avatar {
    width: 87.5px;
    height: 90px;
    position: absolute;
    top: -25.5px;
    .avatar-frame {
      position: absolute;
      width: 87.5px;
      height: 90px;
      top: 0;
      left: 0;
      background: url("@/static/new/avatar-frame.png") no-repeat;
      background-size: 100% 100%;
      z-index: 10;
    }
    .avatar {
      position: absolute;
      top: 16px;
      left: 16px;
      width: 68px;
      height: 68px;
      border-radius: 50%;
      z-index: 9;
    }
  }
  .lt-box {
    left: 0;
  }
  .rt-box {
    right: 0;
  }
}
.bk-wealth {
  background: url("@/static/new/wealth-card-bg.png") no-repeat;
  background-size: cover;
  color: #ffffff;
}

.bk-charm {
  background: url("@/static/new/charm-card-bg.png") no-repeat;
  background-size: cover;
  color: #ffffff;
}

.out-wealth {
  background: rgba(255, 210, 127, 0.3);
}

.in-wealth {
  background: linear-gradient(137deg, #c0862a 0%, #ffca67 100%);
}

.level-top {
  width: 100%;
  height: 39px;
  display: flex;
  justify-content: space-around;
  align-items: center;

  .level-space {
    width: 91.5px;
    height: 100%;
  }

  .level-info {
    width: calc(100% - 91.5px);
    height: 100%;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;

    .level-row1 {
      width: 100%;
      height: 21px;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .user-name {
        font-size: 12px;
        font-weight: normal;
        max-width: 100%;
        line-height: 21px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: #ffffff;
      }
    }

    .level-row2 {
      font-size: 13px;
      font-weight: 400;
      color: #929292;
      .light-text {
        font-size: 13px;
        color: #ffd17c;
      }
    }
  }
}

.level-bottom {
  width: 100%;
  height: 42px;
  box-sizing: border-box;
  padding: 0 28.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;

  .level-text {
    width: 100%;
    height: 21px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 15px;
  }

  .progress-comp-box {
    width: 100%;
    height: 21px;
    display: flex;
    align-items: center;
    justify-content: center;

    .progress-line-container {
      width: 100%;
      height: 7px;
      border-radius: 5px;
      background: #393333;
      .progress-line {
        height: 100%;
        height: 7px;
        border-radius: 5px;
      }
      .out-charm {
        background: linear-gradient(90deg, #f2e1ab 0%, #ffab58 100%);
      }
      .in-charm {
        background: linear-gradient(90deg, #ffaca5 0%, #ff70b4 100%);
      }
    }
  }
}
</style>
