<template>
  <view class="table-container">
	  <!--  -->
	<view class="" v-if="tableType == '1'">
		<!-- 表头 -->
		<view class="table-header-v1">
		  <view 
		    v-for="(col, index) in columns" 
		    :key="index" 
		    class="header-cell-v1"
		  >
		    {{ col}}
		  </view>
		</view>
		
		<!-- 表格内容 -->
		<view class="table-body">
		  <view 
		    v-for="(row, rowIndex) in rows" 
		    :key="rowIndex" 
		    class="table-row-v1"
		  >
		    <view 
		      v-for="(cell, colIndex) in row" 
		      :key="colIndex" 
		      class="table-cell-v1"
		    >
		      {{ cell }}
		    </view>
		  </view>
		</view>
	</view>
	<!--  -->
	<view class="" v-if="tableType == '2'">
		<!-- 表头 -->
		<view class="table-header-v2">
		  <view 
		    v-for="(col, index) in columns" 
		    :key="index" 
		    class="header-cell-v2"
		  >
		    {{ col}}
		  </view>
		</view>
		
		<!-- 表格内容 -->
		<view class="table-body">
		  <view 
		    v-for="(row, rowIndex) in rows" 
		    :key="rowIndex" 
		    class="table-row-v2"
		  >
		    <view 
		      v-for="(cell, colIndex) in row" 
		      :key="colIndex" 
		      class="table-cell-v2"
		    >
		      {{ cell }}
		    </view>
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
	tableType:{
		type:String,
		default:'1'
	}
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

.table-header-v1,
.table-row-v1 {
  display: flex;
}

.table-header-v1 {
  font-weight: 600;
  background-color: #fff;
}

.table-body{
	/* max-height: 12.5rem; */
	overflow-y: auto;
	overflow-x: hidden;
}

.header-cell-v2{
	background:#FFE374;
}

.header-cell-v1,
.table-cell-v1 {
  flex: 1;
  padding: 10rpx;
  border: 1px solid #F1F1F4;
  text-align: center;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}


/*  */
.table-header-v2,
.table-row-v2 {
  display: flex;
}


.table-body{
	/* max-height: 12.5rem; */
	overflow-y: auto;
	overflow-x: hidden;
}

.header-cell-v2{
	background:#FFE374;
}

.header-cell-v2,
.table-cell-v2 {
  flex: 1;
  padding: 10rpx;
  border: 1px solid #8D543E;
  text-align: center;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}
.table-row-v2:nth-child(odd){
	background: #F0B656;
}

.table-row-v2:nth-child(even){
	background: #FFDB87;
}


</style>
