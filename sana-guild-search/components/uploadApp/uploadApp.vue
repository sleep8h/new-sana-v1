<template>
	<div class="uploadBox" @click="triggerFileInput">
		<div class="biguploadBox" v-if="isBig">
			<div class="uploadCardTop">
				<!-- 未上传 -->
				<div class="imageContent" v-if="isUploadImg">
					<div class="cardIconBig"></div>
					<text class="imageText">{{ $t('imgText') }}</text>
				</div>
				<!-- 已上传 -->
				<div class="showImageContent" v-else>
					<div class="cancel-upload" @click.stop="cancleImage()">
						<div class="cancel-img"></div>
					</div>
					<img :src="picCover" alt="" @click.stop="predivImage()" />
				</div>
			</div>
			<div class="uploadCardBtm">
				<img src="@/static/upload.png" alt="" />
				{{ $t('upload') }}
				<input
					type="file"
					ref="fileInput"
					accept="image/*"
					@change="handleFileChange"
				/>
			</div>
		</div>

		<!-- 小图 -->
		<div class="smUploadBox" v-else>
			<div class="cardBorderSm">
				<div class="cardIconSm" v-if="isUploadImg"></div>
				<div class="cardNoIcon" v-else>
					<div class="cancelNo-upload" @click.stop="cancleImage()">
						<div class="cancel-img"></div>
					</div>
					<img :src="picCover" alt="" @click.stop="predivImage()" />
				</div>
			</div>
		</div>

		<!-- 隐藏上传 input -->
					<!-- style="display: none" -->
		<input
			type="file"
			ref="fileInput"
			accept="image/*"
			@change="handleFileChange"

		/>
	</div>
</template>


<script>
import { uploadFile } from '@/utils/api.js';

export default {
	name: 'uploadApp',
	props: {
		isBig: {
			type: Boolean,
			default: false,
		},
		imgUrl: {
			type: String,
			default: '',
		},
	},
	data() {
		return {
			isUploadImg: true,
			picCover: '',
		};
	},
	emits: ['update:imgUrl'],
	watch: {
		imgUrl: {
			immediate: true,
			handler(newVal) {
				if (newVal) {
					this.picCover = newVal;
					this.isUploadImg = false;
				}
			},
		},
	},
	methods: {
		triggerFileInput() {
			this.$refs.fileInput && this.$refs.fileInput.click();
		},

		handleFileChange(event) {
			const file = event.target.files[0];
			if (!file) return;

			// 本地预览（URL.createObjectURL 更高效）
			this.picCover = URL.createObjectURL(file);
			this.isUploadImg = false;

			// 显示加载
			uni.showLoading({
				title: this.$t('uploadText') + '...',
				mask: true,
			});

			// 执行上传接口
			uploadFile('upload/file', file)
				.then((res) => {
					if (res.code === 200) {
						this.$emit('update:imgUrl', res.data); // 通知外部组件
					} else {
						uni.showToast({
							title: res.message || '上传失败',
							icon: 'none',
						});
					}
				})
				.catch(() => {
					uni.showToast({
						title: '上传失败',
						icon: 'none',
					});
				})
				.finally(() => {
					uni.hideLoading();
				});
		},

		cancleImage() {
			this.isUploadImg = true;
			this.picCover = '';
			this.$emit('update:imgUrl', '');
		},

		predivImage() {
			uni.previewImage({
				urls: [this.picCover],
			});
		},
	},
};
</script>

<style>
	.uploadBox {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.biguploadBox,
	.smUploadBox {
		width: 100%;
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		cursor: pointer;
		transition: all 0.3s ease;
	}


	.uploadCardTop,
	.uploadCardBtm {
		text-align: center;
	}

	.imageContent,
	.showImageContent {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
	}

	.imageContent .cardIconBig {
		width: 40px;
		height: 40px;
		background: url('@/static/bigImage.png') no-repeat center;
		background-size: contain;
	}

	.imageText {
		font-size: 12px;
		color: #666;
	}

	.showImageContent img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 6px;
	}

	.cancel-upload,
	.cancelNo-upload {
		position: absolute;
		top: 5px;
		right: 5px;
		width: 20px;
		height: 20px;
		background: rgba(0, 0, 0, 0.5);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.cancel-img {
		width: 12px;
		height: 12px;
		background: url('@/static/canceblack.png') no-repeat center;
		background-size: contain;
	}

	.uploadCardBtm {
		font-size: 14px;
		color: #333;
		margin-top: 8px;
	}

	input[type="file"] {
		display: none;
	}
</style>