<template>
    <!-- 加载动画 -->
    <div v-if="isLoading" class="loading-container">
        <div class="loading-spinner"></div>
        <div class="loading-text">{{ t('loading') }}</div>
    </div>

    <transition name="fade">
        <div class="page-content">
            <div class="page-scroll-content">
                <!-- theme : 35rem -->
                <div class="theme-box">
                    <span id="jsdata"></span>
                </div>
                <!-- reward rules -->
                <div class="size-box">
                    <div class="size-contentBox ruleBox">
                        <div class="size-title">
                            <span class="liner-text">{{ t('tab1') }}</span>
                        </div>
                        <div class="list-box">
                            <div class="list-item" v-for="(item, index) in listData" :key="index">
                                <div class="rd">{{ index + 1 }}</div>
                                <div class="left-item">{{ index + 1 }}.{{ item.taskName }}</div>
                                <div class="right-item">
                                    <div class="coin-item">
                                        <div class="coin-img"></div>
                                        {{ item.unit || '0' }}
                                    </div>
                                    <div class="next-item" @click="getShowModal(index)"></div>
                                </div>
                            </div>
                            <div class="size-tip">{{ t('ruleNotice') }}</div>
                        </div>
                    </div>
                </div>
                <!-- invite code -->
                <div class="size-box">
                    <div class="size-contentBox inviteBox">
                        <div class="size-title">
                            <span class="liner-text">{{ t('tab2') }}</span>
                        </div>
                        <div class="invite-box">
                            <div class="invite-text">Your invitaiton code</div>
                            <div class="invite-code">{{ userData.inviteCode || 'xxxxxx' }}</div>
                            <div class="invite-btnBox">
                                <button class="operation-btn" :class="userData.inviteCode == '' ? 'no-btn' : 'copy-btn'"
                                    :disabled="userData.inviteCode == ''" @click="copyInviteCode">{{ t('ytip1')
                                    }}</button>
                                <button v-if="userData.validRegisterUser" class="operation-btn invite-btn"
                                    @click="getShowInvite">{{ t('ytip2') }}</button>
                            </div>
                            <div class="size-tip">{{ t('yNotice') }}</div>
                        </div>
                    </div>
                </div>
                <!-- My points -->
                <div class="size-box record-popview">
                    <div class="size-contentBox pointBox">
                        <div class="size-title">
                            <span class="liner-text">{{ t('tab3') }}</span>
                        </div>
                        <div class="invite-box">
                            <div class="red-bag">
                                <div class="red-bag-top">
                                    <div class="point-text">{{ t('tab3') }}</div>
                                    <div class="point-num">{{ userData.points || 0 }}</div>
                                </div>
                                <div class="red-bag-bottom">
                                    <div class="invite-btnBox">
                                        <button class="operation-btn-v1" :class="isRepeat1 ? 'no-btn' : 'normal-btn'"
                                            :disabled="isRepeat1" @click="getShowExchange(1)">
                                            {{ isRepeat1 ? t('ptip1') + ' ' + timer1 + 's' : t('ptip1') }}
                                        </button>
                                        <button class="operation-btn-v1" :class="isRepeat2 ? 'no-btn' : 'normal-btn'"
                                            :disabled="isRepeat2" @click="getShowExchange(2)">
                                            {{ isRepeat2 ? t('ptip2') + ' ' + timer2 + 's' : t('ptip2') }}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div class="size-tipBox">
                                <p>{{ t('pNotice1') }}</p>
                                <p>{{ t('pNotice2') }}</p>
                            </div>
                        </div>

                        <div :class="['record-box', store.language != 'ar' ? 'record-en' : 'record-ar']"
                            @click="getShowRecord">
                            {{ t('record') }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </transition>

    <!-- 规则弹窗 :bgUrl="ModalBg"-->
    <ModalBox :isShow="showModal" :width="70" :height="10" :cTop="1" :cRight="1" :tWidth="12" :tHeight="3.5"
        @close="getCloseModal">
        <template #content>
            <div class="md-title">
                {{ t('illustrate') }}
            </div>
            <div class="rule-box">
                <div class="rule-content" v-if="activeIndex == 0">
                    <p>{{ t('m1Text1') }}</p>
                    <p>{{ t('m1Text2') }}</p>
                </div>
                <div class="rule-content" v-if="activeIndex == 1 || activeIndex == 2">
                    <p>{{ t('m2Text1') }}</p>
                    <p>{{ t('m2Text2') }}</p>
                </div>
                <div class="rule-content" v-if="activeIndex == 3">
                    <p>{{ t('m3Text1') }}</p>
                    <p>{{ t('m3Text2') }}</p>
                    <p>{{ t('m3Text3') }}</p>
                    <p>{{ t('m3Text4') }}</p>
                </div>
            </div>
            <div class="md-center-box">
                <div class="md-btn know-btn" @click="getCloseModal">
                    know
                </div>
            </div>

        </template>
    </ModalBox>
    <!-- 邀请弹窗 :bgUrl="ModalBg"-->
    <ModalBox :isShow="showInvite" :width="70" :height="12" :cTop="1" :cRight="1" :tWidth="15" :tHeight="3.5"
        @close="getCloseInviteModal">
        <template #content>
            <div class="md-title">{{ t('tab2') }}</div>
            <div class="md-label">{{ t('ytip2') }}</div>
            <div class="invite-inputBox">
                <input type="text" v-model="inviteCode">
            </div>
            <div class="md-space-box">
                <div class="md-btn cancel-btn" @click="getCloseInviteModal">cancel</div>
                <div class="md-btn know-btn" @click="getConfirm">{{ t('confirm') }}</div>
            </div>

        </template>
    </ModalBox>
    <!-- 兑换弹窗 :bgUrl="ModalBg"-->
    <ModalBox :isShow="showExchange" :width="75" :height="0" :cTop="1" :cRight="1" :tWidth="15" :tHeight="3.5"
        @close="getCloseExchangeModal">
        <template #content>
            <div class="md-title">{{ exchangeType == 1 ? t('ptip1') : t('ptip2') }}</div>
            <div class="exchange-text" v-html="highlightText"></div>
            <div class="md-space-box">
                <div class="md-btn cancel-btn" @click="getCloseExchangeModal">cancel</div>
                <div class="md-btn know-btn" @click="getConfirmExchange">{{ t('confirm') }}</div>
            </div>

        </template>
    </ModalBox>
    <!-- 记录弹窗 :bgUrl="ModalBg2"-->
    <ModalBox :isShow="showRecord" :width="70" :height="0" :cTop="1" :cRight="1" :tWidth="15" :tHeight="3.5"
        @close="getCloseRecordModal">
        <template #content>
            <div class="md-title">{{ t('tab3') }}</div>
            <div class="record-modalbox" @scroll="getScrollRecord">
                <!--v-if="recordList.length > 0" recordList -->
                <div class="record-list"  v-for="(item, index) in 6" :key="index">
                    <div class="record-left">
                        <div class="list-taskname">{{ item.type || 0 }}</div>
                        <div class="list-info">
                            <span class="list-info-sm">ID:{{ item.relatedId || 0 }}</span>
                            <span class="list-info-sm">{{ getTimeText(item.time || 0) }}</span>
                        </div>
                    </div>
                    <div class="record-right">
                        <div class="icon-img"></div>
                        {{ item.points }}
                    </div>
                </div>
                <!-- v-else -->
                <div class="record-empty" >
                    {{ t('recordEmpty') }}
                </div>
            </div>
        </template>
    </ModalBox>
</template>

<script setup>
// 工具
import { useInitParamsStore } from '../store/initParams'
import ModalBox from '../components/ModalBox.vue'
import message from '../utils/message'
const store = useInitParamsStore()

import { postForm, get } from '../utils/http'
import { onMounted, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
const { t } = useI18n()
const router = useRouter()


const isLoading = ref(true)

const showModal = ref(false)
const ModalBg = ref('https://file.pawalive.com/Fh5lYmgXn25gNV71SraK1qMiqELr?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1')
const ModalBg2 = ref('https://file.pawalive.com/FjiE647_tJnXrI_xRLuOzCZmVVvx?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1')

const getCloseModal = () => {
    showModal.value = false
}

const activeIndex = ref(0)
const getShowModal = (index) => {
    activeIndex.value = index
    showModal.value = true
}

const showInvite = ref(false)
const inviteCode = ref('')
const getShowInvite = () => {
    showInvite.value = true
}

const getCloseInviteModal = () => {
    showInvite.value = false
    inviteCode.value = ''
}

const highlightText = computed(() => {
    if (!userData.value || !userData.value.points) return '0'
    const n = `<span class="highlight-number">${userData.value.points}</span>`
    const k = `<span class="highlight-number">${exchangeType.value === 1 ? userData.value.points : userData.value.points * 2}</span>`
    return t(exchangeType.value === 1 ? 'm4Text2' : 'm4Text3', { n, k })
})


// 复制邀请码
const copyInviteCode = async () => {
    if (!userData.value.inviteCode) {
        message.error(t('copyError'))
        return
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        // userData.value.inviteCode
        navigator.clipboard.writeText(userData.value.inviteCode)
            .then(() => {
                console.log('复制成功')
                message.success(t('copyText'))
            }).catch((err) => {
                console.error('复制失败:', err)
                message.error(t('copyError'))
            });
    } else {
        console.error('浏览器不支持剪贴板 API');
    }
}
// 确认邀请
const getConfirm = () => {
    if (!inviteCode.value) {
        message.error(t('inviteText'))
        return
    }

    if (inviteCode.value == userData.value.inviteCode) {
        message.error(t('inviteSame'))
        return
    }

    // 执行邀请绑定请求
    postForm('/point/bind', {
        inviteCode: inviteCode.value,
        uid: store.uid,
        ticket: store.ticket,
        appid: store.appid,
        appVersion: store.appVersion,
        os: store.os,
        deviceId: store.deviceId,
        language: store.language,
        simCountryCode: store.simCountryCode
    }).then(res => {
        if (res.code == 200) {
            message.success(res.message)
            getCloseInviteModal()
        } else {
            message.error(res.message)
        }
    }).catch(err => {
        console.error('邀请绑定失败', err)
        message.error(err.message)
    })


}

// 兑换弹窗
const isRepeat = ref(false)
const showExchange = ref(false)
const exchangeType = ref(1)
const timer1 = ref(0)
const timer2 = ref(0)
const clickCount1 = ref(0)
const clickCount2 = ref(0)
const isRepeat1 = ref(false)
const isRepeat2 = ref(false)

const getShowExchange = (type) => {
    if (type === 1 && isRepeat1.value) return
    if (type === 2 && isRepeat2.value) return

    exchangeType.value = type

    if (type === 1) {
        clickCount1.value++
        if (clickCount1.value > 5) {
            isRepeat1.value = true
            timer1.value = 60
            const interval1 = setInterval(() => {
                timer1.value--
                if (timer1.value <= 0) {
                    isRepeat1.value = false
                    clickCount1.value = 0
                    clearInterval(interval1)
                }
            }, 1000)
            return
        }
    } else if (type === 2) {
        clickCount2.value++
        if (clickCount2.value > 5) {
            isRepeat2.value = true
            timer2.value = 60
            const interval2 = setInterval(() => {
                timer2.value--
                if (timer2.value <= 0) {
                    isRepeat2.value = false
                    clickCount2.value = 0
                    clearInterval(interval2)
                }
            }, 1000)
            return
        }
    }

    if (userData.value.points > 0) {
        showExchange.value = true
    } else {
        message.error(t('m4Text6'))
    }
}

const getCloseExchangeModal = () => {
    showExchange.value = false
}

// 确认兑换
const getConfirmExchange = () => {

    postForm('/point/exchange', {
        points: userData.value.points,
        uid: store.uid,
        type: exchangeType.value,
        ticket: store.ticket,
        appid: store.appid,
        appVersion: store.appVersion,
        deviceId: store.deviceId,
        language: store.language,
        os: store.os
    }).then(res => {
        if (res.code == 200) {
            message.success(t('m4Text4') + ":" + res.data)
            userData.value.points = 0;
            getCloseExchangeModal()
        } else {
            message.error(t('m4Text5'))
        }
    })
}

const showRecord = ref(false)
const getShowRecord = async () => {

    await getRecordList()
    showRecord.value = true
}
const getCloseRecordModal = () => {
    showRecord.value = false
    pageNum.value = 1
    recordList.value = []
}

const recordList = ref([])
const isLastpage = ref(false)
const pageNum = ref(1)
const getRecordList = async () => {
    try {
        const res = await get('/point/record', {
            uid: store.uid,
            ticket: store.ticket,
            appid: store.appid,
            appVersion: store.appVersion,
            deviceId: store.deviceId,
            language: store.language,
            os: store.os,
            page: pageNum.value,
            size: 20
        })
        if (res.code == 200) {
            recordList.value = [...recordList.value, ...res.data.list] || []
            isLastpage.value = res.data.whetherLastPage
        } else {
            console.log('获取记录失败', res.message)
            recordList.value = []
        }
    } catch (err) {
        console.log('获取记录失败', err)
        recordList.value = []
    }
}

const getScrollRecord = (e) => {
    console.log(e)
    console.log(e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight)
    // 滚动到底部
    if (e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight) {
        if (!isLastpage.value) {
            pageNum.value++
            getRecordList()
        }
    }
}

const getTimeText = (time) => {
    // 显示日期格式为 yyyy-mm-dd
    const date = new Date(time)
    return date.toLocaleDateString()
}

onMounted(async () => {
    // 并行加载数据和图片
    await Promise.all([
        getListData(),
        getUserData()
    ])

    isLoading.value = false
    initIOS()
})

// 获取首屏数据
const listData = ref([])
const getListData = async () => {
    try {
        const res = await get('/point/task', {
            uid: store.uid
        })
        if (res.code == 200) {
            listData.value = res.data || []


        } else {
            console.log('获取任务数据失败', res.message)
            listData.value = defaultData.value
        }
    } catch (err) {
        console.log('获取任务数据失败', err)
        listData.value = defaultData.value
    }
}

const defaultData = ref([
    {
        "taskName": t('tip1'),
        "points": 500,
        "rate": null,
        "unit": "500",
    },
    {
        "taskName": t('tip2'),
        "points": null,
        "rate": 0.05,
        "unit": "5%",
    },
    {
        "taskName": t('tip3'),
        "unit": "3%",
    },
    {
        "taskName": t('tip4'),
        "unit": "1%~%2",
    }
])

// 获取首屏数据
const userData = ref([])
const getUserData = async () => {
    try {
        const res = await get('/point/info', {
            uid: store.uid,
            ticket: store.ticket,
            appid: store.appid,
            appVersion: store.appVersion,
            deviceId: store.deviceId,
            language: store.language,
            os: store.os,
            simCountryCode: store.simCountryCode
        })
        if (res.code == 200) {
            userData.value = res.data || []


        } else {
            console.log('获取用户信息失败', res.message)
            userData.value = []
        }
    } catch (err) {
        console.log('获取用户信息失败', err)
        userData.value = []
    }
}



// 初始化ios回退
const initIOS = () => {
    // if (store.platform === 'ios') {
    //     console.log('ios回退预处理')
    //     window.webkit.messageHandlers.iOS_Native_InjectJavascript.postMessage(null);
    // } else if (store.platform === 'android') {
    //     console.log('android获取用户信息初始化')
    // }
    let result = WebViewJavascriptBridge.gainTicket(null, null)
    let obj = JSON.parse(result)
    document.getElementById('jsdata').innerHTML = `result:` + result;
    document.getElementById('jsdata').innerHTML = `obj:` + obj;
    console.log(obj.uid, obj.ticket)

}

</script>

<style lang="scss" scoped>
#jsdata {
    color: #fff;
}

.page-content {
    width: 100%;
    height: 100%;
    position: relative;
}

.page-scroll-content {
    width: 100%;
    height: 100%;
    overflow-x: hidden;
    overflow-y: scroll;
    background: #FE8330;
}

.theme-box {
    width: 100%;
    height: 25rem;
    background: url('https://file.sanalive.online/FnUX1f-hQDY6w9qi80dSCyj2FoC2?imageslim/zlevel/3%7CimageView2/1/format/webp/ignore-error/1') no-repeat;
    background-size: 100% 100%;
}


.size-box {
    padding: 0 0.8rem;
    box-sizing: border-box;
    margin-bottom: 3rem;

    .ruleBox {
        min-height: 28rem;
        padding: 3rem 0.5rem 1rem;
        box-sizing: border-box;
    }

    .inviteBox {
        max-height: 24rem;
        padding: 3rem 1rem 1rem;
        box-sizing: border-box;
    }

    .pointBox {
        min-height: 28rem;
        padding: 3rem 1rem 1rem;
        box-sizing: border-box;
        position: relative;
    }

    .size-contentBox {
        width: 100%;
        background: url('@/assets/second-bg.png') no-repeat;
        background-size: 100% 100%;
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        .size-title {
            position: absolute;
            top: -2rem;
            min-width: 15rem;
            height: 4.5rem;
            background: url('@/assets/second.png') no-repeat;
            background-size: 100% 100%;
            padding: 1rem 2rem;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: center;

            .liner-text {
                font-size: 1.2rem;
                font-weight: 800;
                color: #fff;
            }
        }
    }

    .size-box:last-child {
        margin-bottom: 0;
    }

    .list-box {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        // background: #fff;
        gap: 1rem;

        .list-item {
            width: 100%;
            padding: 1rem 0.5rem;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: #FDEBCE;
            border-radius: 1rem;
            border: 2px solid #F7DB94;
            position: relative;
        }

        .rd {
            width: 1.5rem;
            height: 1rem;
            color: #fff;
            background: url('@/assets/rd.png') no-repeat;
            background-size: 100% 100%;
            position: absolute;
            top: -0.1rem;
            left: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 0.8rem;
        }

        .left-item {
            width: calc(100% - 7rem);
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            color: #151515;
            font-weight: bold;
            font-size: 0.85rem;
            box-sizing: border-box;

        }

        .right-item {
            width: 7rem;
            height: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            .coin-item {
                width: calc(100% - 1.8rem);
                display: flex;
                align-items: center;
                justify-content: flex-start;
                padding: 0 2px;
                box-sizing: border-box;
                color: #FC3233;
                font-weight: 800;
                font-size: 0.75rem;

                .coin-img {
                    width: 1.2rem;
                    height: 1.2rem;
                    background: url('@/assets/star@2x.png') no-repeat;
                    background-size: 100% 100%;
                }

            }

            .next-item {
                width: 1.8rem;
                height: 1.8rem;
                background: url('@/assets/next.png') no-repeat;
                background-size: 100% 100%;
                margin: 0 0.2rem;
            }

        }


    }

    .size-tip {
        width: 100%;
        box-sizing: border-box;
        font-size: 0.85rem;
        color: #151515;
        text-align: left;
        padding: 0 0.5rem;
        text-align: center;
        font-weight: 400;
    }

    .size-tipBox {
        width: 100%;
        box-sizing: border-box;
        font-size: 0.85rem;
        color: #151515;
        text-align: left;
        padding: 0 1rem;

        p {
            margin: 0;
            padding: 0;
        }

    }

    .invite-box {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        box-sizing: border-box;

        .invite-text {
            color: #151515;
            font-size: 0.85rem;
        }

        .invite-code {
            font-size: 1.2rem;
            color: #5A3603;
            font-weight: 600;
            text-align: center;
            width: 12rem;
            height: 3rem;
            background: #FBF0D6;
            background-size: 100% 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 1rem 0;
            border-radius: 1rem;
        }


    }

    .invite-btnBox {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        button {
            border: 0;
            outline: none;
        }

        .operation-btn {
            min-width: 15rem;
            height: 4rem;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            padding: 0.5rem 1rem 1rem;
            box-sizing: border-box;
            margin-bottom: 0.5rem;
        }

        .operation-btn-v1 {
            min-width: 15rem;
            height: 3rem;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            padding: 0.5rem 1rem 1rem;
            box-sizing: border-box;
            margin-bottom: 0.5rem;
        }



        .copy-btn {
            background: url('@/assets/diamond-exit.png') no-repeat;
            background-size: 100% 100%;

        }

        .invite-btn {
            background: url('@/assets/gold-exit.png') no-repeat;
            background-size: 100% 100%;

        }

        .no-btn {
            background: #989898;
            color: #fff;
            background-size: 100% 100%;

        }

        .normal-btn {
            background: url('@/assets/operate-btn@2x.png') no-repeat;
            background-size: 100% 100%;
            color: #76160E;
        }

    }

    .red-bag {
        width: 100%;
        height: 22rem;
        background: url('@/assets/red-bag.png') no-repeat;
        background-size: 100% 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        padding: 2rem 0 0;
        box-sizing: border-box;
    }

    .red-bag-bottom {
        position: absolute;
        bottom: 1rem;
    }

    .red-bag-top {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 1rem;

        .point-text {
            color: #974911;
            font-size: 1rem;
        }

        .point-num {
            color: #FC3233;
            font-weight: 600;
            font-size: 1.4rem;
            padding: 1rem 0 0;
            text-align: center;
        }
    }

}

    .record-box {
        min-width: 5rem;
        height: 1.8rem;
        position: absolute;
        top: 1.8rem;
        box-sizing: border-box;
        color: #76160E;
        font-size: 0.75rem;
        font-weight: 600;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .record-en {
        right: 0;
        background: url('@/assets/record.png') no-repeat;
        background-size: 100% 100%;
    }

    .record-ar {
        left: 0;
        background: url('@/assets/record-rt.png') no-repeat;
        background-size: 100% 100%;
    }


.md-title {
    font-size: 1rem;
    font-weight: 800;
    color: #151515;
    text-align: center;
    margin-bottom: 1rem;
}


.md-center-box {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 1rem;
}

.md-space-box {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 1rem;
    gap: 1rem;
}

.md-btn {
    width: 60%;
    height: 2.4rem;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 2rem;
}

.md-label {
    margin-bottom: 1rem;
}

.know-btn {
    background: #00DBB3;
    color: #fff;
}

.cancel-btn {
    background: #E6E7EB;
    color: #878E9A;
}


.rule-box {
    color: #151515;

    .rule-content {
        font-size: 0.85rem;
        text-align: left;

        p {
            margin-bottom: 0.2rem;
            padding: 0;
        }
    }
}

.invite-inputBox {
    width: 100%;
    height: 3rem;
    display: flex;
    align-items: center;
    justify-content: center;


    input {
        width: 100%;
        height: 100%;
        background: #F3F3F3;
        border: none;
        outline: none;
        color: #151515;
        font-size: 1rem;
        font-weight: 600;
        letter-spacing: 0.1rem;
        padding: 0 1.5rem;
        box-sizing: border-box;
        text-align: left;
        border-radius: 0.5rem;
    }

    input::placeholder {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.75rem;
    }
}

.exchange-modalbox {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
}

.exchange-text {
    font-size: 1rem;
    color: #151515;
    text-align: left;
    padding: 1rem 0;

    ::v-deep(.highlight-number) {
        color: #151515;
        font-weight: 600;
        font-size: 1.1rem;
    }
}

.record-modalbox {
    width: 100%;
    height: 20rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #151515;
    overflow-y: auto;
    overflow-x: hidden;
    gap: 1rem;

    .record-list {
        width: 100%;
        height: 4rem;
        display: flex;
        align-items: center;
        justify-content: space-between;

        .record-right {
            width: 6rem;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            color: #FFEA00;
            font-weight: 600;
            font-size: 0.85rem;

            .icon-img {
                width: 1.5rem;
                height: 1.5rem;
                background: url('@/assets/star.png') no-repeat;
                background-size: 100% 100%;
                margin: 0 0.5rem;
            }
        }

        .record-left {
            width: calc(100% - 6rem);
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;


            .list-taskname {
                width: 100%;
                font-size: 0.85 rem;
                font-weight: 600;
                color: #FFECBA;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .list-info {
                width: 100%;
                display: flex;

                .list-info-sm {
                    font-size: 0.8rem;
                    padding-top: 0.5rem;
                    color: #FFECBA;
                }

                .list-info-sm:nth-child(1) {
                    margin-right: 1rem;
                }
            }
        }

    }

    .record-empty {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    }
}



/* 加载动画样式 */
.loading-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #201b29;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 9999;

    .loading-spinner {
        width: 2rem;
        height: 2rem;
        border: 5px solid #fff;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    .loading-text {
        font-size: 0.8rem;
        color: #fff;
        margin-top: 1rem;
    }

    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }

        100% {
            transform: rotate(360deg);
        }
    }

    /* 添加过渡效果样式 */
    .fade-enter-active,
    .fade-leave-active {
        transition: opacity 0.5s ease;
    }

    .fade-enter-from,
    .fade-leave-to {
        opacity: 0;
    }
}
</style>