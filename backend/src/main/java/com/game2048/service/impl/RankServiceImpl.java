package com.game2048.service.impl;

import com.game2048.dto.FriendRankRequest;
import com.game2048.dto.RankItemVO;
import com.game2048.entity.Score;
import com.game2048.entity.User;
import com.game2048.mapper.ScoreMapper;
import com.game2048.mapper.UserMapper;
import com.game2048.service.RankService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class RankServiceImpl implements RankService {

    @Value("${rank.global-key}")
    private String globalRankKey;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private ScoreMapper scoreMapper;

    @Override
    public Map<String, Object> globalRank(Long userId, int page, int size) {
        int start = (page - 1) * size;
        int end = start + size - 1;

        // 从 ZSet 倒序取（分数高的在前）
        Set<ZSetOperations.TypedTuple<Object>> tuples =
                redisTemplate.opsForZSet().reverseRangeWithScores(globalRankKey, start, end);

        List<RankItemVO> list = new ArrayList<>();
        if (!CollectionUtils.isEmpty(tuples)) {
            int rank = start + 1;
            for (ZSetOperations.TypedTuple<Object> tuple : tuples) {
                Long uid = Long.parseLong(String.valueOf(tuple.getValue()));
                User user = userMapper.findById(uid);
                if (user == null) continue;

                RankItemVO vo = RankItemVO.builder()
                        .userId(uid)
                        .nickname(user.getNickname())
                        .avatar(user.getAvatar())
                        .score(tuple.getScore() != null ? tuple.getScore().intValue() : 0)
                        .rank(rank++)
                        .scoreTime("")
                        .build();
                list.add(vo);
            }
        }

        // 查询当前用户排名
        Long myRank = null;
        Integer myScore = null;
        try {
            Long revRank = redisTemplate.opsForZSet().reverseRank(globalRankKey, String.valueOf(userId));
            if (revRank != null) {
                myRank = revRank + 1;
                Double score = redisTemplate.opsForZSet().score(globalRankKey, String.valueOf(userId));
                myScore = score != null ? score.intValue() : 0;
            }
        } catch (Exception e) {
            log.warn("查询用户排名失败: {}", e.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("myRank", myRank);
        result.put("myScore", myScore);
        return result;
    }

    @Override
    public List<RankItemVO> friendRank(Long userId, FriendRankRequest request) {
        if (CollectionUtils.isEmpty(request.getOpenIds())) {
            return Collections.emptyList();
        }

        // MySQL 查询好友最高分
        List<Score> scores = scoreMapper.findBestByOpenIds(request.getOpenIds());
        List<RankItemVO> list = new ArrayList<>();
        for (int i = 0; i < scores.size(); i++) {
            Score s = scores.get(i);
            User user = userMapper.findById(s.getUserId());
            if (user == null) continue;
            list.add(RankItemVO.builder()
                    .userId(s.getUserId())
                    .nickname(user.getNickname())
                    .avatar(user.getAvatar())
                    .score(s.getScore())
                    .maxTile(s.getMaxTile())
                    .rank(i + 1)
                    .scoreTime(s.getCreatedAt() != null ? s.getCreatedAt().toLocalDate().toString() : "")
                    .build());
        }
        return list;
    }
}
