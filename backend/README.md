# 2048 微信小程序 —— 后端

## 技术栈

- Spring Boot 2.7.x
- MyBatis + MySQL 8.0
- Redis（ZSet 实现排行榜）
- JWT（自定义 token）
- Hutool（HTTP 请求微信接口）

## 目录结构

```
backend/
├── pom.xml
└── src/main/
    ├── java/com/game2048/
    │   ├── Game2048Application.java
    │   ├── common/Result.java          # 统一响应体
    │   ├── config/
    │   │   ├── AuthInterceptor.java    # JWT 认证拦截器
    │   │   ├── WebMvcConfig.java       # 路由拦截 + CORS
    │   │   ├── RedisConfig.java        # RedisTemplate 配置
    │   │   └── GlobalExceptionHandler.java
    │   ├── controller/
    │   │   ├── AuthController.java     # POST /auth/login
    │   │   ├── GameController.java     # POST /game/score
    │   │   └── RankController.java     # GET /rank/global, POST /rank/friend
    │   ├── service/ + service/impl/
    │   ├── mapper/                     # MyBatis Mapper
    │   ├── entity/                     # User, Score
    │   ├── dto/                        # 请求/响应 VO
    │   └── util/JwtUtil.java
    └── resources/
        ├── application.yml             # 配置模板
        └── schema.sql                  # 建表 SQL
```

## 快速开始

### 1. 准备数据库

```bash
mysql -u root -p < src/main/resources/schema.sql
```

### 2. 修改配置

编辑 `src/main/resources/application.yml`，填写：

```yaml
spring.datasource.password: <你的 MySQL 密码>
wx.miniapp.appid: <小程序 AppID>
wx.miniapp.secret: <小程序 AppSecret>
jwt.secret: <自定义密钥，建议 32 位以上>
```

### 3. 启动

```bash
mvn spring-boot:run
# 或打包后运行
mvn clean package -DskipTests
java -jar target/game2048-backend-1.0.0.jar
```

## 接口文档

### POST /api/auth/login

微信登录，code 换 token。

**请求体：**
```json
{ "code": "wx_login_code", "nickname": "可选", "avatar": "可选" }
```

**响应：**
```json
{
  "code": 0,
  "data": {
    "token": "eyJ...",
    "userInfo": { "userId": 1, "nickname": "xxx", "avatar": "..." }
  }
}
```

---

### POST /api/game/score

上传分数（需 `Authorization: Bearer <token>`）。

**请求体：**
```json
{ "score": 12345, "maxTile": 1024 }
```

---

### GET /api/rank/global?page=1&size=20

全服排行榜（需登录）。Redis ZSet 倒序分页。

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [{ "userId": 1, "nickname": "xxx", "score": 99999, "rank": 1 }],
    "myRank": 42,
    "myScore": 8888
  }
}
```

---

### POST /api/rank/friend

好友排行榜（需登录）。

**请求体：**
```json
{ "openIds": ["oXxx1", "oXxx2"] }
```

## 排行榜设计说明

全服排行榜使用 Redis ZSet：
- Key：`rank:global`
- Member：`userId`（字符串）
- Score：用户历史最高分

每次上传分数时，只有超过历史最高分才会更新 ZSet，保证排行榜始终是最高分排名。

## 注意事项

- 生产环境请将 `jwt.secret` 替换为强随机密钥，并通过环境变量注入
- 微信 AppSecret 不要提交到代码仓库，建议使用环境变量或配置中心
- Redis 排行榜 Key 默认不过期，如需定期重置可在 `application.yml` 中配置 `rank.expire-days`
