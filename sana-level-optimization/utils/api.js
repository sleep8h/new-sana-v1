// 引入 API 配置
// 引入环境配置
import currentConfig from '../config/env.js';

// 使用环境配置中的 API 基础 URL
const apiBaseUrl = currentConfig.baseApi;

// console.log('环境地址:',apiBaseUrl)

// 将对象转换为 URL 查询字符串
const buildQueryString = (params = {}) => {
  return Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
};

// 通用请求封装
const request = async (url, method = 'POST', data = {}, headers = {}) => {
  try {
    const fullUrl = `${apiBaseUrl}${url}`;
 
    // 检查是否是 FormData 对象
    const isFormData = data instanceof FormData;
    
    // 如果是 FormData 对象，使用 XMLHttpRequest 发送请求
    if (isFormData) {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, fullUrl, true);
        
        // 设置请求头
        Object.entries(headers).forEach(([key, value]) => {
          xhr.setRequestHeader(key, value);
        });
        
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (e) {
              resolve({ data: xhr.responseText });
            }
          } else {
            reject(new Error(`HTTP错误: ${xhr.status}`));
          }
        };
        
        xhr.onerror = () => {
          reject(new Error('网络请求失败'));
        };
        
        xhr.send(data);
      });
    } else {
      // 如果不是 FormData 对象，使用 uni.request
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
        console.error('请求失败:', error);
        throw new Error(error.errMsg || '网络请求失败');
      }

      if (response.data.code == 200 ) {

        // uni.showToast({
        // 	title: response.data.message,
        // 	duration: 500, // 显示时长
        // })
        return response.data;
      } else {
        console.error('请求错误:', response);
        return response.data;
        // throw new Error(`HTTP错误: ${response.data.code}`);
      }
    }
  } catch (err) {
    console.error('请求异常:', err);
    uni.showToast({
      title: err.message || '网络请求异常', // 使用错误消息，若没有则显示默认信息
      icon: 'none', // 仅显示文本
      duration: 2000, // 显示时长
    })
    throw err;
  }
};

// JSON 格式 POST 请求
export const postJson = async (url, data = {}) => {
  return await request(url, 'POST', data, {
    'Content-Type': 'application/json',
  });
};

// form-data 格式 POST 请求
// export const postFormData = async (url, data = {}) => {
//   const formData = new FormData();
//   Object.entries(data).forEach(([key, value]) => formData.append(key, value));
//   return await request(url, 'POST', formData, {
//     'Content-Type': 'multipart/form-data',
//   });
// };

//  form-data 格式 POST 请求（支持文件上传）
export const postFormData = async (url, data = {}) => {
  // 检查 data 是否已经是 FormData 对象
  if (data instanceof FormData) {
    return await request(url, 'POST', data, {
      // 这里不需要手动设置 'Content-Type'，浏览器会自动添加 boundary
    });
  }
  
  // 如果不是 FormData 对象，则创建一个新的
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    // 如果 value 是 File 或 Blob，则直接添加
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value, value.name || 'file'); 
    } else {
      formData.append(key, value);
    }
  });

  return await request(url, 'POST', formData, {
    // 这里不需要手动设置 'Content-Type'，浏览器会自动添加 boundary
  });
};



// x-www-form-urlencoded 格式 POST 请求
export const postUrlEncoded = async (url, data = {}) => {
  const encodedData = buildQueryString(data);
  return await request(url, 'POST', encodedData, {
    'Content-Type': 'application/x-www-form-urlencoded',
  });
};

// GET 请求
export const getRequest = async (url, params = {}) => {
  const queryString = buildQueryString(params);
  const fullUrl = queryString ? `${url}?${queryString}` : url;
  return await request(fullUrl, 'GET');
};

// H5&web上传图片
export const uploadFile = async (url, filePath, fileName = 'file') => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${apiBaseUrl}${url}`,
      filePath, // 文件路径
      name: fileName, // 后端接收的字段名
      formData: {}, // 额外参数
      success: (res) => {
        try {
          const data = JSON.parse(res.data);
          resolve(data);
        } catch (error) {
          reject(new Error('解析响应数据失败'));
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '上传失败',
          icon: 'none',
        });
        reject(err);
      },
    });
  });
};


// 工具：base64 转 Blob（可提取到 utils）
export const base64ToBlob = (base64Data, contentType = 'image/jpeg') => {
  const byteString = atob(base64Data.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: contentType });
};

// 上传 base64 图片方法（支持 File/Blob）
export const uploadBase64File = async (base64Str, uploadUrl = 'upload/file', fileName = 'upload.jpg') => {
  try {
    // 自动识别 MIME 类型
    const match = base64Str.match(/^data:(.+);base64,/);
    const mimeType = match ? match[1] : 'image/jpeg';

    const blob = base64ToBlob(base64Str, mimeType);
    const file = new File([blob], fileName, { type: mimeType });

    const res = await postFormData(uploadUrl, {
      file,
      // 可选：附带其他参数，如 desc: '用户上传图片'
    });

    return res;
  } catch (err) {
    console.error('Base64 上传失败:', err);
    uni.showToast({
      title: '图片上传失败',
      icon: 'none',
    });
    throw err;
  }
};
