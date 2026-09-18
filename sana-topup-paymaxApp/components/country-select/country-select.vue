<template>
	<view class="select-box">
		<view class="country-label" v-if="countryList" @click="getList">
			<view class="selcect-leftBox">
				<view class="countryImg">
					<img v-if="countryIcon" :src="countryIcon" alt="" />
				</view>
				<view class="countryName">
					{{ countryName || defaultCountryName}}
				</view>
			</view>
			<view class="selcect-rightBox">
				<!-- :class="this.language != 'ar' ? 'down-right' : 'down-left'" -->
				<view class="down-arrow">
				</view>
			</view>
		</view>

		<!-- :class="this.language != 'ar' ?  'country-left' : 'country-right'" -->
		<view class="country-list" v-if="isShow">
			<view class="country-item" v-for="(item, index) in countryList" :key="item.code"
				@click="getCountry(item, index)" :class="{ selectedPicker: selectedIndex === index }">
				<view class="iconImg">
					<img :src="item.countryIcon" alt="" />
				</view>
				<text>{{item.country}}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		getRequest
	} from '../../utils/newapi.js'
	export default {
		name: "country-select",
		props:{
			codeName:{
				type:String,
				default:'BR'
			}
		},
		data() {
			return {
				countryName: "",
				countryIcon:"",
				isShow: false,
				selectedIndex: 0, // 默认选中第一个国家
				defaultCountryName: 'Brazil', // 默认国家名
				countryList: uni.getStorageSync('countryList') || [],
				language: uni.getStorageSync('language') || 'en'
			};
		},
		mounted() {
			this.getCountryList();
		},
		methods: {
			getList() {
				this.isShow = !this.isShow;
			},
			getCountry(item, index) {
				// console.log(item,index);//Proxy(Object) {country: 'Indonesia', code: 'ID'} 1
				this.countryName = item.country;
				this.countryIcon = item.countryIcon;
				this.selectedIndex = index;
				this.isShow = false;
				// console.log(this.countryName,this.countryIcon,this.selectedIndex)
				this.$emit('selectCountry', item.code);
			},
			// 获取国家列表
			getCountryList() {
				// console.log('初始化国家列表')
				getRequest('/chargeProd/paymax/country').then(res => {
					if (res.code == 200) {
						this.countryList = res.data;
						uni.setStorageSync('countryList', this.countryList);
						// this.getCountry(this.countryList[0],0)
						const newItem = this.countryList.find(item => item.code == this.codeName)
						// console.log(newItem);
						this.countryName = newItem.country;
						this.countryIcon = newItem.countryIcon;
					}
				})
			},
		}
	}
</script>

<style>
	.select-box {
		width: 100%;
		height: 100%;

	}


	.country-label {
		width: 100%;
		height: 2rem;
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 0.3rem 0.5rem;
		box-sizing: border-box;

		border-radius: 2rem;
		background-color: #e9e1ff;
		border: 0.1rem solid #936AFF;
	}

	.country-list {
		width: 8.5rem;
		height: 10rem;
		padding: 0 0.5rem;
		box-sizing: border-box;
		position: absolute;
		z-index: 100;
		background: #fff;
		overflow-y: auto;
	}

	.selcect-leftBox {
		display: flex;
		align-items: center;
	}


	.countryImg {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
	}

	.countryImg img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}



	.countryName {
		text-overflow: ellipsis;
		text-wrap: nowrap;
		overflow: hidden;
		color: #323233;
		font-size: 0.75rem;
		margin: 0 0.5rem;
	}

	.selcect-rightBox {
		width: 1rem;
		height: 100%;
		/* background: #fff; */
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
	}

	.down-arrow {
		width: 0;
		height: 0;
		border-left: 0.3rem solid transparent;
		border-right: 0.3rem solid transparent;
		border-bottom: 0.3rem solid transparent;
		border-top: 0.3rem solid #936AFF;
		position: absolute;
		top: 40%;
	}

	/* .down-right{
			right: 1rem;
		}
		
		.down-left{
			left: 1rem;
		} */


	.country-item {
		width: 100%;
		text-align: left;
		padding: 0.8rem 0.5rem;
		box-sizing: border-box;
		
		font-size: 0.8rem;
		border-bottom: 0.1rem solid #999;
		display: flex;
		align-items: center;
	}

	.country-item:last-child {
		border: 0;
	}
	
	.iconImg{
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
	}
	
	.iconImg img{
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}
	
	.country-item text{
		/* margin: 0 0.2rem; */
		text-wrap: wrap;
	}

	.selectedPicker {
		color: #936AFF;
		border-bottom: 1px solid #936AFF;

	}
	
	
</style>