package com.game2048.service.impl;

import com.game2048.dto.ScoreRequest;
import com.game2048.entity.Score;
import com.game2048.mapper.ScoreMapper;
import com.game2048.service.GameService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class GameServiceImpl implements GameService {

    @Value("${rank.global-key}")
    private String globalRankKey;

    @Autowired
    private ScoreMapper scoreMapper;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Override
    public void uploadScore(Long userId, ScoreRequest request) {
        // 1. 写 MySQL 明细记录
        Score score = new Score();
        score.setUserId(userId);
        score.setScore(request.getScore());
        score.setMaxTile(request.getMaxTile());
        scoreMapper.insert(score);

        // 2. 更新 Redis ZSet（只保留历史最高分）
        Double currentBest = redisTemplate.opsForZSet().score(globalRankKey, String.valueOf(userId));
        if (currentBest == null || request.getScore() > currentBest.intValue()) {
            redisTemplate.opsForZSet().add(globalRankKey, String.valueOf(userId), request.getScore());
            log.info("用户 {} 刷新最高分: {} -> {}", userId, currentBest, request.getScore());
        }
    }
}
