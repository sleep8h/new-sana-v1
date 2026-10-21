<template>
  <view class="sub-box">
    <view :class="['left-line', cardType == 0 ? 'lf-wealth' : 'lf-charm']"></view>
    <view :class="['sub-text', cardType == 0 ? 'wealth-text' : 'charm-text']">{{ subName }}</view>
    <view :class="['right-line', cardType == 0 ? 'rt-wealth' : 'rt-charm']"></view>
  </view>
</template>

<script>
export default {
  name: "subTtitle",
  props: {
    cardType: {
      type: Number,
      default: 0,
    },
    subName: {
      type: String,
      default: "SubName",
    },
  },
  data() {
    return {};
  },
  computed: {
    language() {
      return this.$store.state.language;
    },
  },
};
</script>

<style lang="scss">
.sub-box {
  width: 100%;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  direction: ltr;
  .sub-text {
    font-size: 1rem;
    width: 145px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 400;
  }

  .left-line {
    width: 97px;
    height: 13.5px;
  }

  .right-line {
    width: 97px;
    height: 13.5px;
  }
}

.lf-wealth {
  background: url("@/static/new/wealth-arrows.png");
  background-size: 100% 100%;
}

.lf-charm {
  background: url("@/static/new/charm-arrows.png");
  background-size: 100% 100%;
}

.rt-wealth {
  background: url("@/static/new/wealth-arrows.png");
  background-size: 100% 100%;
  transform: rotate(180deg);
}

.rt-charm {
  background: url("@/static/new/charm-arrows.png");
  background-size: 100% 100%;
  transform: rotate(180deg);
}

.wealth-text {
  color: #ffd17c;
}

.charm-text {
  color: #ffaec5;
}
</style>
