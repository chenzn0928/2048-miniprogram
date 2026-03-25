package com.game2048.controller;

import com.game2048.common.Result;
import com.game2048.config.AuthInterceptor;
import com.game2048.dto.ScoreRequest;
import com.game2048.service.GameService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;

/**
 * POST /game/score —— 上传分数（需登录）
 */
@RestController
@RequestMapping("/game")
public class GameController {

    @Autowired
    private GameService gameService;

    @PostMapping("/score")
    public Result<?> uploadScore(@Validated @RequestBody ScoreRequest request,
                                 HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute(AuthInterceptor.USER_ID_ATTR);
        try {
            gameService.uploadScore(userId, request);
            return Result.success();
        } catch (Exception e) {
            return Result.fail(e.getMessage());
        }
    }
}
