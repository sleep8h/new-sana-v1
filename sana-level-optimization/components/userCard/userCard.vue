<template>
  <view :class="['level-cardBox', cardType == 0 ? 'bk-wealth' : 'bk-charm']">
    <view :class="['level-avatar', language != 'ar' ? 'lt-box' : 'rt-box']">
      <img :src="data.avatar" alt="" v-if="data.avatar != '' && data.avatar != null" />
      <img :src="defaultPic" alt="" v-else />
    </view>
    <view class="level-top">
      <view class="level-space"></view>
      <view class="level-info">
        <view class="level-row1">
          <view :class="['user-name', cardType == 0 ? 'name-wealth' : 'name-charm']">
            {{ data.nick || "sana user" }}
          </view>
          <view class="level-tag">
            <img :src="data.grpIconUrl" alt="" v-if="data.grpIconUrl != '' && data.grpIconUrl != null" />
          </view>
        </view>
        <!-- Need <text :class="['light-text',cardType == 0 ? 'light-wealth' : 'light-charm']">30000</text> Exp to Lv.19 -->
        <view class="level-row2">
          <text>
            {{ $t("levelTextPrefix") }}
            <text :class="['light-text', cardType == 0 ? 'light-wealth' : 'light-charm']">{{
              data.leftExperienceValue || 0
            }}</text>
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
  height: 9rem;
  background: #fff;
  border-radius: 10px;
  position: relative;
  padding: 1rem;
  box-sizing: border-box;
}

.bk-wealth {
  background: url("@/static/bk-wealth@2x.png") no-repeat;
  background-size: 100% 100%;
  color: #c5ac83;
}

.bk-charm {
  background: url("@/static/bk-charm@2x.png") no-repeat;
  background-size: 100% 100%;
  color: #c583a1;
}

.name-wealth {
  color: #ffdfa4;
}

.name-charm {
  color: #ffa4cd;
}

.light-wealth {
  color: #ddbf26 !important;
}

.light-charm {
  color: #d01381 !important;
}

.out-charm {
  background: rgba(255, 127, 188, 0.3);
}

.in-charm {
  background: linear-gradient(137deg, #c02a73 0%, #ff67aa 100%);
}

.out-wealth {
  background: rgba(255, 210, 127, 0.3);
}

.in-wealth {
  background: linear-gradient(137deg, #c0862a 0%, #ffca67 100%);
}

.level-avatar {
  width: 4.5rem;
  height: 4.5rem;
  border: 2px solid #fff;
  border-radius: 50%;
  position: absolute;
  top: -1rem;

  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
  }
}

.lt-box {
  left: 1rem;
}

.rt-box {
  right: 1rem;
}

.level-top {
  width: 100%;
  height: 4rem;
  display: flex;
  justify-content: space-around;
  align-items: center;

  .level-space {
    width: 6rem;
    height: 100%;
  }

  .level-info {
    width: calc(100% - 5rem);
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 0 0.2rem;
    box-sizing: border-box;

    .level-row1 {
      width: 100%;
      margin-bottom: 5px;
      display: flex;

      .user-name {
        font-size: 1.1rem;
        font-weight: 600;
        max-width: calc(100% - 3rem);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .level-tag {
        width: 3rem;
        height: 1.5rem;
        margin: 0 10px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    .level-row2 {
      font-size: 0.85rem;

      .light-text {
        font-weight: 600;
        font-size: 0.75rem;
        // margin: 0 5px;
      }
    }
  }
}

.level-bottom {
  width: 100%;
  height: calc(100% - 4rem);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;

  .level-text {
    width: 100%;
    height: 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.85rem;
    margin-bottom: 5px;
  }

  .progress-comp-box {
    width: 100%;
    height: 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;

    .progress-line-container {
      width: 100%;
      height: 10px;
      border-radius: 5px;

      .progress-line {
        height: 100%;
        border-radius: 5px;
      }
    }
  }
}
</style>
