<template>
  <view v-if="showTest" class="popup-overlay" @click="closePopup">
    <view class="popup-content" @click.stop>
      <view class="test-box">
        <view class="test-title"> ①通过SANAID查询 </view>
        <view class="test-list-item">
          <label for="">选择用户</label>
          <view class="picker-box">
            <picker mode="selector" :range="pickerOptions" @change="onPickerChange">
              <view class="picker-item">
                <text>{{ selectedCity }}</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="test-list-item">
          <label for="UID:">SANAID:</label>
          <input
            type="number"
            v-model="pawaid"
            placeholder="change sanaid"
            @blur="getTestFindUser"
            @confirm="getTestFindUser"
          />
        </view>
        <view class="test-list-item" v-if="isTestShow">
          <view class="test-has-item" v-if="isTestHas">
            <view class="test-user-img">
              <img :src="testUserData.avatar" alt="" />
            </view>
            <view class="test-list-text">
              <text>{{ testUserData.nick }}</text>
              <text>{{ testUserData.erBanNo }}</text>
            </view>
          </view>
          <view class="test-no-item" v-if="!isTestHas">
            {{ errorText }}
          </view>
        </view>
        <view class="test-btn">
          <button @click="testClear">clear(清空)</button>
          <button class="test-get-btn" @click="getTestUser">Search(查询)</button>
        </view>

        <!--  -->
        <view class="test-title"> ②通过UID查询 </view>
        <view class="test-list-item">
          <label for="UID:">UID:</label>
          <input type="number" v-model="keyWord" placeholder="输入UID" />
        </view>
        <view class="test-btn">
          <button @click="testClear1">clear(清空)</button>
          <button class="test-get-btn" @click="getTestUser1">Search(查询)</button>
        </view>
        <!--  -->

        <view class="test-title" v-if="isTestMaster"> 检查以下数据是否为空 </view>
        <view class="test-list-item">
          <label for="UID:">UID:</label>
          <input
            type="number"
            v-model="testUid"
            :disabled="!isTestMaster"
            :class="{ 'disabeld-box': !isTestMaster }"
            placeholder="change uid"
          />
        </view>
        <view class="test-list-item">
          <label for="UID:">ticket:</label>
          <input
            type="text"
            v-model="testTicket"
            :disabled="!!isTestMaster"
            :class="{ 'disabeld-box': !isTestMaster }"
            placeholder="change ticket"
          />
        </view>
        <view class="test-list-item">
          <label for="DeviceId:">deviceId:</label>
          <input type="text" v-model="testDeviceId" placeholder="测试deviceId为123456" />
        </view>
        <view class="test-list-item">
          <text class="test-remark-text"
            >确保ticket和uid不为空，再执行confirm按钮修改用户信息.未加入工会测试UID：9000109</text
          >
        </view>
        <view class="test-btn">
          <button class="test-cancel-btn" @click="getTestCancel">cancel</button>
          <button class="test-ok-btn" @click="getTestOk">confrim</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getRequest, postUrlEncoded } from "../../utils/api.js";
export default {
  name: "testModal",
  props: {
    showTest: {
      type: Boolean,
      default: false,
    }, // 控制弹窗显示隐藏
  },
  data() {
    return {
      // 测试数据
      pawaid: "",
      testUserData: [],
      errorText: "",
      isTestShow: false, //显示用户信息
      isTestHas: false, //是否存在用户数据
      isTestCancel: false,
      testList: [
        { name: "新城", pawaid: "2746373", uid: "435" },
        { name: "前端W", pawaid: "5396123", uid: "436" },
        { name: "前端G", pawaid: "1161409", uid: "9000162" },
        { name: "产品", pawaid: "1002", uid: "9000166" },
        { name: "后端", pawaid: "9068936", uid: "9103085" },
        { name: "后端(马)", pawaid: "5131513", uid: "9101269" },
        { name: "wang代理", pawaid: "9202762", uid: "9105567" },
      ],
      pickerOptions: [], // 用于展示的选择项
      selectedCity: "请选择用户", // 默认文本
      testUid: uni.getStorageSync("uid") || 0,
      testTicket: uni.getStorageSync("ticket") || "",
      testDeviceId: uni.getStorageSync("deviceId") || "",
      testUserInfo: [],
      isTestMaster: false,
      keyWord: "",
    };
  },
  created() {},
  mounted() {
    // test
    this.pickerOptions = this.testList.map((item) => item.name);

    if (this.testUid == 9000162) {
      this.isTestMaster = true;
    } else {
      this.isTestMaster = false;
    }
  },
  methods: {
    // 关闭弹窗：通知父组件关闭弹窗
    closePopup() {
      this.$emit("update:showTest", false);
    },
    //选择器列表
    onPickerChange(event) {
      const selectedIndex = event.detail.value; // 获取选中的索引
      this.selectedCity = this.testList[selectedIndex].name; // 更新显示的选项文本
      this.testUid = this.testList[selectedIndex].uid;

      if (this.testUid == 9000162) {
        this.isTestMaster = true;
      } else {
        this.isTestMaster = false;
      }
      this.getTestUser(this.testUid);
    },
    // 关闭弹窗
    getTestCancel() {
      this.$emit("update:showTest", false);
    },

    //
    getTestOk() {
      uni.setStorageSync("uid", this.testUid);
      uni.setStorageSync("deviceId", this.testDeviceId);
      this.$emit("getTestOk");
    },
    //
    getTestUser() {
      getRequest("httptest/getUidAndTicket", {
        uid: Number(this.testUid),
        psw: "999999",
      }).then((res) => {
        if (res.code == 200) {
          this.testTicket = res.data.ticket;
          uni.setStorageSync("ticket", this.testTicket);
        }
      });
    },
    //
    getTestUser1() {
      getRequest("httptest/getUidAndTicket", {
        uid: Number(this.keyWord),
        psw: "999999",
      }).then((res) => {
        if (res.code == 200) {
          this.testUid = this.keyWord;
          this.testTicket = res.data.ticket;
          uni.setStorageSync("ticket", this.testTicket);
        }
      });
    },
    //
    testClear() {
      this.pawaid = "";
    },
    //
    testClear1() {
      this.keyWord = "";
    },
    // 获取用户信息
    getTestFindUser() {
      getRequest("h5/diamond/search", {
        keyword: this.pawaid,
      })
        .then((res) => {
          if (res.code == 200) {
            this.testUserData = res.data;
            this.testUid = res.data.uid;

            console.log(this.testUid);

            if (this.testUid == 9000162) {
              this.isTestMaster = true;
            } else {
              this.isTestMaster = false;
            }

            if (this.testUid) {
              this.getTestUser(this.testUid);
            }

            this.isTestShow = true;
            this.isTestHas = true;
          } else {
            this.errorText = res.data.message;
            this.isTestShow = true;
            this.isTestHas = false;
          }
        })
        .catch((err) => {
          this.errorText = res.data.message;
          this.isTestShow = true;
          this.isTestHas = false;
        });
    },
  },
};
</script>

<style>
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

.popup-content {
  width: 80vw;
  max-width: 30rem;
  /* 	height: 80vh;
		overflow-y: auto; */
  background-color: white;
  border-radius: 0.75rem;
  padding: 1rem;
  text-align: center;
  box-sizing: border-box;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.test-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.test-title {
  text-align: center;
  font-weight: 600;
  padding: 1rem 0;
}

.test-list-item {
  width: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0.5rem 0 0.5rem;
}

.test-list-item1 {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0 0.5rem;
}

.test-list-item label {
  width: 5rem;
  height: 2rem;
  line-height: 2rem;
  background-color: #936aff;
  color: #fff;
  font-weight: 600;
  text-align: center;
}

.test-list-item input {
  width: calc(100% - 4rem);
  height: 2rem;
  box-sizing: border-box;
  padding: 0 0.5rem;
  background: #f6f7f9;
}

.test-btn {
  width: 100%;
  display: flex;
  padding: 1rem 0;
}

.test-btn button {
  width: auto;
  height: 2rem;
  line-height: 2rem;
  border: 0;
}

.test-cancel-btn {
  background: #9fa2b3;
  color: #fff;
}

.test-ok-btn {
  background: #936aff;
  color: #fff;
}

.test-get-btn {
  color: #936aff;
  font-weight: 600;
}

.test-has-item {
  width: 100%;
  display: flex;
}

.test-user-img {
  width: 2rem;
  height: 2rem;
}

.test-user-img img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.test-list-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 1rem;
}

.picker-box {
  width: calc(100% - 4rem);
}

.picker-box .picker-item {
  padding: 10px;
  background-color: #f0f0f0;
  border-radius: 5px;
}

.disabeld-box {
  background: #d3d3d3;
  /* color: #696969; */
  color: #ff6a6a;
  -webkit-user-select: none;
  user-select: none;
  -ms-user-select: none;
}

.test-remark-text {
  color: #9fa2b3;
  text-align: left;
}
</style>
