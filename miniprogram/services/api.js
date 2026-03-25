// services/api.js —— 封装所有后端请求

const app = getApp();

/**
 * 通用请求封装
 */
function request(method, path, data = {}) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token') || '';
    wx.request({
      url: `${app.globalData.baseUrl}${path}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      success(res) {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res);
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 微信登录 —— 用 wx.login 拿到 code，传给后端换 token
 */
function wxLogin() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(loginRes) {
        if (!loginRes.code) {
          reject(new Error('wx.login 失败'));
          return;
        }
        request('POST', '/auth/login', { code: loginRes.code })
          .then(data => {
            if (data.code === 0) {
              wx.setStorageSync('token', data.data.token);
              wx.setStorageSync('userInfo', data.data.userInfo);
              app.globalData.token = data.data.token;
              app.globalData.userInfo = data.data.userInfo;
              resolve(data.data);
            } else {
              reject(new Error(data.message || '登录失败'));
            }
          })
          .catch(reject);
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 上传分数
 */
function uploadScore(score, maxTile) {
  return request('POST', '/game/score', { score, maxTile });
}

/**
 * 获取全服排行榜
 */
function getGlobalRank(page = 1, size = 20) {
  return request('GET', `/rank/global?page=${page}&size=${size}`);
}

/**
 * 获取好友排行榜（传入好友的 openid 列表）
 */
function getFriendRank(openIds = []) {
  return request('POST', '/rank/friend', { openIds });
}

module.exports = { wxLogin, uploadScore, getGlobalRank, getFriendRank };
