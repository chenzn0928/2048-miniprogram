# 2048 微信小程序 —— 前端

## 目录结构

```
miniprogram/
├── app.js              # 全局 App，存储 token / userInfo / baseUrl
├── app.json            # 页面路由、tabBar 配置
├── app.wxss            # 全局样式
├── sitemap.json
├── pages/
│   ├── login/          # 微信一键登录页
│   ├── game/           # 2048 游戏主页
│   └── rank/           # 排行榜页（全服 + 好友）
├── utils/
│   └── game.js         # 2048 核心逻辑（纯函数，无副作用）
└── services/
    └── api.js          # 后端接口封装
```

## 快速开始

1. 用微信开发者工具打开 `miniprogram/` 目录
2. 在 `app.js` 中修改 `baseUrl` 为你的后端地址：
   ```js
   baseUrl: 'https://your-server.com/api'
   ```
3. 在微信公众平台配置合法域名（request 合法域名）
4. 编译运行即可

## 功能说明

| 页面 | 功能 |
|------|------|
| login | wx.login 获取 code → 调后端 `/auth/login` 换 token |
| game  | 4×4 棋盘滑动合并、分数统计、游戏结束上传分数、好友分享 |
| rank  | 全服 Top 榜（分页上拉加载）、好友排行榜、下拉刷新 |

## 核心逻辑说明（utils/game.js）

- `initBoard()` —— 初始化棋盘，随机放置两个初始方块
- `move(board, direction)` —— 执行一次移动，返回 `{ board, score, moved }`
- `hasMovesLeft(board)` —— 判断是否还有合法移动
- `hasWon(board)` —— 判断是否出现 2048

## 注意事项

- tabBar 图标需自行准备 `images/game.png`、`images/game_active.png`、`images/rank.png`、`images/rank_active.png`（建议 81×81px PNG）
- 好友排行榜需要微信开放数据域支持，当前实现为调后端接口方案
- 分享功能使用 `open-type="share"` 按钮触发，无需额外配置
