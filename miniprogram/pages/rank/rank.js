// pages/rank/rank.js
const api = require('../../services/api');

Page({
  data: {
    activeTab: 'global',   // 'global' | 'friend'
    globalList: [],
    friendList: [],
    loading: false,
    page: 1,
    hasMore: true,
    myRank: null,
    myScore: null
  },

  onLoad() {
    this.loadGlobal();
  },

  onShow() {
    // 每次进入刷新
    this.loadGlobal();
  },

  onShareAppMessage() {
    return {
      title: '我在2048中挑战高分，快来和我比一比！',
      path: '/pages/game/game'
    };
  },

  // ========== Tab 切换 ==========

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    this.setData({ activeTab: tab, globalList: [], friendList: [], page: 1, hasMore: true });
    if (tab === 'global') {
      this.loadGlobal();
    } else {
      this.loadFriend();
    }
  },

  // ========== 全服排行榜 ==========

  async loadGlobal(refresh = true) {
    if (this.data.loading) return;
    const page = refresh ? 1 : this.data.page;
    this.setData({ loading: true });
    try {
      const res = await api.getGlobalRank(page, 20);
      if (res.code === 0) {
        const list = res.data.list || [];
        this.setData({
          globalList: refresh ? list : [...this.data.globalList, ...list],
          page: page + 1,
          hasMore: list.length === 20,
          myRank: res.data.myRank,
          myScore: res.data.myScore
        });
      }
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  // ========== 好友排行榜 ==========

  async loadFriend() {
    this.setData({ loading: true });
    try {
      // 通过 wx.getFriendCloudStorage 获取好友数据（需要开放数据域）
      // 这里演示直接调后端接口（需传入好友 openId 列表）
      const res = await api.getFriendRank([]);
      if (res.code === 0) {
        this.setData({ friendList: res.data.list || [] });
      }
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  // ========== 下拉刷新 ==========

  onPullDownRefresh() {
    if (this.data.activeTab === 'global') {
      this.loadGlobal(true).then(() => wx.stopPullDownRefresh());
    } else {
      this.loadFriend().then(() => wx.stopPullDownRefresh());
    }
  },

  // ========== 上拉加载更多（全服） ==========

  onReachBottom() {
    if (this.data.activeTab === 'global' && this.data.hasMore) {
      this.loadGlobal(false);
    }
  }
});
