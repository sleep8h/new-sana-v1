// 引入 API 配置
import currentConfig from "../config/env.js";

// 使用环境配置中的 API 基础 URL
const apiBaseUrl = currentConfig.baseApi;

// const testBaseUrl = "https://apitest.makilive.com/";

// const prodBaseUrl = 'https://api.sanalive.online/';

// const apiBaseUrl = prodBaseUrl;

// 将对象转换为 URL 查询字符串
const buildQueryString = (params = {}) => {
  return Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
};

// 通用请求封装
const request = async (url, method = "POST", data = {}, headers = {}) => {
  try {
    const fullUrl = `${apiBaseUrl}${url}`;

    const [error, response] = await new Promise((resolve) => {
      uni.request({
        url: fullUrl,
        method,
        data,
        header: headers,
        success: (res) => resolve([null, res]),
        fail: (err) => resolve([err, null]),
      });
    });

    if (error) {
      console.error("请求失败:", error);
      throw new Error(error.errMsg || "网络请求失败");
    }

    if (response.data.code == 200) {
      // uni.showToast({
      // 	title: response.data.message,
      // 	duration: 500, // 显示时长
      // })
      return response.data;
    } else {
      console.error("请求错误:", response);
      return response.data;
      // throw new Error(`HTTP错误: ${response.data.code}`);
    }
  } catch (err) {
    console.error("请求异常:", err);
    uni.showToast({
      title: err.message || "网络请求异常", // 使用错误消息，若没有则显示默认信息
      icon: "none", // 仅显示文本
      duration: 2000, // 显示时长
    });
    throw err;
  }
};

// JSON 格式 POST 请求
export const postJson = async (url, data = {}) => {
  return await request(url, "POST", data, {
    "Content-Type": "application/json",
  });
};

// form-data 格式 POST 请求
export const postFormData = async (url, data = {}) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => formData.append(key, value));
  return await request(url, "POST", formData, {
    "Content-Type": "multipart/form-data",
  });
};

// x-www-form-urlencoded 格式 POST 请求
export const postUrlEncoded = async (url, data = {}) => {
  const encodedData = buildQueryString(data);
  return await request(url, "POST", encodedData, {
    "Content-Type": "application/x-www-form-urlencoded",
  });
};

// GET 请求
export const getRequest = async (url, params = {}) => {
  const queryString = buildQueryString(params);
  const fullUrl = queryString ? `${url}?${queryString}` : url;
  return await request(fullUrl, "GET");
};
