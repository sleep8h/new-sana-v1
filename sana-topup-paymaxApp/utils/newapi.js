const apiBaseUrl = "https://api.sanalive.online";

const apiTestUrl = "https://apitest.makilive.com";
const productUrl = "https://api.sanalive.online";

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
        header: {
          ...headers,
          // 'Access-Control-Allow-Origin':'*'
        },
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
      uni.showToast({
        icon: "error",
        title: response.data.message,
        duration: 2000, // 显示时长
      });
      return response.data.message;
    }
  } catch (err) {
    console.error("请求异常:", err);
    uni.showToast({
      title: err.message || "Net Error", // 使用错误消息，若没有则显示默认信息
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
