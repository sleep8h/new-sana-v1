<template>
	<div class="apply-container">
		<div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
		<div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }" v-show="isShow">
			<!-- 导航栏 -->
			<div class="nav-div">
				<navBar :isText="false"  :rightLink="true" @onLeftClick="back">
					<template #center>{{$t('MeberManger')}}</template>
				</navBar>
			</div>
			<!-- 搜索栏目-->
			<div class="member-box">
				<!-- 成员数量 -->
				<div class="member-info">
					{{$t('member')}}: {{list.memberCount || 0}} / {{list.memberCountMax || 0}}
				</div>
				<div class="member-search">
					<div class="search-icon">
						<img src="/static/icon/search.png" alt="" />
					</div>
					<input type="text" :placeholder="$t('searchTips')" class="searchInput" v-model="inputValue"
						@confirm="doSearch" />
					<div class="cancle-icon" v-if="this.inputValue !='' ? isCancle : ''" @click="clearSearch">
						<img src="/static/icon/cancel@2x.png" alt="" />
					</div>
				</div>
				<!--  -->
			</div>
			<!-- 申请列表 -->
			<div class="memberDetail-container" @scroll="handleScroll">
				<div class="memberScroll-container">
					<!-- 显示界面 -->
					<div class="member-list" v-show="this.isSearch" >
						<div class="member-item" v-if="this.memberList" v-for="item in memberList">
							<div class="left-member">
								<div class="left-img">
									<img :src="item.avatar" alt="" />
								</div>
								<div class="left-userinfo">
									<text class="left-font-username">{{item.nick}}</text>
									<text class="left-normal-id">ID:{{item.pawaId || 0}}</text>
								</div>
							</div>
							<div class="right-member" v-show="this.isSearch">
								<div class="remove-btn" @click="getRemove(item)">
									<!-- 'Remove' -->
									{{item.memberRole == 1 ? '': $t('removeBtn')}}
								</div>
								<div class="right-time">
									{{$t('joinDate')}} : {{formatTimestampToDate(item.joinTime)}}
								</div>
							</div>
						</div>
						<div class="nodata-box" v-if="!this.memberList">
							no data
						</div>
					</div>
					<!-- 搜索界面 -->
					<div class="member-list"  v-show="!this.isSearch">
						<div class="member-item" v-if="this.searchList"  v-for="item in searchList">
							<div class="left-member">
								<div class="left-img">
									<img :src="item.avatar" alt="" />
								</div>
								<div class="left-userinfo">
									<text class="left-font-username">{{item.nick}}123</text>
									<text class="left-normal-id">ID:{{item.pawaId}}</text>
								</div>
							</div>
							<div class="right-member">
								<div class="remove-btn" @click="getRemove(item)">
									{{item.memberRole == 1 ? '': $t('removeBtn')}}
								</div>
								<div class="right-time">
									{{$t('joinDate')}}:{{formatTimestampToDate(item.joinTime)}}
								</div>
							</div>
						</div>
						<div class="nodata-box" v-if="!this.searchList">
							no data
						</div>
					</div>
					<!--  -->

					<!-- member-list -->
					<div class="bottom-remark" v-show="isBottom && this.memberList.length > 20">{{$t('bottomText')}}
					</div>
				</div>
			</div>

		</div>
		<div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>
	</div>
	<!--  -->
	<!-- 弹窗 -->
	<div v-if="showPopup" class="popup-overlay">
		<div class="popup-content">
			<div class="popup-title">
				{{$t('tips')}}
			</div>
			<div class="popup-text">
				<text>{{$t('isMemebr')}}:{{nick}},</text>
				<text>ID:{{pawaid}} {{$t('removeMember')}} ?</text>
			</div>
			<div class="popup-actions">
				<button @click="closePopup">{{$t('cancle')}}</button>
				<button @click="confirmAction">{{$t('confirm')}}</button>
			</div>
		</div>
	</div>
	<!--  -->
</template>

<script>
	import {
		reactive
	} from 'vue'
	import {
		getRequest,
		postUrlEncoded
	} from '../../../utils/api';
	export default {
		data() {
			return {
				safeTop: uni.getStorageSync('safeTop') || 0,
				safeBottom: uni.getStorageSync('safeBottom') || 0,
				safeContent: uni.getStorageSync('safeContent') || 0,
				list: uni.getStorageSync('list'),
				whetherLastPage: false,
				pageNum: 1,
				isBottom: false,
				countdown: '', // 显示倒计时
				targetTime: 0, // 后端传来的目标时间戳
				timer: null, // 定时器ID
				memberList: [],
				searchList: [],
				isSearch: true,
				inputValue: '',
				showPopup: false, //(转账-回收)公共弹窗展示
				nick: '',
				pawaid: '',
				memberUid: '',
				deviceId: uni.getStorageSync('deviceId') || 0,
				isCancle: true,
				isShow:false

			}
		},
		async mounted() {
			try{
				await this.getMemberList();
				this.isShow = true
			}catch{
				this.isShow = true
			}
		},
		computed:{
			uid() {
				return this.$store.state.uid;
			},
			ticket() {
				return this.$store.state.ticket;
			},
			language() {
				return this.$store.state.language;
			},
			dirChange(){
				return this.$store.state.dirChange;
			}
		},
		methods: {
			// 返回首页
			back() {
				uni.navigateBack({delta:1})
			},
			// 清理输入框
			clearSearch() {
				this.inputValue = '';
				this.isSearch = true;
			},
			// 获取成员列表
			async getMemberList() {

				await getRequest('guild/member/list', {
					uid: this.uid,
					ticket: this.ticket,
					pageNum: this.pageNum,
					pageSize: 20,
					searchId: ''
				}).then(res => {
					if (res.code == 200) {


						const newItem = res.data.list;

						if (newItem) {
							this.memberList = this.memberList
								.concat(newItem)
								.sort((a, b) => b.joinTime - a.joinTime);
						} else {
							this.memberList = [];
							// this.memberList = newItem;
						}

						// console.log(this.memberList)

						this.whetherLastPage = res.data.whetherLastPage;
						this.isBottom = true;
					} else {
						uni.showToast({
							icon: 'error',
							title: res.message
						});
					}
				})
			},
			// 触底加载
			handleScroll(event) {
				const {
					scrollTop,
					scrollHeight,
					clientHeight
				} = event.target;

				if (scrollTop + clientHeight >= scrollHeight - 10 && !this.whetherLastPage) {

					if (this.isBottom) {
						this.pageNum += 1;
						this.isBottom = false;
						this.getMemberList()
					}
				}
			},
			// 日期格式处理:年-月-日
			formatTimestampToDate(timestamp) {
				const date = new Date(timestamp);
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份从0开始
				const day = String(date.getDate()).padStart(2, '0');
				return `${year}.${month}.${day}`;
			},
			// 搜索
			doSearch() {

				if (this.inputValue == '') {
					this.searchList = [];
					this.inputValue = '';
					this.isSearch = true;
					return;
				}

				getRequest('guild/member/list', {
					uid: this.uid,
					ticket: this.ticket,
					pageNum: this.pageNum,
					pageSize: 20,
					searchId: this.inputValue
				}).then(res => {
					if (res.code == 200) {
						const newItem = res.data.list;

						// 过滤掉已存在的项
						const filteredNewItem = newItem.filter(item => {
							return !this.searchList.some(existingItem => existingItem.uid === item.uid); // 
						});

						if (filteredNewItem.length > 0) {
							this.searchList = this.searchList
								.concat(filteredNewItem)
								.sort((a, b) => b.joinTime - a.joinTime);
						}

						this.whetherLastPage = res.data.whetherLastPage;
						this.isBottom = true;
					} else {
						uni.showToast({
							icon: 'error',
							title: res.message
						});
					}
				})

				this.isSearch = false;
			},
			// 移除界面弹窗
			getRemove(item) {
				// console.log(item)
				this.nick = item.nick;
				this.pawaid = item.pawaId;
				this.memberUid = item.uid;
				this.showPopup = true;
				console.log(this.memberUid)
			},
			// 服务:移除成员
			getRemoveUser() {
				
			 
				postUrlEncoded('guild/member/kick/out', {
					uid: this.uid,
					ticket: this.ticket,
					memberUid: this.memberUid,
					deviceId: this.deviceId
				}).then(res => {
					if (res.code == 200) {

						this.list.memberCount -= 1;
						uni.setStorageSync('list', this.list);
						if (this.memberList && Array.isArray(this.memberList)) {
							this.memberList = this.memberList.filter(item => item.uid !== this.memberUid);
						}
						
						uni.showToast({
							icon: 'success',
							title: res.message
						})

					} else {
						uni.showToast({
							icon: 'error',
							title: res.message
						})
					}
				})
			},
			// 弹窗-关闭按钮
			closePopup() {
				this.showPopup = false;
				this.memberUid = '';
				this.nick = '';
				this.memberUid = '';
			},
			// 弹窗-确认按钮
			confirmAction() {
				this.getRemoveUser();
				this.closePopup();
			},
			// END
		},
		// 

	}
</script>

<style>
	.apply-container {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;

	}

	.safeTop {
		width: 100%;
	}

	.safeBottom {
		width: 100%;
		position: fixed;
		bottom: 0;
		background: #fff;
	}

	.safeContent {
		width: 100%;

	}

	.contentPadding {
		box-sizing: border-box;
		padding: 0 1rem;
	}

	.nav-div {
		height: 3rem;
		display: flex;
		align-items: center;
		background: #fff;
		box-sizing: border-box;
		padding: 0 0.8rem;
	}

	.order-back {
		width: 1.5rem;
		height: 1.5rem;
	}

	.order-back img {
		width: 100%;
		height: 100%;
	}

	.nav-div-title {
		width: calc(100vw - 1.5rem);
		text-align: center;
		font-size: 1rem;
		font-weight: 600;
	}

	/* 成员信息-搜索框 */
	.member-box {
		width: 100%;
		height: 7rem;
		padding: 1rem;
		box-sizing: border-box;
	}

	.member-info {
		width: 100%;
		height: 2rem;
		font-weight: 600;
		font-size: 0.9rem;
	}

	.member-search {
		width: 100%;
		display: flex;
		align-items: center;
		height: 2.5rem;
		box-sizing: border-box;
		padding: 0 1rem;
		border-radius: 50px;
		background: #F3F3F3;
	}

	.search-icon,
	.cancle-icon {
		width: 2rem;
		height: 2rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.search-icon img {
		width: 1.5rem;
		height: 1.5rem;
	}

	.cancle-icon img {
		width: 1.5rem;
		height: 1.5rem;
	}

	.searchInput {
		width: calc(100% - 4rem);
		height: 100%;
		box-sizing: border-box;
		padding: 0 1rem;
	}

	.uni-input-placeholder {
		color: #9FA2B3;
		font-size: 0.85rem!important;
	}

	/* 列表 */
	.memberDetail-container {
		width: 100%;
		height: calc(100% - 10rem);
		overflow: hidden;
		overflow-y: auto;
	}

	.memberScroll-container {
		width: 100%;
		height: 100%;
		padding:0 1rem 1rem;
		box-sizing: border-box;
	}

	.member-item {
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 0;
		border-bottom: 1px solid #efefef;
	}
	
	.member-item:last-child{
		border-bottom: 0;
	}

	.left-member {
		width: 55%;
		display: flex;
		align-items: center;
	}

	.left-img {
		width: 3rem;
		height: 3rem;
		background: #fff;
		border-radius: 50px;
	}

	.left-img img {
		width: 100%;
		height: 100%;
		border-radius: 100%;
	}

	.left-userinfo {
		width: calc(100% - 3rem);
		display: flex;
		flex-direction: column;
		padding:0 1rem;
		box-sizing: border-box;
	}

	.left-font-username {
		width: 100%;
		height: 1.5rem;
		overflow: hidden;
		text-overflow: ellipsis;
		text-wrap: nowrap;
		/* background: pink; */
		font-weight: 600;
		font-size: 1rem;
		color: #1E2531;
	}

	.left-normal-id {
		font-size: 0.8rem;
		padding-top: 0.5rem;
		color: #9FA2B3;
	}

	.right-member {
		width: 45%;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: space-around;
	}

	.remove-btn {
		color: #936AFF;
		font-size: 0.85rem;
	}

	.right-time {
		font-size: 0.8rem;
		padding-top: 0.5rem;
		color: #9FA2B3;
	}

	.nodata-box {
		text-align: center;
		font-size: 1rem;
	}

	/*  */
	/*遮罩层*/
	.popup-overlay {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		justify-content: center;
		align-items: center;
		z-index: 999;
	}

	/* 弹出框 */
	.popup-content {
		width: 80vw;
		max-width: 30rem;
		height: auto;
		background-color: white;
		border-radius: 0.75rem;
		padding: 1rem;
		text-align: center;
		box-sizing: border-box;
		box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
	}

	.popup-title {
		width: 100%;
		height: 2rem;
		font-size: 1.2rem;
		text-align: center;
	}

	.popup-text {
		width: 100%;
		height: auto;
		padding: 0.5rem 0 1.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: 1rem;
	}


	.popup-content text {
		padding: 0.25rem 0;
	}

	.popup-actions {
		display: flex;
		justify-content: space-around;
	}

	.popup-actions button {
		width: 6.25rem;
		height: 2rem;
		line-height: 2rem;
		border-radius: 1.5625rem;
		font-size: 1rem;
		background: rgba(207, 208, 217, 0.5);
		color: #9FA2B3;
	}

	.popup-actions button:last-child {
		background-color: #836cff;
		color: #fff;
	}

	uni-button:after {
		border: none;
	}
	
	.bottom-remark{
		font-size: 0.8rem;
		display: flex;
		justify-content: center;
		align-items: center;
		color: #bbb8b8;
	}
</style>