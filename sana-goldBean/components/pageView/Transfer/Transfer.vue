<template>
  <view>
    <view class="tranfer-box">
      <!--  -->
      <view class="tranfer-card">
        <view class="tranfer-icon"></view>
        <view class="tranfer-card-text">
          {{ $t("balance") }}:<text class="tranfer-card-num">{{
            cardData.diamond || 0
          }}</text>
        </view>
      </view>
      <!--  -->
      <view class="tranfer-input-box">
        <view class="input-box">
          <label for="" class="input-label-filed">{{ $t("trFiled1") }}</label>
          <view class="input-field-box input-field-index1" @click="focusIdInput">
            <view class="input-index1">
              <!-- blur失焦出发，confirm确认触发 @confirm="getCheckUser" -->
              <input
                type="number"
                :placeholder="$t('trplaceholder1')"
                v-model="pawaId"
                :focus="idFocus"
                @blur="getCheckUser"
              />
              <!--  ? hasId : '' -->
              <view
                class="cancel-icon"
                v-if="this.pawaId != ''"
                @click.stop="clearID"
              ></view>
            </view>
          </view>
        </view>
        <!-- collospe -->
        <view class="search-box" v-if="this.isShowTr">
          <!-- 存在用户 -->
          <view class="has-data-box" v-if="this.isExist">
            <view class="search-user-img">
              <img :src="trUserData.avatar" alt="" />
            </view>
            <view class="search-user-text">
              <text class="search-user-nick">{{ trUserData.nick }}</text>
              <text class="search-user-id">ID：{{ trUserData.erBanNo }}</text>
            </view>
          </view>
          <!-- 用户不存在 -->
          <view class="no-data-box" v-if="!this.isExist">
            {{ errorText }}
          </view>
        </view>
        <!-- collospe end-->
        <view class="input-box">
          <label for="" class="input-label-filed">{{ $t("trFiled2") }}</label>
          <view class="input-field-box input-field-index2" @click="focusAmountInput">
            <view class="input-index2">
              <!-- @confirm="validateCashMount" -->
              <input
                type="number"
                v-model.number="cashMount"
                min="500000"
                :placeholder="$t('trplaceholder2')"
                :focus="amountFocus"
                @blur="validateCashMount"
              />
              <view
                class="cancel-icon"
                v-if="hasNum"
                @click.stop="clearNum()"
              ></view>
            </view>
            <!-- formatToK(handFree) -->
            <text class="premium-text"
              >{{ $t("premium") }}: {{ handFree }}</text
            >
          </view>
        </view>
        <view class="totalText">
          {{ $t("totalEduction") }} : {{ sumSurpls }}
        </view>
      </view>
      <view class="tranfer-btn">
        <view class="tranfer-modal-btn" @click="getModalTrBtn">
          <slot name="modalTrBtn"></slot>
        </view>
        <!-- <button @click="getTransfer" :disabled="!isOpenBtn"
					:class="isOpenBtn ? 'tr-open-btn' : 'tr-no-btn'">{{$t('tab2')}}</button> -->

        <view class="tranfer-tips">
          <text>{{ $t("trTip1") }}</text>
          <text>{{ $t("trTip2") }}</text>
          <text>{{ $t("trTip3") }}</text>
        </view>
      </view>
      <!--  -->
    </view>
    <!-- -->
  </view>
  <!--  -->
  <Toast :message="toastMessage" :visible="isToastVisible" />
</template>

<script>
import { getRequest, postUrlEncoded } from "../../../utils/api.js";
import Toast from "../../uniComponent/Toast/Toast.vue";

export default {
  name: "Transfer",
  components: {
    Toast,
  },
  props: {
    cardData: {
      type: Object,
      default: {},
    },
  },
  emits: ["getModalTrBtn"],
  data() {
    return {
      // ticket: uni.getStorageSync('ticket'),
      // uid: uni.getStorageSync('uid'),
      // language: uni.getStorageSync('language'),
      pawaId: "",
      toUid: 0, //转账对方uid
      cashMount: "",
      isShowTr: false, //是否显示搜索用户信息
      isExist: true, //是否显示搜索用户信息
      hasId: true,
      trUserData: {},
      errorText: "",
      isOpenBtn: false,
      isToastVisible: false,
      toastMessage: "",
      toastWidth: 300, // 自定义宽度
      amountFocus: false, // 控制金额输入框聚焦
      idFocus: false, // 控制收款方ID输入框聚焦
    };
  },
  computed: {
    //
    uid() {
      return this.$store.state.uid;
    },
    ticket() {
      return this.$store.state.ticket;
    },
    language() {
      return this.$store.state.language;
    },
    dirChange() {
      return this.$store.state.dirChange;
    },
    // 手续费费率：实时从缓存读取，避免组件初始化时接口尚未返回导致 undefined
    fee() {
      const tabConf = uni.getStorageSync("tabConf") || {};
      // 接口返回 fee 已是小数（如 0.01 表示 1%），直接参与计算；取不到时兜底 0.01
      const fee = Number(tabConf.fee);
      return isNaN(fee) || fee === 0 ? 0.01 : fee;
    },
    // 总费用
    sumSurpls() {
      // 如果 cashMount 小于 1,000,000，返回 0
      if (this.cashMount < 500000) {
        return 0;
      }
      return this.cashMount + this.fee * this.cashMount;
    },
    // 手续费计算
    handFree() {
      if (this.cashMount < 500000) {
        return this.fee;
      }
      return this.fee * this.cashMount;
    },
    // 根据 cashMount 判断 hasNum
    hasNum() {
      return this.cashMount !== "";
    },
  },
  watch: {
    // 监听 cashMount 和 pawaId 的变化
    cashMount(newValue) {
      this.updateIsOpenBtn();
    },
    toUid(newValue) {
      this.updateIsOpenBtn();
    },
  },
  methods: {
    // 转账参数传递父组件
    getModalTrBtn() {
      this.updateIsOpenBtn();
      const amountPrice = this.sumSurpls;
      const params = {
        trUserData: this.trUserData,
        toUid: this.toUid,
        amount: this.cashMount,
        isOpenBtn: this.isOpenBtn,
        sumSurpls: amountPrice,
      };
      this.$emit("getModalTrBtn", params);
    },
    // 提示：检查转账信息是否符合要求
    getToastParent() {
      this.showCustomToast(this.$t("trToastText"));
    },
    //
    updateIsOpenBtn() {
      // 如果 cashMount >= 500000 且 pawaId 不为空，则启用按钮
      this.isOpenBtn = this.cashMount >= 500000 && this.toUid != 0;
    },
    // 验证 cashMount 的最小值
    validateCashMount() {
      if (this.cashMount < 500000) {
        this.cashMount = ""; // 清空输入
        this.showCustomToast(this.$t("toastTips"));
        return this.cashMount;
      }

      // 如果 cashMount 不是 500000 的倍数
      if (this.cashMount % 500000 !== 0) {
        this.cashMount = ""; // 清空输入
        this.showCustomToast(this.$t("toastTips"));
        return this.cashMount;
      }

      // 验证通过，返回当前值
      return this.cashMount;
    },
    //
    showCustomToast(errorText) {
      this.toastMessage = errorText;
      this.isToastVisible = true;
      setTimeout(() => {
        this.isToastVisible = false;
      }, 3000); // 5秒后自动隐藏
    },

    // 获取转账用户信息
    getCheckUser() {
      if (this.pawaId == "") {
        return;
      }

      getRequest("h5/diamond/search", {
        keyword: this.pawaId,
      })
        .then((res) => {
          if (res.code == 200) {
            this.trUserData = res.data;
            this.toUid = this.trUserData.uid;
            this.isExist = true;
            this.isShowTr = true;
          } else {
            this.showCustomToast(res.message);
            this.isExist = false;
          }
        })
        .catch((err) => {});
    },
    // 清楚ID和金额
    clearAll() {
      this.clearID();
      this.clearNum();
    },
    // 清空ID
    clearID() {
      this.pawaId = "";
      this.toUid = 0;
      this.isShowTr = false;
      this.hasId = false;
    },
    // 清空转账数目
    clearNum() {
      this.cashMount = "";
      this.hasNum = false;
    },
    // 点击整个灰色区域聚焦金额输入框
    focusAmountInput() {
      this.amountFocus = false;
      this.$nextTick(() => {
        this.amountFocus = true;
      });
    },
    // 点击整个灰色区域聚焦收款方ID输入框
    focusIdInput() {
      this.idFocus = false;
      this.$nextTick(() => {
        this.idFocus = true;
      });
    },
    // 数字转字符串
    formatNumber(number) {
      return number.toLocaleString();
    },
    // 手续费数值显示（未启用）
    formatToK(value) {
      if (value < 500000) {
        return value.toString(); // 小于 1000 的数值直接返回原值
      }

      const result = (value / 1000).toFixed(1); // 除以 1000 并保留 1 位小数
      return `${result}K`; // 拼接单位 K
    },
  },
};
</script>

<style lang="scss">
.tranfer-box {
  box-sizing: border-box;
  padding: 0.5rem 1rem;
  box-sizing: border-box;
  background: #fff;
}

// 卡片
.tranfer-card {
  width: 100%;
  height: 5rem;
  background: url("../../../static/card.png") no-repeat;
  background-size: 100% 100%;
  box-sizing: border-box;
  padding: 1rem 1.5rem;
  color: #714509;
  display: flex;
  align-items: center;
}

.tranfer-icon {
  width: 2.5rem;
  height: 2.5rem;
  background: url("../../../static/bean@2x.png") no-repeat;
  background-size: 100% 100%;
}

.trImg-right {
  margin-right: 0.5rem;
}

.trImg-left {
  margin-left: 0.5rem;
}

.tranfer-card-text {
  color: #fff;
  font-size: 1rem;
  padding: 0 0.5rem;
}

.tranfer-card-num {
  font-weight: 600;
  font-size: 1.2rem;
  margin-left: 0.5rem;
}

.tranfer-input-box {
  width: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 0 0.5rem;
}

.input-box {
  display: flex;
  flex-direction: column;
  margin-bottom: 1rem;
}

.input-label-filed {
  color: #333;
  font-weight: 600;
  padding: 0.5rem 0;
}

.input-field-box {
  width: 100%;
  height: 3rem;
  background: #f3f3f3;
}

.input-index1 {
  width: 100%;
  height: 3rem;
  // position: relative;
  display: flex;
  align-items: center;
}

.input-index1 input {
  width: calc(100% - 3rem);
  height: 100%;
  box-sizing: border-box;
  padding: 0.2rem 1rem;
  position: relative;
  font-size: 0.8rem;
}

.input-field-index2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
}

.input-index2 {
  width: 70%;
  height: 3rem;
  display: flex;
  align-items: center;
  // position: relative;
  // background: pink;
}

.input-index2 input {
  width: calc(100% - 3rem);
  height: 100%;
  box-sizing: border-box;
  padding: 0.2rem 0.5rem;
  font-size: 0.8rem;
}

.input-field-clear {
  width: 100%;
  height: 100%;
}

.cancel-icon {
  width: 2rem;
  height: 2rem;
  background: url("../../../static/cancel@2x.png") no-repeat;
  background-size: 100% 100%;
  margin: 0.5rem;
}

.premium-text {
  width: 30%;
  height: 100%;
  color: $pawa-theme-purple;
  font-size: 0.7rem;
  display: flex;
  align-items: center;
  justify-content: center;
  // background: pink;
  overflow: hidden;
  // position: absolute;
  // text-align: right;
  // right: 1rem;
  // background: #f3f3f3;
}

// 按钮
.tranfer-btn {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin-top: 2rem;
  margin-bottom: 64px;
}

.totalText {
  font-size: 0.85rem;
}

.tranfer-modal-btn {
  width: 100%;
}

.tranfer-btn button {
  // margin: 2.5rem 0 1rem;
  display: block;
  width: 100%;
  height: 2.5rem;
  line-height: 2.5rem;
  border-radius: 2rem;
  font-size: 1rem;
  text-align: center;
}

.tr-open-btn {
  background: #936aff !important;
  color: #fff !important;
}

.tr-no-btn {
  background: #936aff !important;
  opacity: 0.5 !important;
  color: #fff !important;
}

.tranfer-tips {
  display: flex;
  flex-direction: column;
  margin-top: 1rem;
  font-size: 0.8rem;
}

.tranfer-tips text {
  padding: 0.2rem 0;
  word-break: break-word;
}

.tranfer-tip-box {
  width: 100%;
  height: auto;
  padding: 1rem 0;
}

.tranfer-tip-title {
  font-weight: 600;
  font-size: 1.2rem;
}

.tranfer-tip-userInfo {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0;
}

.tranfer-img {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  margin-right: 1rem;
  object-fit: contain;
}

.tranfer-img img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.tranfer-user-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
}

.tranfer-tip-text {
  width: 100%;
  text-align: left;
  word-break: break-word;
}

.tranfer-tip-btn {
  width: 100%;
  padding-top: 2rem;
  display: flex;
  align-items: center;
}

.tranfer-tip-btn button {
  width: 6.25rem;
  height: 2rem;
  line-height: 2rem;
  border-radius: 1.5625rem;
  font-size: 1rem;
  background: rgba(207, 208, 217, 0.5);
  color: #9fa2b3;
  border: 0;
}

.tranfer-tip-btn button:last-child {
  background-color: #836cff;
  color: #fff;
}

.search-box {
  padding-bottom: 0.5rem;
}

.search-user-img {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: #fff;
  // background: #836cff;
}

.search-user-img img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.search-user-text {
  margin-left: 1rem;
  display: flex;
  flex-direction: column;
}

.search-user-nick {
  font-weight: 600;
  font-size: 1rem;
}

.search-user-id {
  color: #9fa2b3;
  font-size: 0.8rem;
  padding-top: 0.5rem;
}

.has-data-box {
  display: flex;
  align-items: center;
}

.no-data-box {
  text-align: left;
  font-weight: 600;
  color: #836cff;
}

.count-box {
  padding: 1rem 0;
}

.count-box-title {
  padding: 0.5rem 0;
  font-weight: 600;
  font-size: 1rem;
}

.count-box-info {
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.count-multi {
  background: #fff;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  background: pink;
}

.count-input {
  width: 5rem;
  height: 2rem;
  background: #efefef;
}

.count-input input {
  width: 100%;
  height: 100%;
}
</style>
