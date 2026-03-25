package com.game2048.controller;

import com.game2048.common.Result;
import com.game2048.config.AuthInterceptor;
import com.game2048.dto.FriendRankRequest;
import com.game2048.dto.RankItemVO;
import com.game2048.service.RankService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

/**
 * GET  /rank/global —— 全服排行榜（Redis ZSet，分页）
 * POST /rank/friend —— 好友排行榜（MySQL 查询）
 */
@RestController
@RequestMapping("/rank")
public class RankController {

    @Autowired
    private RankService rankService;

    @GetMapping("/global")
    public Result<Map<String, Object>> globalRank(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute(AuthInterceptor.USER_ID_ATTR);
        Map<String, Object> data = rankService.globalRank(userId, page, size);
        return Result.success(data);
    }

    @PostMapping("/friend")
    public Result<List<RankItemVO>> friendRank(@RequestBody FriendRankRequest request,
                                               HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute(AuthInterceptor.USER_ID_ATTR);
        List<RankItemVO> list = rankService.friendRank(userId, request);
        return Result.success(list);
    }
}
