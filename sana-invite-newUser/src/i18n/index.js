import { createI18n } from "vue-i18n";
import zh from "./langs/zh";
import en from "./langs/en";
import pt from "./langs/pt";
import ar from "./langs/ar";
import tr from "./langs/tr";

// 语言包
const messages = {
  zh,
  en,
  pt,
  ar,
  tr,
};

// 语言代码映射
const languageMap = {
  zh: "zh",
  ch: "zh",
  "zh-cn": "zh",
  "zh-tw": "zh",
  en: "en",
  "en-us": "en",
  "en-gb": "en",
  pt: "pt-BR",
  ar: "ar",
  tr: "tr",
};

// 获取URL中的语言参数（支持hash参数）
const getUrlLanguage = () => {
  // 获取hash部分
  const hash = window.location.hash;
  if (hash) {
    // 移除#号和可能的路径，只保留参数部分
    const paramsStr = hash.split("?")[1] || hash.split("/")[1] || hash.substring(1);
    // 分割参数
    const params = paramsStr.split("&");
    for (const param of params) {
      const [key, value] = param.split("=");
      if (key === "language") {
        // 转换语言代码
        return languageMap[value.toLowerCase()] || "en";
      }
    }
  }
  return null;
};

// 获取最终使用的语言
const getFinalLanguage = () => {
  // 优先级：URL参数 > 本地存储 > 浏览器语言 > 默认语言
  const urlLang = getUrlLanguage();
  if (urlLang) {
    console.log("从URL获取到语言:", urlLang);
    return urlLang;
  }

  const localLang = localStorage.getItem("language");
  if (localLang) {
    console.log("从本地存储获取到语言:", localLang);
    return localLang;
  }

  console.log("使用默认语言: en");
  return "en";
};

// 创建i18n实例
const i18n = createI18n({
  legacy: false, // 使用Composition API模式
  locale: getFinalLanguage(), // 使用最终确定的语言
  fallbackLocale: "en", // 回退语言
  messages,
  silentTranslationWarn: true, // 关闭翻译警告
  silentFallbackWarn: true, // 关闭回退警告
  missingWarn: false, // 关闭缺失警告
  fallbackWarn: false, // 关闭回退警告
  escapeParameterHtml: false, // ✅ 添加这行，允许参数中使用 HTML
});

// 切换语言方法
export const setLanguage = (lang) => {
  // 转换语言代码
  const mappedLang = languageMap[lang.toLowerCase()] || "en";
  i18n.global.locale.value = mappedLang;
  localStorage.setItem("language", mappedLang);
  document.querySelector("html").setAttribute("lang", mappedLang);
  console.log("语言已切换到:", mappedLang);
};

export default i18n;
