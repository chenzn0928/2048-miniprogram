// app.js
App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'https://your-server.com/api' // 替换为实际后端地址
  },

  onLaunch() {
    // 检查本地存储的 token
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
  }
});
