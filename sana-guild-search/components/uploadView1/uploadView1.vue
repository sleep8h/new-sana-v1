<template>
  <div class="uploadBox">
    <div class="biguploadBox" v-if="isBig">
      <!-- 上 -->
      <div class="uploadCardTop" @click="uploadImgCard('cover')">
        <!-- 未上传 -->
        <div class="imageContent" v-if="isUploadImg">
          <div class="cardIconBig"></div>
          <text class="imageText">{{ $t("imgText") }}</text>
        </div>
        <!-- 上传 -->
        <div class="showImageContent" v-else>
          <div class="cancel-upload" @click.stop="cancleImage('cover')">
            <div class="cancel-img"></div>
          </div>
          <img :src="picCover" alt="" @click.stop="predivImage('cover')" />
        </div>
      </div>
      <!-- 下 -->
      <div class="uploadCardBtm"><img src="@/static/upload.png" alt="" />{{ $t("upload") }}</div>
    </div>

    <!--  -->
    <div class="smUploadBox" v-else="isBig">
      <div class="cardBorderSm">
        <div class="cardIconSm" v-if="isUploadImg"></div>

        <div class="cardNoIcon" v-else>
          <div class="cancelNo-upload" @click.stop="cancleImage('cover')">
            <div class="cancel-img"></div>
          </div>
          <img :src="picCover" alt="" @click.stop="predivImage('cover')" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getRequest, postFormData, postUrlEncoded } from "../../utils/api.js";
export default {
  name: "uploadView1",
  props: {
    isBig: {
      type: Boolean,
      default: false,
    },
    imgUrl: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      isUploadImg: true,
      picCover: "",
      uid: uni.getStorageSync("uid") || "",
      ticket: uni.getStorageSync("ticket") || "",
      language: uni.getStorageSync("language"),
    };
  },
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
    uploadImgCard(val) {
      uni.chooseImage({
        count: 1,
        sizeType: ["original", "compressed"],
        sourceType: ["album"],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          console.log(tempFilePath);
          uni.uploadFile({
            url: "https://apitest.makilive.com/upload/file",
            filePath: tempFilePath,
            name: "file",
            header: {
              "Content-Type": "multipart/form-data",
            },
            success: (uploadRes) => {
              const result = JSON.parse(uploadRes.data);
              if (result.code === 200) {
                this.picCover = result.data.url;
                this.isUploadImg = false;
              } else {
                uni.showToast({
                  title: result.message || "上传失败",
                  icon: "none",
                });
              }
            },
            fail: (err) => {
              console.error("上传失败:", err);
              uni.showToast({
                title: "上传失败",
                icon: "none",
              });
            },
          });
        },
      });
    },
    // 图片取消
    cancleImage(val) {
      console.log("取消");
      this.isUploadImg = true;
      this.picCover = "";
    },
    // 图片预览
    predivImage(val) {
      let picList = [];
      picList = [this.picCover];
      uni.predivImage({
        urls: picList,
      });
    },
  },
};
</script>

<style>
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
  background: url("../../static/canceblack.png") no-repeat;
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

.imageText {
  font-size: 0.85rem;
  color: #cfd0d9;
}

.uploadCardBtm {
  width: 100%;
  height: 2.5rem;
  box-sizing: border-box;
  border-bottom-left-radius: 2px;
  border-bottom-right-radius: 2px;
  background: #8e51ff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cardIconBig {
  width: 3rem;
  height: 3rem;
  background: url("../../static/bigImage.png") no-repeat;
  background-size: 100% 100%;
}

/*  */
.smUploadBox {
  width: 100%;
  height: 100%;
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
  border: 1px dashed #9fa2b3;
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
  background: linear-gradient(137deg, #d468ff 0%, #8e51ff 100%);
  border-radius: 2rem;
  color: #fff;
  font-size: 0.85rem;
}

.weight-tag {
  color: #e44d45;
}

.cardIconSm {
  width: 2rem;
  height: 2rem;
  background: url("../../static/minImage.png") no-repeat;
  background-size: 100% 100%;
}
</style>
