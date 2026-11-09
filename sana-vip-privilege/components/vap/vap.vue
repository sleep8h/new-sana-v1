<template>
  <view>
    <view ref="anim" :id="domId" class="anim-container"></view>
  </view>
</template>

<script>
import config from "./vapc-v1.json";
import url from "./mp4-v1.mp4";
export default {
  name: "vap",
  props: {
    // 动画视频地址
    url: {
      type: String,
      default: url,
      required: true,
    },
    // 配置文件对象
    config: {
      type: Object,
      default: config,
      required: true,
    },
    // 容器宽度
    width: {
      type: [String, Number],
      default: 200,
    },
    // 容器高度
    height: {
      type: [String, Number],
      default: 200,
    },
    // 是否循环播放
    loop: {
      type: Boolean,
      default: true,
    },
    // 帧率配置
    fps: {
      type: Number,
      default: 60,
    },
    // Dom ID
    domId: {
      type: String,
      default: "anim-container",
    },
    // 精准模式
    accurate: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      access: true,
      vap: null,
      // 资源加载失败后的重试次数
      retryCount: 0,
      reloadTimer: null,
    };
  },
  methods: {
    play(flag) {
      if (!this.access) {
        return;
      }
      const that = this;
      const container = document.getElementById(this.domId);
      if (!container || !window.Vap) {
        this.reload();
        return;
      }
      // 重试时拼接参数，强制浏览器重新请求资源，避免命中失败缓存
      let src = this.url;
      if (this.retryCount > 0) {
        src += (src.indexOf("?") > -1 ? "&" : "?") + "retry=" + this.retryCount;
      }
      try {
        that.vap = window.Vap.default(
          Object.assign(
            {},
            {
              container: container,
              // 素材视频链接
              src: src,
              // 素材配置json对象
              config: this.config,
              width: this.width,
              height: this.height,
              // 同素材生成工具中配置的保持一致
              fps: 60,
              // 静音，保证移动端可自动播放
              mute: true,
              // 是否循环
              loop: true,
              // 起始播放时间点
              beginPoint: 0,
              // 精准模式
              accurate: true,
              // 播放起始时间点(秒)
              // 素材加载/解码失败时的回调，重新加载资源
              onLoadError: () => {
                that.reload();
              },
            },
            flag
              ? {
                  // 融合信息（图片/文字）,同素材生成工具生成的配置文件中的srcTag所对应，比如[imgUser] => imgUser
                  // imgUser: '//shp.qlogo.cn/pghead/Q3auHgzwzM6TmnCKHzBcyxVPEJ5t4Ria7H18tYJyM40c/0',
                  // imgAnchor: '//shp.qlogo.cn/pghead/PiajxSqBRaEKRa1v87G8wh37GibiaosmfU334GBWgk7aC8/140',
                  // textUser: 'user1',
                  // textAnchor: 'user2',
                  type: 2,
                }
              : { type: 1 },
          ),
        )
          .on("playing", () => {
            that.access = false;
            that.retryCount = 0;
            console.log("playing");
          })
          .on("ended", () => {
            that.access = true;
            this.vap = null;
            console.log("play ended");
          })
          .on("frame", (frame, timestamp) => {
            // frame: 当前帧(从0开始)  timestamp: (播放时间戳)
            if (frame === 50) {
              // do something
            }
          });
        window.vap = this.vap;
        console.log(window.vap, "Vap");
      } catch (e) {
        console.error("VAP 初始化失败:", e);
        this.reload();
      }
    },
    // 销毁当前实例并重新加载资源，最多重试 3 次
    reload() {
      if (this.reloadTimer || this.retryCount >= 3) {
        return;
      }
      this.retryCount += 1;
      this.destroyVap();
      this.reloadTimer = setTimeout(() => {
        this.reloadTimer = null;
        this.access = true;
        this.play(0);
      }, 300 * this.retryCount);
    },
    destroyVap() {
      if (this.vap) {
        try {
          this.vap.destroy();
        } catch (e) {
          console.error("VAP 销毁失败:", e);
        }
        this.vap = null;
      }
    },
    pause() {
      this.vap && this.vap.pause();
    },
    playContinue() {
      this.vap && this.vap.play();
    },
  },
  mounted() {
    this.play(0);
  },
  beforeUnmount() {
    // 释放 WebGL 与 video 资源，避免移动端同时解码过多视频导致先创建的实例黑屏
    if (this.reloadTimer) {
      clearTimeout(this.reloadTimer);
      this.reloadTimer = null;
    }
    this.destroyVap();
  },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
.anim-container {
  width: 15.625rem;
  height: 15.625rem;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: auto;
}
</style>
