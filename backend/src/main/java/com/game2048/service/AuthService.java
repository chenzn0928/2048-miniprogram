package com.game2048.service;

import com.game2048.dto.LoginRequest;
import java.util.Map;

public interface AuthService {
    /**
     * 微信登录：code 换取 openid，注册/更新用户，返回 token + userInfo
     */
    Map<String, Object> login(LoginRequest request);
}
