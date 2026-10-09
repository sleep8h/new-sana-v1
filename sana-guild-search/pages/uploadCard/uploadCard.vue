<template>
  <div class="home-container">
    <!-- 顶部安全区 -->
    <div class="safeTop" :style="{ height: safeTop + 'px' }"></div>
    <!-- 内容视图 -->
    <div class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
      <!-- 导航 -->
      <div class="nav-container-home">
        <navBar :isText="false" themeType="black" :dirArrow="dirChange" :rightLink="true" @onLeftClick="backPage">
          <template #center>{{ $t("title1") }}</template>
        </navBar>
      </div>
      <!-- 			<div class="scroll-contianer" v-if="loading">
				<LoadingMask :isLoading="loading" :loadingText="$t('loading')"></LoadingMask>
			</div> -->
      <!-- 滚动区域-->
      <!-- -else -->
      <div class="scroll-contianer">
        <!-- 上传图片 -->
        <div class="form-box coverCard">
          <!-- 封面 -->
          <div class="biguploadBox" @click="uploadImgCard('cover')">
            <div class="uploadCardTop">
              <div class="imageContent" v-if="!isUploadImgCover">
                <div class="cardIconBig"></div>
                <text class="imageText">{{ $t("imgText1") }}</text>
              </div>
              <div class="showImageContent" v-else>
                <div class="cancel-upload" @click.stop="cancleImage('cover')">
                  <div class="cancel-img"></div>
                </div>
                <img :src="agentData?.coverPicUrl || defaultPic" alt="" @click.stop="predivImage('cover')" />
              </div>
            </div>
            <div class="uploadCardBtm"><img src="@/static/upload.png" alt="" />{{ $t("upload") }}</div>
          </div>
        </div>
        <!-- 工会名称和国家 -->
        <div class="form-box">
          <div class="lable-name"><text class="weight-tag">*</text>{{ $t("lable1") }}</div>
          <div class="warn-text">{{ $t("warnText") }}</div>
          <div class="InputBox">
            <input type="text" :placeholder="$t('excuteText')" v-model="agentData.guildName" />
          </div>
          <div class="InputBox">
            <pickerArea :selectType="1" :dataCode="this.agentData.countryCode || this.code" @getCodeName="getAgentCode">
            </pickerArea>
          </div>
        </div>
        <!-- 身份证信息 -->
        <div class="form-box" v-if="labelShow">
          <div class="lable-name"><text class="weight-tag">*</text>{{ $t("cardText") }}</div>
          <div class="warn-text">{{ $t("cardWarn") }}</div>
          <div class="cardUpload">
            <div class="cardUploadItem">
              <!-- front -->
              <div class="cardBorderSm" @click="uploadImgCard('front')">
                <div class="cardIconSm" v-if="!isUploadImgFront"></div>
                <div class="cardNoIcon" v-else>
                  <div class="cancelNo-upload" @click.stop="cancleImage('front')">
                    <div class="cancel-img"></div>
                  </div>
                  <img :src="agentData.identityFront" alt="" @click.stop="predivImage('front')" />
                </div>
              </div>
              <text class="imageTextSm">{{ $t("cardFront") }}</text>
            </div>
            <!-- back -->
            <div class="cardUploadItem">
              <div class="cardBorderSm" @click="uploadImgCard('back')">
                <div class="cardIconSm" v-if="!isUploadImgBack"></div>
                <div class="cardNoIcon" v-else>
                  <div class="cancelNo-upload" @click.stop="cancleImage('back')">
                    <div class="cancel-img"></div>
                  </div>
                  <img :src="agentData.identityBack" alt="" @click.stop="predivImage('back')" />
                </div>
              </div>
              <text class="imageTextSm">{{ $t("cardBack") }}</text>
            </div>
          </div>
        </div>
        <div class="form-box">
          <div class="lable-name"><text class="weight-tag">*</text>{{ $t("lable2") }}</div>
          <div class="warn-text">{{ $t("warnText") }}</div>
          <!-- 电话 -->
          <div class="InputBox1">
            <div class="codeBox">
              <pickerArea :selectType="2" v-model:codeNum="codeNum" @getCodeNum="getCodeNumber"> </pickerArea>
            </div>
            <div class="phoneBox">
              <input type="number" :placeholder="$t('phone')" v-model="mobile" />
            </div>
          </div>
          <div class="InputBox">
            <input type="text" :placeholder="$t('address')" v-model="agentData.address" />
          </div>
        </div>
        <!-- 推荐人 -->
        <div class="form-box">
          <div class="lable-name">{{ $t("referee") }}</div>
          <div class="InputBox">
            <input type="number" :placeholder="$t('placeText')" v-model="agentData.inviteErbanNo" />
          </div>
        </div>
        <!-- 推荐人 -->
        <div class="form-box" v-if="!labelShow">
          <div class="lable-name">{{ $t("inviteCode") }}</div>
          <div class="InputBox">
            <input :disabled="!labelShow" :placeholder="$t('placeText')" v-model="agentData.inviteCode" />
          </div>
        </div>
        <!-- 按钮：提交审核 -->
        <div class="submit-box">
          <button
            class="submit-btn"
            :class="{
              'submit-bg': agentData.status == 2 || agentData.status == 3,
              'disabled-bg': agentData.status == 0 || agentData.status == 1,
            }"
            :disabled="agentData.status == 0 || agentData.status == 1"
            @click="createAgent"
          >
            {{ btntext(agentData.status) }}
          </button>
        </div>
        <!-- END -->
      </div>
    </div>
    <!-- 底部安全区 -->
    <div class="safeBottom" :style="{ height: safeBottom + 'px' }"></div>
  </div>
</template>

<script>
import { getRequest, postUrlEncoded } from "../../utils/api.js";
import navBar from "../../components/navBar/navBar.vue";
import uploadPic from "../../components/uploadPic/uploadPic.vue";
import uploadApp from "../../components/uploadApp/uploadApp.vue";
import pickerAreaVue from "../../components/pickerArea/pickerArea.vue";
import KoInput from "../../components/KoInput/KoInput.vue";
import LoadingMask from "../../components/LoadingMask/LoadingMask.vue";
import InputFile from "../../components/InputFile/InputFile.vue";
export default {
  data() {
    return {
      defaultPic: "https://apitest.makilive.com/asset/image/sana_icon.png",
      dirChange: uni.getStorageSync("dirChange"),
      safeTop: uni.getStorageSync("safeTop") || 0,
      safeBottom: uni.getStorageSync("safeBottom") || 0,
      safeContent: uni.getStorageSync("safeContent") || 0,
      whetherLastPage: false,
      pageNum: 1,
      pageSearchNum: 1,
      isBottom: false,
      platform: uni.getStorageSync("platform"),
      selectedText: "",
      isUploadImg: true,
      isUploadImgFront: true,
      isUploadImgBack: true,
      picCover: "",
      picFront: "",
      picBack: "",
      showDropdown: false,
      selectActive: "", // 用来控制当前选中的项
      activeItem: {},
      scrollPosition: 0,
      itemHeight: 50, // 每个选项的高度
      activeIndex: 0, // 当前选中的索引
      visible: true,
      agentData: {
        guildName: "",
        coverPicUrl: "",
        identityFront: "",
        identityBack: "",
        inviteErbanNo: "",
        countryCode: "",
        phone: "",
        address: "",
        status: 0,
        inviteCode: "",
      },
      mobile: "",
      codeNum: "",
      loading: true,
      isUploadImgCover: false,
      isUploadImgFront: false,
      isUploadImgBack: false,
      labelShow: true,
    };
  },
  async onLoad() {
    await this.checkAgent();

    if (this.$store.state.erbanNo != "") {
      this.labelShow = false;
      this.agentData.inviteErbanNo = this.$store.state.erbanNo;
      this.agentData.inviteCode = this.$store.state.inviteCode;
    }
  },
  created() {
    this.checkPlatform();
  },
  mounted() {
    window.getBaseImg = this.getBaseImg.bind(this);
  },
  beforeUnmount() {
    delete window.getBaseImg;
  },
  computed: {
    uid() {
      return this.$store.state.uid;
    },
    ticket() {
      return this.$store.state.ticket;
    },
    language() {
      return this.$store.state.language;
    },
    code() {
      return this.$store.state.code;
    },
  },
  methods: {
    checkPlatform() {
      if (this.platform === "ios") {
        console.log("ios回退预处理");
        window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
        setTimeout(() => {
          // WKWebViewJavascriptBridge.registerHandler('getBaseImg', function(data) {
          // 	getBaseImg(data.type, data.url)
          // })

          window.webkit.messageHandlers.registerHandler.postMessage("getBaseImg", function (data) {
            getBaseImg(data.type, data.url);
          });
        }, 1000);
      }
    },
    //
    getCountry() {
      getRequest("country/info/list", {
        uid: this.uid,
        searchKey: "",
      }).then((res) => {
        const countryList = res.data;
        uni.setStorageSync("countryList", countryList);
      });
    },
    // 调用移动端方法打开相册
    uploadImgCard(type) {
      if (this.platform === "android") {
        WebViewJavascriptBridge.showAvatarPopView(null, type);
      } else if (this.platform === "ios") {
        // WKWebViewJavascriptBridge.callHandler('showAvatarPopView', {
        // 	'type': type
        // })
        window.webkit.messageHandlers.showAvatarPopView.postMessage({
          type: type,
        });
      }
    },
    // 移动端调用H5传递图片地址
    getBaseImg(type, val) {
      if (val != "") {
        uni.showToast({
          title: "上传成功",
          icon: "success",
        });
        if (type == "cover") {
          this.agentData.coverPicUrl = val;
          this.isUploadImgCover = true;
        } else if (type == "front") {
          this.agentData.identityFront = val;
          this.isUploadImgFront = true;
        } else if (type == "back") {
          this.agentData.identityBack = val;
          this.isUploadImgBack = true;
        }
      } else {
        uni.showToast({
          title: "上传失败",
          icon: "error",
        });
      }
    },
    // 图片取消
    cancleImage(type) {
      if (type == "cover") {
        this.agentData.coverPicUrl = "";
        this.isUploadImgCover = false;
      } else if (type == "front") {
        this.agentData.identityFront = "";
        this.isUploadImgFront = false;
      } else if (type == "back") {
        this.agentData.identityBack = "";
        this.isUploadImgBack = false;
      }
    },
    // 图片预览
    predivImage(type) {
      let picList = [];
      let viewPic = "";
      if (type == "cover") {
        viewPic = this.agentData.coverPicUrl;
      } else if (type == "front") {
        viewPic = this.agentData.identityFront;
      } else if (type == "back") {
        viewPic = this.agentData.identityBack;
      }
      picList = [viewPic];
      uni.previewImage({
        urls: picList,
      });
    },
    // 联动-国家简称+区号
    getAgentCode(codeName, codeNum) {
      this.agentData.countryCode = codeName;
      this.codeNum = codeNum;
    },
    // 获取区号
    getCodeNumber(data) {
      this.codeNum = data;
    },
    // 返回首页
    backPage() {
      if (this.labelShow) {
        uni.navigateBack({
          delta: 1,
        });
      } else {
        if (this.platform === "android") {
          WebViewJavascriptBridge.backToFront(null, null);
        } else if (this.platform === "ios") {
          // WKWebViewJavascriptBridge.callHandler('backToFront')
          window.webkit.messageHandlers.backToFront.postMessage(null);
        }
      }
    },
    // 检查状态
    async checkAgent() {
      if (!this.uid & !this.ticket) {
        return;
      }

      await getRequest("guild/apply/info", {
        uid: this.uid,
        ticket: this.ticket,
      })
        .then((res) => {
          this.loading = false;
          if (res.code == 200) {
            this.agentData = res.data;

            // 根据获取到的 URL 更新显示标志位
            if (this.agentData.coverPicUrl) {
              this.isUploadImgCover = true;
            } else {
              this.isUploadImgCover = false; // 如果没有URL，确保是false
            }

            if (this.agentData.identityFront) {
              this.isUploadImgFront = true;
            } else {
              this.isUploadImgFront = false;
            }

            if (this.agentData.identityBack) {
              this.isUploadImgBack = true;
            } else {
              this.isUploadImgBack = false;
            }

            if (this.agentData.phone) {
              const phone = this.agentData.phone;
              const [countryCode, number] = phone.split("-");
              this.codeNum = countryCode;
              this.mobile = number;
            }

            // 处理inviteErbanNo为null的情况
            if (this.agentData.inviteErbanNo === null) {
              this.agentData.inviteErbanNo = "";
            }
          } else {
            uni.showToast({
              title: res.message,
              icon: "error",
            });
          }
        })
        .catch((error) => {
          this.loading = false;
          uni.showToast({
            title: error.message,
            icon: "error",
          });
        });
    },
    // 按钮状态
    btntext(val) {
      if (val == 0) {
        //审核中
        return this.$t("btnload");
      } else if (val == 1) {
        //审核通过
        return this.$t("btnPass");
      } else if (val == 2) {
        //审核不通过
        return this.$t("btnNo");
      } else if (val == 3) {
        return this.$t("btnText");
      }
    },
    // 创建公会
    createAgent() {
      if (this.agentData.status == 0 || this.agentData.status == 1) {
        uni.showToast({
          title: this.$t("checkStatus"),
          icon: "error",
        });
        return;
      }

      // 表单验证
      if (!this.agentData.guildName) {
        uni.showToast({
          title: this.$t("pleaseInput") + this.$t("lable1"),
          icon: "none",
        });
        return;
      }

      if (!this.agentData.countryCode) {
        uni.showToast({
          title: this.$t("pleaseInput") + this.$t("lable1"),
          icon: "none",
        });
        return;
      }

      if (this.labelShow) {
        if (!this.agentData.identityFront || !this.agentData.identityBack) {
          uni.showToast({
            title: this.$t("pleaseUpload") + this.$t("cardText"),
            icon: "none",
          });
          return;
        }
      }

      if (!this.codeNum || !this.mobile) {
        uni.showToast({
          title: this.$t("pleaseInput") + this.$t("lable2"),
          icon: "none",
        });
        return;
      }

      if (!this.agentData.address) {
        uni.showToast({
          title: this.$t("pleaseInput") + this.$t("address"),
          icon: "none",
        });
        return;
      }

      uni.showLoading({
        title: this.$t("loading"),
        mask: true,
      });

      let params = {
        uid: this.uid,
        ticket: this.ticket,
        guildName: this.agentData.guildName,
        coverPicUrl: this.agentData.coverPicUrl || "",
        identityFront: this.agentData.identityFront,
        identityBack: this.agentData.identityBack,
        inviteErbanNo: this.agentData.inviteErbanNo,
        countryCode: this.agentData.countryCode,
        phone: this.codeNum + "-" + this.mobile,
        address: this.agentData.address,
      };

      if (!this.labelShow) {
        params = {
          uid: this.uid,
          ticket: this.ticket,
          guildName: this.agentData.guildName,
          coverPicUrl: this.agentData.coverPicUrl || "",
          inviteErbanNo: this.agentData.inviteErbanNo,
          countryCode: this.agentData.countryCode,
          phone: this.codeNum + "-" + this.mobile,
          address: this.agentData.address,
          inviteCode: this.agentData.inviteCode,
        };
      }

      // console.log(params)
      let api = "guild/create/apply";
      if (!this.labelShow) {
        api = "guild/sub/v2/create/guild";
      }

      console.log(api, params);
      uni.hideLoading();

      postUrlEncoded(api, params)
        .then((res) => {
          uni.hideLoading();
          if (res.code == 200) {
            uni.showToast({
              title: this.$t("createText"),
              icon: "success",
            });
            // 提交后状态变为审核中
            this.agentData.status = 0;
          } else {
            uni.showToast({
              title: this.$t("createError") + res.message,
              icon: "error",
            });
          }
        })
        .catch((err) => {
          uni.hideLoading();
          uni.showToast({
            title: "Net Error:" + err.message,
            icon: "error",
          });
        });
    },
  },
};
</script>

<style scoped>
/* 基础配置 */
.home-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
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

/* 导航栏配置 */

.nav-container-home {
  width: 100%;
  height: 3rem;
  box-sizing: border-box;
  padding: 0 1rem;
}

.nav-rightText {
  font-size: 0.85rem;
}

/*  */
.scroll-contianer {
  width: 100%;
  height: calc(100% - 3rem);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 1rem;
  box-sizing: border-box;
}

.form-box {
  margin-bottom: 1rem;
}

.lable-name {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.warn-text {
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
  color: #9fa2b3;
}

.InputBox {
  width: 100%;
  height: 3rem;
  background: #f3f3f3;
  margin-bottom: 0.5rem;
}

.disable-InputBox {
  width: 100%;
  height: 3rem;
  background: #cfd0d9;
  margin-bottom: 0.5rem;
}

.InputBox input {
  width: 100%;
  height: 100%;
  line-height: 3rem;
  font-size: 0.85rem;
  padding: 0.5rem;
  box-sizing: border-box;
}

.InputBox1 {
  width: 100%;
  height: 3rem;
  margin-bottom: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.codeBox {
  width: 6rem;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  background: #f3f3f3;
}

.phoneBox {
  width: calc(100% - 6.5rem);
  height: 100%;
  background: #f3f3f3;
}

.phoneBox input {
  width: 100%;
  height: 100%;
  line-height: 3rem;
  font-size: 0.85rem;
  padding: 0.5rem;
  box-sizing: border-box;
}

.selector {
  width: 100%;
  height: 100%;
  line-height: 3rem;
  box-sizing: border-box;
  padding: 0 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.SelectBox {
  width: 100%;
  height: 3rem;
  background: #f3f3f3;
  margin-bottom: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pickerList {
  width: 100%;
}

.selector-content {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.select-icon {
  width: 2rem;
  height: 2rem;
}

.select-icon img {
  width: 100%;
  height: 100%;
}

.select-normal {
  width: calc(100% - 2rem);
  height: 100%;
  font-size: 0.85rem;
  color: gray;
}

.cardIconBig {
  width: 3rem;
  height: 3rem;
  background: url("../../static/bigImage.png") no-repeat;
  background-size: 100% 100%;
}

.cardIconSm {
  width: 2rem;
  height: 2rem;
  background: url("../../static/minImage.png") no-repeat;
  background-size: 100% 100%;
}

.coverCard {
  border: 1px dashed #9fa2b3;
  border-bottom: 0;
  border-radius: 10px;
  box-sizing: border-box;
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

/*  */
.cardUpload {
  width: 100%;
  display: flex;
  justify-content: space-between;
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

.submit-btn {
  width: 100%;
  border-radius: 2rem;
  color: #fff;
  font-size: 0.85rem;
}

.submit-bg {
  background: linear-gradient(137deg, #d468ff 0%, #8e51ff 100%);
  color: #fff;
}

.disabled-bg {
  background-color: #e6e8ec;
  color: #a3a4ad;
  border: 0;
}

uni-button[disabled] {
  background: #e6e8ec;
  color: #a3a4ad;
  border: 0;
}

uni-button::after {
  border: 0;
}

.weight-tag {
  color: #e44d45;
}

/*  */
.dropdown-shadowbox {
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.dropdown-overlay {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
}

.dropdown {
  width: 100%;
  background: #fff;
  padding: 1rem;
  border-radius: 8px 8px 0 0;
  box-sizing: border-box;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1rem;
}

.dropdown-options {
  max-height: 280px;
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  padding: 150px 0;
  box-sizing: border-box;
}

.dropdown-option {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  scroll-snap-align: center;
  transition: all 0.3s ease;
  color: #ccc;
  /* 默认字体颜色 */
}

.dropdown-option.selected {
  font-weight: bold;
  color: #000;
  /* 选中字体颜色 */
}

.dropdown-option.active {
  font-weight: bold;
  color: #000;
  /* 中间区域字体颜色 */
}

.confrimBtn {
  color: #936aff;
}

.cancleBtn {
  color: rgba(0, 0, 0, 0.6);
}
</style>
