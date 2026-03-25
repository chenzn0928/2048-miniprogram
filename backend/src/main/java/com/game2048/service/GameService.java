package com.game2048.service;

import com.game2048.dto.ScoreRequest;

public interface GameService {
    /**
     * 上传分数：只保留历史最高分到 Redis ZSet，同时写 MySQL 明细
     */
    void uploadScore(Long userId, ScoreRequest request);
}
