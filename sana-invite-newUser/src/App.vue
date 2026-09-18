<script setup>
import Home from './views/Home.vue'

import { onMounted } from 'vue'
import { useInitParamsStore } from './store/initParams'
import { getAllUrlParams } from './utils/urlParams'

import { setLanguage } from './i18n'

const store = useInitParamsStore()

onMounted(() => {
  const params = getAllUrlParams()


  store.setParams(params)

  store.platform = detectPlatform()
  
  if (params.language) {
    setLanguage(params.language)
  }

  console.log('设备名称:',navigator.userAgent)
  console.log('平台:',store.platform)
  console.log('安全区域:',store.safeContent)


})

function detectPlatform() {
  const ua = navigator.userAgent.toLowerCase()
  if (/android/.test(ua)) {
    return 'android'
  } else if (/iphone|ipad|ipod|ios/.test(ua)) {
    return 'ios'
  } else {
    // 默认给一个，比如PC端也当作ios或android（建议给ios）
    return 'ios'
  }
}


</script>

<template>
  <div class="home-page">
    <div class="safeTop" :style="{height:store.safeTop + 'px'}"></div>
    <div class="safeContent" :style="{ height: 'calc(100% - ' + store.safeContent + 'px)' }">
      <div class="scroll-view" v-if="store.uid && store.ticket">
        <Home />
      </div>
    </div>
    <div class="safeBottom" :style="{height:store.safeBottom + 'px'}"></div>
  </div>

</template>

<style scoped>
.home-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.safeTop {
  width: 100%;
}

.safeBottom {
  width: 100%;
  position: fixed;
  bottom: 0;
}

.safeContent {
  width: 100%;
}

.scroll-view{
  width: 100%;
  height: 100%;
}


</style>
