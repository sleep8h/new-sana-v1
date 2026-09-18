<template>
	<div class="uploadBox">
		<div class="biguploadBox" v-if="isBig" @click="uploadImgCard(Mtype)">
			<!-- 上 -->
			<div class="uploadCardTop">
				<!-- 未上传 -->
				<div class="imageContent" v-if="isUploadImg">
					<div class="cardIconBig"></div>
					<text class="imageText">{{$t('imgText')}}</text>
				</div>
				<!-- 上传 -->
				<div class="showImageContent" v-else>
					<div class="cancel-upload" @click.stop="cancleImage()">
						<div class="cancel-img"></div>
					</div>
					<img :src="picCover" alt="" @click.stop="predivImage()" />
				</div>
			</div>
			<!-- 下 -->
			<div class="uploadCardBtm">
				<img src="@/static/upload.png" alt="" />{{$t('upload')}}
			</div>
		</div>


		<!--  -->
		<div class="smUploadBox" v-else>
			<!-- <button @click="uploadformData">默认自定义上传</button> -->
			<div class="cardBorderSm" @click="uploadImgCard(Mtype)">
				<div class="cardIconSm" v-if="isUploadImg">
				</div>
				<div class="cardNoIcon" v-else>
					<div class="cancelNo-upload" @click.stop="cancleImage()">
						<div class="cancel-img"></div>
					</div>
					<img :src="picCover" alt="" @click.stop="predivImage()" />
				</div>
			</div>
		</div>
	</div>
</template>

<script>
	import {
		getRequest,
		postFormData,
		postUrlEncoded,
		uploadFile,
		uploadBase64File
	} from '../../utils/api.js'
	export default {
		name: "uploadPic",
		props: {
			isBig: {
				type: Boolean,
				default: false
			},
			imgUrl: {
				type: String,
				default: ''
			},
			Mtype:{
				type:String,
				default:''
			}
			
		},
		data() {
			return {
				isUploadImg: true,
				picCover: '',
				uid: uni.getStorageSync('uid') || '',
				ticket: uni.getStorageSync('ticket') || '',
				language: uni.getStorageSync('language'),
				imgpath: '',
				base64String: '',
				basePic: ''
			};
		},
		emits: ['update:imgUrl'],
		watch: {
			imgUrl: {
				immediate: true,
				handler(newVal) {
					if (newVal) {
						this.picCover = newVal;
						// return newVal;
						this.isUploadImg = false;
					}
				}
			}
		},
		mounted() {
			// window.getBaseImg = this.getBaseImg.bind(this);
			if (!window.getBaseImg) {
			    window.getBaseImg = {};
			  }
			  window.getBaseImg[this.Mtype] = this.getBaseImg.bind(this);
			  console.log(window)
		},
		beforeUnmount() {
			// delete window.getBaseImg;
			 if (window.getBaseImg) {
			    delete window.getBaseImg[this.Mtype];
			  }
		},
		methods: {
			uploadImgCard(Mtype) {
				console.log('Mtype',Mtype)
				WebViewJavascriptBridge.showAvatarPopView(null, Mtype)
			},
			getBaseImg(type,val) {
				if (val != '') {
					uni.showToast({
						title: '上传成功',
						icon: 'success'
					});
					this.picCover = val;
					this.$emit('update:imgUrl', val);
					this.isUploadImg = false;
				} else {
					uni.showToast({
						title: '上传失败',
						icon: 'error'
					});
				}
			},
			// 图片取消
			cancleImage() {
				this.isUploadImg = true;
				this.picCover = '';
				this.$emit('update:imgUrl', '');
			},
			// 图片预览
			predivImage() {
				let picList = [];
				picList = [this.picCover];
				uni.previewImage({
					urls: picList,
				});
			},
			// 

			// end
		}

	}
</script>

<style>
	.Textbox {
		width: 100%;
		min-height: 2rem;
		height: auto;
		background: #f5f5f5;
		padding: 10px;
		margin-top: 10px;
		border-radius: 4px;
		box-sizing: border-box;
	}

	.base64-container {
		position: relative;
		width: 100%;
		display: flex;
		flex-direction: column;
	}

	.base64-content {
		width: 100%;
		word-break: break-all;
		white-space: pre-wrap;
		font-size: 12px;
		line-height: 1.5;
		color: #333;
		margin-bottom: 10px;
		padding: 5px;
		background: #fff;
		border: 1px solid #ddd;
		border-radius: 4px;
		max-height: 200px;
		overflow-y: auto;
	}

	.copy-button {
		position: absolute;
		top: 5px;
		right: 5px;
		padding: 5px 10px;
		background: #007AFF;
		color: white;
		border-radius: 4px;
		font-size: 12px;
		cursor: pointer;
		z-index: 1;
	}

	.copy-button:hover {
		background: #0056b3;
	}

	.copy-button:active {
		background: #004299;
	}

	.uploadBox {
		width: 100%;
		height: 100%;
	}

	.uploadCardTop {
		width: 100%;
		height: 10rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.showImageContent {
		width: 100%;
		height: 100%;
		position: relative;
	}

	.showImageContent img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.cancel-upload {
		width: 2rem;
		height: 2rem;
		line-height: 2rem;
		background: #ffffffcf;
		position: absolute;
		right: 0;
		text-align: center;
	}

	.cancel-img {
		width: 100%;
		height: 100%;
		background: url('../../static/canceblack.png') no-repeat;
		background-size: 100% 100%;
	}


	.imageContent {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.imageContent img {
		width: 100%;
		height: 100%;
	}

	.imageText {
		font-size: 0.85rem;
		color: #CFD0D9;
	}

	.uploadCardBtm {
		width: 100%;
		height: 2.5rem;
		box-sizing: border-box;
		border-bottom-left-radius: 2px;
		border-bottom-right-radius: 2px;
		background: #8E51FF;
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cardIconBig {
		width: 3rem;
		height: 3rem;
		background: url('../../static/bigImage.png') no-repeat;
		background-size: 100% 100%;
	}

	/*  */
	.smUploadBox {
		width: 100%;
		height: 100%
	}

	.cardUploadItem {
		width: 49.5%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-around;
	}

	.cardBorderSm {
		width: 100%;
		height: 6rem;
		box-sizing: border-box;
		border: 1px dashed #9FA2B3;
		border-radius: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cardNoIcon {
		width: 100%;
		height: 100%;
		position: relative;
	}

	.cardNoIcon img {
		width: 100%;
		height: 100%;
	}

	.cancelNo-upload {
		width: 2rem;
		height: 2rem;
		line-height: 2rem;
		background: #ffffffcf;
		position: absolute;
		right: 0;
		text-align: center;
	}

	.imageTextSm {
		font-size: 0.8rem;
		margin-top: 0.5rem;
	}

	/* 提交按钮 */
	.submit-box {
		width: 100%;
		height: 3rem;
		margin-top: 1rem;
	}

	.submit-bnt {
		background: linear-gradient(137deg, #D468FF 0%, #8E51FF 100%);
		border-radius: 2rem;
		color: #fff;
		font-size: 0.85rem;
	}

	.weight-tag {
		color: #E44D45;
	}

	.cardIconSm {
		width: 2rem;
		height: 2rem;
		background: url('../../static/minImage.png') no-repeat;
		background-size: 100% 100%;
	}
</style>