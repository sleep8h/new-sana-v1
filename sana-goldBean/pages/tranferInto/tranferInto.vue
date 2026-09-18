<template>
  <view class="tranfer-container">
    <!-- 安全区顶部  -->
    <view class="safeTop" :style="{ height: safeTop + 'px' }"></view>
    <!-- 安全区内容  -->
    <view class="safeContent" :style="{ height: 'calc(100% - ' + safeContent + 'px)' }">
      <!-- 导航栏 -->
      <view class="nav-container">
        <view class="nav-back" @click="handleLeftClick">
          <img v-if="language != 'ar'" src="../../static/arrow.png" alt="" />
          <img v-else src="../../static/rightArrow.png" alt="" />
        </view>
        <view class="nav-title">{{ $t("wtTitle") }}</view>
      </view>
      <!--  -->
      <view class="form-container" v-show="isLoading">
        <!-- RealName 名称 -->
        <InputField :label="$t('trRealName')" v-model="formData.realName" :placeholder="$t('realNamePlaceholder')" />
        <!-- Contact Adress地址 -->
        <InputField
          :label="$t('trAddress')"
          v-model="formData.address"
          :placeholder="$t('contactAddressPlaceholder')"
        />
        <!-- Phone电话号码 -->
        <InputField
          :label="$t('trPhone')"
          v-model="formData.phone"
          type="number"
          :placeholder="$t('phonePlaceholder')"
        />

        <!-- Channel 提现方式 -->
        <!-- 	<DropdownSelect :label="$t('trChannel')" :options="dropList" v-model="formData.withdrawalMethod"
					@selectTap="getChangeMethod" /> -->
        <DropdownSelect1
          :label="$t('trChannel')"
          :options="dropList"
          v-model="formData.withdrawalMethod"
          @selectTap="getChangeMethod"
        />

        <!-- Country 国家 -->
        <!-- <view class="bankTranferBox" v-if="isShow">
          <CountrySelect
            :label="'Country'"
            :options="countryList"
            v-model="formData.country"
            @selectTap="getChangeInput"
          />
        </view> -->
        <!-- BanKCode Bank列表 -->
        <!-- <view class="bankTranferBox" v-if="isShow">
          <InputField
            :label="'BanCode'"
            v-model="formData.accountNumber"
          />
        </view> -->
        <!-- Email邮箱 -->
        <!-- <view class="bankTranferBox" v-if="isShow">
          <InputField
            :label="'E-mail'"
            v-model="formData.accountNumber"
          />
        </view> -->

        <!-- Account 提现账号 -->
        <!-- 5849183960558491839605 -->
        <InputField :label="accountLabel" v-model="formData.accountNumber" :placeholder="$t('accountPlaceholder')" />
        <view v-if="vaildText" class="account-validText">{{ vaildMessage }}</view>

        <!-- QID  qidFlag为true时候显示-->
        <InputField v-if="qidFlag" label="QID" placeholder="QID" v-model="formData.qId" />

        <view class="save-btn">
          <button @click="getSave">{{ $t("saveBtn") }}</button>
        </view>

        <!-- <view class="bankTranferBox" v-if="isShow">
          <view class="form-item">
            <view class="from-label-name">Bank Phone</view>
            <view class="from-input-box" v-if="!this.mutiPhone">
              <input type="number" v-model="formData.mobile" />
            </view>
            <view class="from-input-box1" v-if="this.mutiPhone">
              <view class="form-input-code"> {{ code }} - </view>
              <view class="from-input-phone">
                <input type="number" v-model="formData.mobile" />
              </view>
            </view>
          </view>
        </view> -->
      </view>
    </view>
    <!-- 安全区底部 -->
    <view class="safeBottom bgcolor" :style="{ height: safeBottom + 'px' }"></view>
    <!--  -->
    <Toast :message="toastMessage" :visible="isToastVisible" :width="toastWidth" />
  </view>
</template>
1
<script>
import { getRequest, postUrlEncoded } from "../../utils/api.js";
import DropdownSelect1 from "../../components/uniComponent/DropdownSelect1/DropdownSelect1.vue";
import DropdownSelect from "../../components/uniComponent/DropdownSelect/DropdownSelect.vue";
import InputField from "../../components/uniComponent/InputField/InputField.vue";
import navBar from "../../components/uniComponent/navBar/navBar.vue";
import Toast from "../../components/uniComponent/Toast/Toast.vue";
import CountrySelect from "../../components/uniComponent/CountrySelect/CountrySelect.vue";

export default {
  components: {
    DropdownSelect1,
    DropdownSelect,
    InputField,
    navBar,
    Toast,
    CountrySelect,
  },
  data() {
    return {
      safeTop: uni.getStorageSync("safeTop") || 0,
      safeBottom: uni.getStorageSync("safeBottom") || 0,
      safeContent: uni.getStorageSync("safeContent") || 0,
      // language: '',
      formData: {
        realName: "",
        address: "",
        accountNumber: "",
        withdrawalMethod: "",
        phone: "",
      },
      //
      country: "",
      mobile: "",
      code: 0, //区号
      email: "",
      bankCode: "", //银行卡编码SBIN0005966(提现方式:BrankTranfer,国家:India,Indonesia)
      bankName: "", //银行名称(提现方式:BrankTranfer,国家:Pakistan)
      // bankCodeList:[],
      mutiPhone: false,
      //
      // dropList: [], //提现方式列表
      dropList: uni.getStorageSync("dropList"),
      // showSaveButton: true,
      vaildText: false, //校验文本
      vaildMessage: "",
      isToastVisible: false,
      toastMessage: "",
      toastWidth: 300, // 自定义宽度
      isForm: 0, //是否已填写过表单,1为已填写
      accountLabel: "Account",
      //
      isKeyboardVisible: false, // 模拟键盘是否弹出
      isAccountCheck: false,
      // isShow: false,
      isLoading: true,
      qidFlag: false,
      channelCode: "",
    };
  },
  watch: {
    // 监听 withdrawalMethod 和 accountNumber 的变化
    "formData.withdrawalMethod": function (newValue) {
      this.checkWithdrawalMethod(newValue);
    },
  },
  computed: {
    isFormValid() {
      return Object.values(this.formData).every((field) => {
        console.log(this.formData, "this.formData");
        console.log(field, "field");
        return field && field.trim() !== "";
      });
    },
    uid() {
      return this.$store.state.uid;
    },
    ticket() {
      return this.$store.state.ticket;
    },
    language() {
      return this.$store.state.language;
    },
  },
  onLoad(query) {
    // console.log('onLoad')
    // this.language = uni.getStorageSync('language')
    this.isForm = query.val; // 获取传递的参数 'value'
  },
  created() {
    // console.log('created')
    this.accountLabel = this.$t("trAccount");
    // this.getPayChannel();
  },
  mounted() {
    console.log("mounted");
    if (this.isForm == 1) {
      //绑定账户
      this.isLoading = false;
      this.saveFormData();
    }
  },
  methods: {
    //
    getChangeInput(e) {
      // console.log('父', e)
      // console.log(this.formData.country)
      this.codePhone(e.code);
    },
    // 手机区号
    codePhone(val) {
      console.log(val);
      if (val == "CH") {
        this.code = "86";
        this.mutiPhone = true;
      } else if (val == "ar") {
        this.code = "086";
        this.mutiPhone = true;
      } else if (val == "IN") {
        this.code = "09";
        this.mutiPhone = true;
      } else {
        this.mutiPhone = false;
      }
    },
    // Toast弹窗信息
    showCustomToast(errorText) {
      this.toastMessage = errorText;
      this.isToastVisible = true;
      setTimeout(() => {
        this.isToastVisible = false;
      }, 4000); // 4秒后自动隐藏
    },
    // 校验 withdrawalMethod 值
    checkWithdrawalMethod(value) {
      // 如果 withdrawalMethod 为 15、16 或 17，则需要进行特别的校验
      if (["17", "18", "19", "21", "22", "24"].includes(value)) {
        this.vaildText = true;
        this.vaildMessage = this.getMessageForMethod(value);
        // this.showCustomToast(this.vaildMessage)
      } else {
        this.vaildText = false;
        this.vaildMessage = "";
      }
    },
    // 获取 withdrawalMethod 对应的提示校验文本
    getMessageForMethod(value) {
      switch (value) {
        case "17":
          return this.$t("danaID-vaild");
        case "18":
          return this.$t("gcash-valid");
        case "19":
          return this.$t("pix-email-valid");
        case "21":
          return this.$t("vodafone-valid");
        case "22":
          return this.$t("easyPaisa-valid");
        default:
          return "";
      }
    },
    // 校验 accountNumber
    validateAccount(value) {
      const { withdrawalMethod } = this.formData;
      let isValid = false;
      if (withdrawalMethod === "17") {
        isValid = /^08\d{7,12}$/.test(value); // 08开头9-14位数字
      } else if (withdrawalMethod === "18") {
        isValid = /^09\d{9}$/.test(value); // 09开头11位数字
      } else if (withdrawalMethod === "19") {
        // isValid = /^\d{11}$/.test(value); // 11位数字或邮箱
        isValid = /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/.test(value);
      } else if (withdrawalMethod === "21") {
        // isValid = /^\d{11}$/.test(value); // 11位数字或邮箱
        isValid = /^0\d{10}$/.test(value); // 09开头11位数字
      } else if (withdrawalMethod === "22") {
        isValid = /^\d{10}$/.test(value); // 10为数字
      } else {
        isValid = true;
      }

      // console.log('校验手机号', isValid)
      this.isAccountCheck = isValid;

      if (!isValid) {
        //弹窗
        this.showCustomToast(this.$t("account-vaild"));
        // 清空校验信息·
        // this.formData.phone = ""; // 清空账户号码
        this.vaildText = true;
      } else {
        this.vaildText = false;
      }
    },

    // 校验 QID QID为11位数字
    validateQID(value) {
      const str = String(value).trim();
      return /^\d{11}$/.test(str);
    },
    // 回现提现数据
    saveFormData() {
      getRequest("h5/withdrawal/card", {
        // uid: Number(uni.getStorageSync('uid')),
        // ticket: uni.getStorageSync('ticket')
        uid: this.uid,
        ticket: this.ticket,
      }).then((res) => {
        if (res.code == 200) {
          this.formData.realName = res.data.name;
          this.formData.address = res.data.address;
          this.formData.accountNumber = res.data.cardNo;
          this.formData.withdrawalMethod = String(res.data.channel);
          this.formData.phone = res.data.phone;
          // this.formData.qId = String(res.data.qid);
          if (res.data.qid) {
            this.formData.qId = res.data.qid ? String(res.data.qid) : null;
          }
          const obj = this.dropList.find((item) => item.channelId == this.formData.withdrawalMethod);
          this.qidFlag = obj.qidFlag;
          this.channelCode = obj.channelCode;
          this.accountLabel = `${obj.channelName} ${this.$t("trAccount")}`;

          console.log("父组件接口回现数据", this.formData.withdrawalMethod);
        }

        this.isLoading = true;
      });
    },
    // 左侧返回事件
    handleLeftClick() {
      // uni.redirectTo({
      // 	url: '../index/index'
      // })
      uni.navigateBack({
        delta: 1,
      });
    },
    // 右侧事件
    handleRightClick() {
      console.log("detals");
    },
    // 绑定提现账号
    getSave() {
      // 校验账号是否符合情况
      this.validateAccount(this.formData.accountNumber);

      // 如果校验未通过，则不继续执行
      if (!this.isAccountCheck) {
        return; // 如果提现校验失败，则不继续执行
      }

      // 校验QID是否符合情况
      if (this.qidFlag) {
        const isValid = this.validateQID(this.formData.qId);
        if (!isValid) {
          return this.showCustomToast(this.$t("qidToast"));
        }
      }

      // 校验formData的值不为空
      if (!this.isFormValid) {
        this.showCustomToast(this.$t("form-vaild")); // 显示缺少字段的提示
        return; // 如果有必填项为空，则不继续执行
      }

      // 执行命令
      this.bindTransfer();
    },
    // save绑定提现方式
    bindTransfer() {
      // console.log(this.formData)
      // console.log('save')
      // const uid = uni.getStorageSync('uid')
      // const ticket = uni.getStorageSync('ticket')
      // const language = uni.getStorageSync('language')
      let data = {
        accountNo: this.formData.accountNumber,
        address: this.formData.address,
        // channelId: Number(this.formData.withdrawalMethod),
        channelId: this.formData.withdrawalMethod,
        realName: this.formData.realName,
        phone: this.formData.phone,
        uid: this.uid,
        // qId: this.formData.qId,
        ticket: this.ticket,
        countryCode: this.language,
        channelCode: this.channelCode,
        // uid: uid,
        // ticket: ticket,
        // countryCode: language
      };
      if (this.qidFlag) {
        data.qId = this.formData.qId;
      }
      postUrlEncoded("h5/withdrawal/account/save", data).then((res) => {
        if (res.code == 200) {
          let userData = uni.getStorageSync("userData") || {};

          // 判断 cardNo 是否为 null，然后进行更新
          // if (userData.cardNo === null) {
          userData.cardNo = this.formData.accountNumber; // 这里替换为你的实际值
          // console.log(userData)
          // 更新后重新保存到本地
          uni.setStorageSync("userData", userData);
          // }

          this.formData = "";

          uni.showToast({
            icon: "success",
            title: res.message,
          });

          // uni.redirectTo({
          // 	url: '/pages/index/index'
          // })
          uni.navigateBack({ delta: 1 });
        } else {
          this.showCustomToast(res.message);
        }
      });
    },
    // 切换方式情况-提现账号清空
    getChangeMethod(val) {
      console.log(val, "val");
      this.accountLabel = `${val} ${this.$t("trAccount")}`;
      const obj = this.dropList.find((item) => item.channelId == this.formData.withdrawalMethod);
      this.qidFlag = obj.qidFlag;
      this.channelCode = obj.channelCode;
      if (this.isForm == 1) {
        // this.formData.phone = ''
        this.formData.accountNumber = "";
      }
    },
    // END
  },
};
</script>

<style>
.tranfer-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #f6f7f9;
}

.safeTop {
  width: 100%;
  /* background: pink; */
}

.safeBottom {
  width: 100%;
  /* background: pink; */
  position: fixed;
  bottom: 0;
  background: #fff;
}

.safeContent {
  width: 100%;
  z-index: 100;
}

.bgcolor {
  background: #f6f7f9;
}

.nav-container {
  /* 	width: 100%;
		height: 3.5rem; */
  width: 100%;
  height: 3rem;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 1rem;
}

.nav-back {
  width: 3rem;
  height: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  /* background: lightblue; */
}

.nav-back img {
  width: 1.5rem;
  height: 1.5rem;
  /* background: pink; */
}

.nav-title {
  width: calc(100% - 2rem);
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
}

.form-container {
  width: 100%;
  height: calc(100% - 3.5rem);
  box-sizing: border-box;
  padding: 0 1rem;
  overflow-y: auto;
}

.form-item {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.from-label-name {
  padding: 0.5rem 0;
  font-weight: 600;
}

.from-input-box {
  height: 3rem;
  background: #f3f3f3;
}

.from-input-box input {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.5rem 1rem;
}

.from-input-box1 {
  height: 3rem;
  background: #f3f3f3;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-input-code {
  width: 3rem;
  height: 100%;
  line-height: 3rem;
  text-align: center;
  font-weight: 600;
}

.from-input-phone {
  width: calc(100% - 3rem);
  height: 100%;
  background: pink;
}

.from-input-phone input {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.5rem 1rem;
}

/* 按钮 */
.save-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 1rem;
  margin-bottom: 2rem;
}

.save-btn button {
  display: block;
  width: 100%;
  height: 2.5rem;
  line-height: 2.5rem;
  background: #936aff;
  color: #fff;
  border-radius: 2rem;
  font-size: 1rem;
}

.save-btn button.btn-disabled {
  background: #c7b3ff;
  /* 禁用时按钮的颜色 */
  color: #fff;
}

.account-validText {
  width: 100%;
  color: indianred;
  font-size: 0.8rem;
  word-break: break-word;
}

.keyboard {
  width: 100%;
  height: 15rem;
  background: pink;
  position: fixed;
  bottom: 0;
  left: 0;
}

@media (min-width: 768px) {
  .form-container {
    padding: 0 100px;
  }

  .save-btn {
    padding: 0 100px;
  }

  .save-btn button {
    height: 100px;
    line-height: 100px;
    border-radius: 50px;
    font-size: 34px;
  }
}
</style>
