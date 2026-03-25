-- =========================================
-- 2048 微信小程序 数据库初始化脚本
-- =========================================

CREATE DATABASE IF NOT EXISTS game2048 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE game2048;

-- ===== 用户表 =====
CREATE TABLE IF NOT EXISTS `user` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    `openid`      VARCHAR(64)  NOT NULL                COMMENT '微信 openid',
    `nickname`    VARCHAR(64)  DEFAULT ''              COMMENT '昵称',
    `avatar`      VARCHAR(512) DEFAULT ''              COMMENT '头像 URL',
    `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ===== 分数记录表 =====
CREATE TABLE IF NOT EXISTS `score` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`     BIGINT       NOT NULL                COMMENT '用户 id（关联 user.id）',
    `score`       INT          NOT NULL DEFAULT 0      COMMENT '本局得分',
    `max_tile`    INT          NOT NULL DEFAULT 0      COMMENT '本局最大方块值',
    `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id`  (`user_id`),
    KEY `idx_score`    (`score` DESC),
    KEY `idx_created`  (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分数记录表';
