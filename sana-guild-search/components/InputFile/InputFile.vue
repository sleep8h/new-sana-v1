<template>
  <div class="file-upload-container">
    <div class="upload-button" @click="chooseFile">
      点击上传文件
    </div>
  </div>
</template>


<script>
	import {postFormData} from '../../utils/api.js'
	export default {
		name:"InputFile",
		data() {
			return {
				
			};
		},
		methods:{
			chooseFile() {
				console.log('选择文件');
				// 使用 uni.chooseImage 代替 input 元素
				uni.chooseImage({
					count: 1, // 最多可以选择的图片张数
					sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
					sourceType: ['album', 'camera'], // 从相册选择或使用相机
					success: (res) => {
						console.log('选择文件成功:', res);
						// 获取临时文件路径
						const tempFilePath = res.tempFilePaths[0];
						console.log('临时文件路径:', tempFilePath);
						
						// 将临时文件路径转换为 File 对象
						this.getFileFromPath(tempFilePath);
					},
					fail: (err) => {
						console.error('选择文件失败:', err);
						uni.showToast({
							title: '选择文件失败',
							icon: 'none'
						});
					}
				});
			},
			
			// 将临时文件路径转换为 File 对象
			getFileFromPath(tempFilePath) {
				// 在 H5 环境中，可以使用 fetch 获取文件
				// if (uni.getSystemInfoSync().platform === 'web') {
					fetch(tempFilePath)
						.then(response => response.blob())
						.then(blob => {
							// 创建一个 File 对象
							const file = new File([blob], 'image.jpg', { type: 'image/jpeg' });
							this.uploadImag(file);
						})
						.catch(error => {
							console.error('获取文件失败:', error);
							uni.showToast({
								title: '获取文件失败',
								icon: 'none'
							});
						});
				// } else {
					// 在非 H5 环境中，直接使用 uploadFile 方法
					// this.uploadFile(tempFilePath);
				// }
			},
			
			// 使用 uni.uploadFile 上传文件
			uploadFile(tempFilePath) {
				console.log('开始上传文件:', tempFilePath);
				
			},
			
			async uploadImag(file) {
				try {
					console.log('开始上传文件:', file.name);
					const formData = new FormData();
					formData.append('file', file);
					console.log('FormData 已创建');
					const response = await postFormData('upload/file', formData);
					console.log('上传成功:', response);
					uni.showToast({
						title: '上传成功',
						icon: 'success'
					});
				} catch (error) {
					console.error('上传失败:', error);
					uni.showToast({
						title: '上传失败: ' + (error.message || '未知错误'),
						icon: 'none'
					});
				}
			}
		}
	}
</script>

<style>
.file-upload-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.upload-button {
  background-color: #007AFF;
  color: white;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
  text-align: center;
}

.upload-button:hover {
  background-color: #0056b3;
}
</style>