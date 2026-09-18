<template>
  <view class="table-container">
    <!-- 表头 -->
    <view class="table-header">
      <view 
        v-for="(col, index) in columns" 
        :key="index" 
        class="header-cell"
      >
        {{ col}}
      </view>
    </view>

    <!-- 表格内容 -->
    <view class="table-body">
      <view 
        v-for="(row, rowIndex) in rows" 
        :key="rowIndex" 
        class="table-row"
      >
        <view 
          v-for="(cell, colIndex) in row" 
          :key="colIndex" 
          class="table-cell"
        >
          {{ cell }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: "CustomTable",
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
  },
};
</script>

<style scoped>
.table-container {
  width: 100%;
  border: 1px solid #ccc;
  box-sizing: border-box;
  overflow: hidden;

}

.table-header,
.table-row {
  display: flex;
}

.table-body{
	/* max-height: 12.5rem; */
	overflow-y: auto;
	overflow-x: hidden;
}

.header-cell{
	background:#FFE374;
}

.header-cell,
.table-cell {
  flex: 1;
  padding: 10rpx;
  border: 1px solid #8A4D35;
  text-align: center;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

.table-row:nth-child(odd){
	background: #F0B656;
}

.table-row:nth-child(even){
	background: #FFDB87;
}

.table-header {
  font-weight: 600;
  background-color: #fff;
}
</style>
