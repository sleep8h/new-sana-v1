import axios from 'axios';

import * as jsrsasign from 'jsrsasign';

// 获取前端回调地址
const frontUrl = window.location.href;
console.log('frontUrl',frontUrl);


// 测试环境 && UAT环境

// const BASE_URL = 'https://pay-gate-uat.payermax.com/aggregate-pay/api/gateway/';

// const merchantNo = 'SDP01010114914670';// 商户号
// const appid = 'c9e54111eaae4d319d6c5806ea6dea23';// appid


// const privateKey = `-----BEGIN PRIVATE KEY-----
// MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCPcJfxbPY6AQUCTq4TCKMgsVGYC/MCHvCaoevhShgNU9GE6QZ3QnUDIonlaZC+UNHD43VScE1bVzN98TSFO5P3dtjFIIicYfUdae2QmIQkYVk2whXPZ9+NScRmndTH3xR9BYQJpf0RVerevEANehRsytZz4bixXyKdoyO0ooZ9VwWhzioovo3awr5kC/oyIGsePxIGKMY2mMKb997C97DY+wHW8gKx7agPMdFc/Bik88drveRtUb2FZfxX8S4q+I2iF6UAaVnmdOgIxbjHsnpurd1O6k846zBzdJfM33z4LY30QdvGpDR2PeXGJXOJ/zol93vnx7I47Wsd5j84mnIdAgMBAAECggEAbAL3B59rUoZOBUzGHCMW45livcHRvbkaqPZhLwaiUfbaAOGQMuHiRvgNKqlxiz5EluODBw710WA6sA2f5OvWIjRmSxqShF/nObz4XTfb2aFMksVXsxSe7D+uGy+ieNdtEC/FG5bYl+NAt3S+LufM1ZdwIVbJwxbGdDnSu0TfTSXDXpWusOakQPyWpQbRimWtl1eFOGpdtVmhcAr+AUSldKaBqEzkOmNdrmesoSSgsxJDw9z90+0dnrNkq/9qPHZRRvBC4HeAEJJ711NVWDFCi5Ff1vELVv7cMjTL+H+DKfGsYwZIdcl1dVH2KZ+mluX8G7Wkq5AbUe6QZgCRCZtPaQKBgQDkNXcZKcTb4Lt+4Rk81IXq4NHLMdRbdv7ML0r741yHn/1rQHmVVSDBUz8ZEOVa+whdSSF5YaEFqxWlCfAi4JDB79jYutefdmUxlNpqPlzwyOicidLQeiOyN5iwSbvzz6aQKCLlxVd0e24281d2eyAU2hTG0P8Js0Z3eQJAlB5FnwKBgQCg6GhixImEHyUud7RiP0glL00HVeSweBSZkjLzORC0X8L9RiqCWB+ZXAvPtYWremh1ZtJmdIisa65py79BfVfcee7RqbSgaCR7JqlpmLow3Y5/XB/ltIxxijHMCGrIIvjv2ZLcgNaqwlK1uZLsWgjeQuGoVP9204Qkbyd1BNhWwwKBgDFCIRz7WRSk45O1fr8UmHtkX6RecxnzC3iDVMod/2D+9bJqzlOfdlyEXYBJl1gWC24nVORgYGNa1Gc1R/IfSt+xp7rQSa6P3bPgD20TXPhURXFUhn6dfor/WSPkJn+v+KHxJ+c0u3XXFqkhyWU3mmslz4pCnmo3miQ7qHLMBeS9AoGBAI0VmklXmFfvUxOeQ9yNLf3krn6LEnyknTNWHDRkyb/N41NdzXICQJqgOX8C41RKfQLLiBnrfdboh8IdsvGCLKKViw/s5AJtrecJLCv5jO/Bo+sJ5LHtD+ORzz3d93rKJ0lulTWgBhktT4YlU6zG+NWhAOkutdwDc+7aQ1d4SxQvAoGAH6ECQ8tJl8grExUff3yDotORvjtqQ55D9c+YG342BOLxvJJFriAwk6+MA24DFrQMNfKLz6rVy6lTTlye2n2nEfeZ/ZLB7mqmfXzEkEviTZK7/axWmj4b3Na2461y1nrIEMhOTldZ0OI4eV1RCv3dfacROezNdDmaEHGM7WienV8=
// -----END PRIVATE KEY-----`;


// 正式环境

const BASE_URL = 'https://pay-gate.payermax.com/aggregate-pay/api/gateway/';

const merchantNo = 'P01010117934570';// 商户号
const appid = '0ade8df361de435f84c2b7dfb8bd8ab5';// appid


const privateKey = `-----BEGIN PRIVATE KEY-----
MIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCevAkaf95Mu644EzjZiRnrQ43MHnfhrYsKT6PJ6AGmm84FzgnO4zyytD1Zd8JoQDPpnDX/WMfzWeO9piu3iUG0mT3MOpD45unGCFmtX1d/Dx3/c82Eha822lPymyxOatg+iiQ1jL7hg+V4aFbIkXXVnfN4ZgIL7PGdqmNPMT7vrri3rAudFAUxFhO9WPAWObnidFC8JEzlDrCITWnm7iUDm5ucMqQMQIjuwSu/gHsqHlms1Z3zYb2m5/z4vFl576/sF7Wjzf++xVt88PlsaBA9xjkjuWtYWy1Lx2w8RC0JTj0/nLR7q2jqyG7ZoAmS2utzglUDRWWZpfLy3GXPvGjxAgMBAAECggEAC+27jWdAkGmmPQaMxiQ8c2afOFCt16LQCRVVDK5HuXqJ7/u81vRSsmdDGP8b9/OjMxIPKMJGPG5r4+uh62gALQ87Cqb4EAxiUwR7oMDCdYTwTysnrabSNQARQPESUk5LM9/zuqZ6Db54tyS4KNhtj4EQM+MOklDbE2sjjWb5AM/0f4aMQDc3jQHrckwAhDFqhEWhs6GcUn2ftlH4ig8/UXOOFB1f1H2fDPsZagwoT9CX9nxGEZ/zgU4ZCVQCgYnSJXDdLJ5p+biG5rLLWDdGV4jvq0iFFS6v7AydcitwK9MwxqImihFZ7FZBZe09W3dWy12P8VkakqAUv2Rodm+XpQKBgQD7G/ALmG1h4dvdEosfXbcdfqForoumZpxMwc7ZU6I96wYzMHbUslYODMQAk6E27qpBPeQ9sFBo6NIHz3IJHktETL4dos844dTr54t5MWxiowhMJmskSd7tKLec1lqCQ0ZcCUkI/r/2jROPgOjqpEwOHB/F5vKloMVa+QCASxFY8wKBgQCh04GWJdd1gPKP2mTgxbdv9qil+Sbr1F9ALBRGCPAI81IeXe97DBQxClFAUcmf0mhOv3/FhhGIPbdw2c+ZNHwMbxy+3A8emQcREqGjoMd2JuqrboH6dDi5NhxCcLsGCUYRdWHMo8EVcUso1hvyWTx2l8TwyP9Tm8y30KGH6TGviwKBgETTjIDxH5IDoQrAKWfIfQdVjRIvPVG3sEGNoY+Jz99eys0/DGMSGmoxb4uk6zwuQHYva57I89E9d0vyvRPovMKUsktXM6soov6h8WWfeVCz1PNiWF2S7cpdLa6MRjSMEf3qAZ24jY8bbfAYaj7eF4aKiN7qhTmGjnF37H49lRynAoGAAQRvYB5EyHxTCgx5beBQUufeD40NbZYcMy8TwYz01VmSPpaglslwpw5FjH33IoYUGcqiZv98xLp+mLsFzxTBYuKf76M6hRq5LKZNVdYA6wE7oHBFaOmqIZ/xdYl344XTZvCx+LNe11+q9UrDSja9ZpF1r33T/RaRpuYs3cndghkCgYBPMbA7lefHDnNBvrpbXebhUe3W05qN2pileXCEHQMi08BzlVWQ8rGFsT35C3SFTaOvhNTmZwlqDhmITltdLmBnUzOSZKu4/g/Avgy1AuMdZG/nq5Bo7BmGaptwMN3lUNRzfrpKmpZ07o9fUvf3eZlEG4vVvnkuqXcQQCk2hgNN3g==
-----END PRIVATE KEY-----`;



// 创建通用的 axios 请求函数
const sendPaymaxRequest = async (endpoint, paymaxParam) => {
  // 构造请求体
  const data = {
    version: '1.1',
    keyVersion: '1',
    requestTime: paymaxParam.requestTime, // 客户端传入的请求时间
    appId: appid, // 固定的 appId
    merchantNo: merchantNo, // 固定的 merchantNo
    data: {
      outTradeNo: paymaxParam.outTradeNo, // 唯一订单号
      subject: paymaxParam.subject, // 标题
      totalAmount: paymaxParam.totalAmount, // 总金额
      currency: paymaxParam.currency, // 货币单位
      country: paymaxParam.country, // 国家
      userId: paymaxParam.userId, // 用户 ID
      language: 'en', // 默认语言
      reference: 'reference查询和回调返回', // 可自定义
      frontCallbackUrl: frontUrl, // 前端回调 URL http://www.baidu.com 
      notifyUrl: 'https://www.rokalive.online/payermax/callBack', // 后端通知 URL http://www.notifyUrl.com
      integrate: 'Hosted_Checkout', // 集成类型
      expireTime: '1800', // 过期时间（单位：秒）
      paymentDetail: {
        paymentMethodType: paymaxParam.paymentMethod, // 支付方式
        targetOrg: paymaxParam.targetOrg, // 目标组织
      },
    },
  };
  
  // 对请求体进行签名
	const sign = generateSign(data);

  // 设置请求头
  const headers = {
    sign: sign, // 签名
    'Content-Type': 'application/json', // 设置请求头 Content-Type
    Accept: 'application/json', // 接受返回 JSON 数据
  };

  try {
    // 使用 axios 发送请求，拼接不同的接口
    const response = await axios.post(`${BASE_URL}${endpoint}`, data, { headers });
    return response.data; // 返回接口响应数据
  } catch (error) {
    console.error('请求失败:', error);
    throw error; // 错误抛出
  }
};

// 生成RSA签名的函数
const generateSign = (data) => {
  // 将请求体数据转换为JSON字符串
  const jsonString = JSON.stringify(data);

  // 创建 RSA 私钥对象
  const rsaKey = jsrsasign.KEYUTIL.getKey(privateKey);

  // 创建一个签名对象，指定使用的算法
  const signature = new jsrsasign.KJUR.crypto.Signature({ "alg": "SHA256withRSA" });
  signature.init(rsaKey);
  signature.updateString(jsonString);

  // 对请求体数据进行签名，返回 Base64 编码的签名
  const signed = signature.sign();
  // console.log(jsrsasign.hextob64(signed))
  return jsrsasign.hextob64(signed); // 返回 Base64 编码的签名
};

export default sendPaymaxRequest;
