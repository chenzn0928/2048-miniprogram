// pages/game/game.js
const gameUtil = require('../../utils/game');
const api = require('../../services/api');

// 方块颜色映射
const TILE_COLORS = {
  0:    { bg: '#cdc1b4', color: '#776e65' },
  2:    { bg: '#eee4da', color: '#776e65' },
  4:    { bg: '#ede0c8', color: '#776e65' },
  8:    { bg: '#f2b179', color: '#f9f6f2' },
  16:   { bg: '#f59563', color: '#f9f6f2' },
  32:   { bg: '#f67c5f', color: '#f9f6f2' },
  64:   { bg: '#f65e3b', color: '#f9f6f2' },
  128:  { bg: '#edcf72', color: '#f9f6f2' },
  256:  { bg: '#edcc61', color: '#f9f6f2' },
  512:  { bg: '#edc850', color: '#f9f6f2' },
  1024: { bg: '#edc53f', color: '#f9f6f2' },
  2048: { bg: '#edc22e', color: '#f9f6f2' }
};

Page({
  data: {
    board: [],          // 4×4 二维数组
    flatBoard: [],      // 渲染用的一维数组（含样式）
    score: 0,
    bestScore: 0,
    gameOver: false,
    gameWon: false,
    continueAfterWin: false,
    uploading: false
  },

  // 触摸起点
  _touchStartX: 0,
  _touchStartY: 0,

  onLoad() {
    const best = wx.getStorageSync('bestScore') || 0;
    this.setData({ bestScore: best });
    this.newGame();
  },

  onShareAppMessage() {
    return {
      title: `我在2048中得了 ${this.data.score} 分，快来挑战！`,
      path: '/pages/game/game',
      imageUrl: '' // 可替换为分享图片
    };
  },

  // ========== 游戏控制 ==========

  newGame() {
    const board = gameUtil.initBoard();
    this.setData({
      board,
      flatBoard: this.buildFlatBoard(board),
      score: 0,
      gameOver: false,
      gameWon: false,
      continueAfterWin: false,
      uploading: false
    });
  },

  // 将二维 board 转换为含样式信息的一维数组，便于 wxml 渲染
  buildFlatBoard(board) {
    const flat = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = board[r][c];
        const colorInfo = TILE_COLORS[val] || { bg: '#3c3a32', color: '#f9f6f2' };
        flat.push({
          value: val,
          display: val === 0 ? '' : String(val),
          bg: colorInfo.bg,
          color: colorInfo.color,
          fontSize: val >= 1024 ? '36rpx' : val >= 128 ? '44rpx' : '52rpx'
        });
      }
    }
    return flat;
  },

  // ========== 触摸事件处理 ==========

  onTouchStart(e) {
    this._touchStartX = e.touches[0].clientX;
    this._touchStartY = e.touches[0].clientY;
  },

  onTouchEnd(e) {
    if (this.data.gameOver) return;

    const dx = e.changedTouches[0].clientX - this._touchStartX;
    const dy = e.changedTouches[0].clientY - this._touchStartY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    // 最小滑动距离 30px
    if (Math.max(absDx, absDy) < 30) return;

    let direction;
    if (absDx > absDy) {
      direction = dx > 0 ? 'right' : 'left';
    } else {
      direction = dy > 0 ? 'down' : 'up';
    }
    this.doMove(direction);
  },

  doMove(direction) {
    const { board, score, gameWon, continueAfterWin } = this.data;
    const result = gameUtil.move(board, direction);

    if (!result.moved) return;

    const newScore = score + result.score;
    const bestScore = Math.max(newScore, this.data.bestScore);

    if (bestScore > this.data.bestScore) {
      wx.setStorageSync('bestScore', bestScore);
    }

    const won = !continueAfterWin && gameUtil.hasWon(result.board);
    const over = !gameUtil.hasMovesLeft(result.board);

    this.setData({
      board: result.board,
      flatBoard: this.buildFlatBoard(result.board),
      score: newScore,
      bestScore,
      gameWon: won,
      gameOver: over && !won
    });

    // 游戏结束时上传分数
    if (over && !won) {
      this.uploadScore(newScore, this.getMaxTile(result.board));
    }
  },

  getMaxTile(board) {
    return Math.max(...board.map(row => Math.max(...row)));
  },

  // ========== 赢了之后继续 ==========

  continueGame() {
    this.setData({ gameWon: false, continueAfterWin: true });
  },

  // ========== 分数上传 ==========

  async uploadScore(score, maxTile) {
    const token = wx.getStorageSync('token');
    if (!token) return; // 未登录不上传

    this.setData({ uploading: true });
    try {
      await api.uploadScore(score, maxTile);
    } catch (err) {
      console.error('上传分数失败', err);
    } finally {
      this.setData({ uploading: false });
    }
  },

  // ========== 按钮事件 ==========

  onNewGame() {
    wx.showModal({
      title: '新游戏',
      content: '确定要开始新游戏吗？当前进度将丢失。',
      success: (res) => {
        if (res.confirm) this.newGame();
      }
    });
  },

  onShare() {
    // 触发 onShareAppMessage
    wx.showShareMenu({ withShareTicket: true });
  },

  onGoRank() {
    wx.switchTab({ url: '/pages/rank/rank' });
  }
});
