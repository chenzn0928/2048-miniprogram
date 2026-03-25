// pages/login/login.js
const api = require('../../services/api');

Page({
  data: {
    loading: false
  },

  onLoad() {
    // 已登录则直接跳转游戏页
    const token = wx.getStorageSync('token');
    if (token) {
      this.goToGame();
    }
  },

  async handleLogin() {
    if (this.data.loading) return;
    this.setData({ loading: true });
    try {
      await api.wxLogin();
      this.goToGame();
    } catch (err) {
      wx.showToast({ title: '登录失败，请重试', icon: 'none' });
      console.error('登录失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  goToGame() {
    wx.switchTab({ url: '/pages/game/game' });
  }
});
