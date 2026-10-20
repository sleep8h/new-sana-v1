<template>
  <view
    :class="[
      'table-container',
      cardType == 0 ? 'wealth-border' : 'charm-border',
      cardType == 0 ? 'wealth-text' : 'charm-text',
    ]"
  >
    <!-- 表头 -->
    <view :class="['table-header', cardType == 0 ? 'wealth-bg' : 'charm-bg']">
      <view v-for="(col, index) in columns" :key="index" :class="['header-cell', cardType == 0 ? 'wealth-line' : '']">
        {{ col }}
      </view>
    </view>

    <!-- 表格内容 -->
    <view class="table-body">
      <view v-for="(row, rowIndex) in rows" :key="rowIndex" class="table-row">
        <view
          v-for="(col, colIndex) in columns"
          :key="colIndex"
          :class="['table-cell', cardType == 0 ? 'wealth-line' : 'charm-line']"
        >
          <view v-if="getColumnKey(colIndex) == 'level'" class="level-cell">
            <text class="level-text">{{ row[getColumnKey(colIndex)] }}</text>
            <text v-if="row.exp" class="exp-text">({{ row.exp }})</text>
          </view>
          <img
            v-else
            :class="getColumnKey(colIndex) == 'picUrl' ? 'effect-img' : 'label-img'"
            :src="row[getColumnKey(colIndex)]"
            alt=""
            @click="getPreviewImage(row[getColumnKey(colIndex)])"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: "tableExcel",
  props: {
    columns: {
      type: Array,
      required: true,
      default: () => [],
    },
    rows: {
      type: Array,
      required: true,
      default: () => [],
    },
    cardType: {
      type: Number,
      default: 0,
    },
  },
  methods: {
    getPreviewImage(val) {
      this.$emit("getPreviewImage", val);
    },
    getColumnKey(colIndex) {
      // 根据列索引返回对应的属性键名
      const keyMap = ["level", "iconUrl", "picUrl"];
      return keyMap[colIndex];
    },
  },
};
</script>

<style scoped>
.table-container {
  width: 100%;
  /* border: 1px solid #ccc; */
  box-sizing: border-box;
  overflow: hidden;
  border-radius: 10px;
}

.charm-border {
  border: 1px solid #ff67aa;
}

.wealth-border {
  border: 1px solid #ffca67;
}

.wealth-line {
  border: 1px solid rgba(221, 183, 93, 0.1);
}

.charm-line {
  border: 1px solid rgba(221, 93, 151, 0.1);
}

.wealth-text {
  color: #ffdfa4;
}

.charm-text {
  color: #ffa4cd;
}

.table-header {
  display: flex;
}

.wealth-bg {
  background: url("@/static/table-wealth.png") no-repeat;
  background-size: 100% 100%;
}

.charm-bg {
  background: url("@/static/table-bg.png") no-repeat;
  background-size: 100% 100%;
}

.table-row {
  display: flex;
}

.table-body {
  overflow-y: auto;
  overflow-x: hidden;
}

.header-cell {
  flex: 1;
  padding: 10rpx;
  text-align: center;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: 600;
  border: 1px solid rgba(221, 183, 93, 0.1);
}

.table-cell {
  flex: 1;
  padding: 10rpx;
  text-align: center;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
}

.table-cell .label-img {
  width: 71px;
  height: 31px;
}

.table-cell .effect-img {
  width: 90%;
  height: auto;
}

.level-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.level-text {
  font-weight: 600;
  margin-bottom: 2px;
}

.exp-text {
  font-size: 0.7rem;
  opacity: 0.8;
}

.table-header {
  font-weight: 600;
  /* background-color: #fff; */
}
</style>
