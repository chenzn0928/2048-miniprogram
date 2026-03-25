package com.game2048.service;

import com.game2048.dto.FriendRankRequest;
import com.game2048.dto.RankItemVO;

import java.util.List;
import java.util.Map;

public interface RankService {
    /**
     * 全服排行榜（Redis ZSet，分页）
     * @return { list, myRank, myScore }
     */
    Map<String, Object> globalRank(Long userId, int page, int size);

    /**
     * 好友排行榜（MySQL 查询）
     */
    List<RankItemVO> friendRank(Long userId, FriendRankRequest request);
}
