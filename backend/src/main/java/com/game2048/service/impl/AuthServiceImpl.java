package com.game2048.service.impl;

import cn.hutool.http.HttpUtil;
import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.game2048.dto.LoginRequest;
import com.game2048.entity.User;
import com.game2048.mapper.UserMapper;
import com.game2048.service.AuthService;
import com.game2048.util.JwtUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class AuthServiceImpl implements AuthService {

    @Value("${wx.miniapp.appid}")
    private String appid;

    @Value("${wx.miniapp.secret}")
    private String secret;

    @Value("${wx.miniapp.code2session-url}")
    private String code2sessionUrl;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public Map<String, Object> login(LoginRequest request) {
        // 1. 用 code 换取 openid
        String url = String.format("%s?appid=%s&secret=%s&js_code=%s&grant_type=authorization_code",
                code2sessionUrl, appid, secret, request.getCode());
        String wxResponse = HttpUtil.get(url);
        JSONObject wxJson = JSON.parseObject(wxResponse);

        if (wxJson.containsKey("errcode") && wxJson.getIntValue("errcode") != 0) {
            log.error("微信 code2session 失败: {}", wxResponse);
            throw new RuntimeException("微信登录失败：" + wxJson.getString("errmsg"));
        }

        String openid = wxJson.getString("openid");
        if (!StringUtils.hasText(openid)) {
            throw new RuntimeException("获取 openid 失败");
        }

        // 2. 查询或创建用户
        User user = userMapper.findByOpenid(openid);
        if (user == null) {
            user = new User();
            user.setOpenid(openid);
            user.setNickname(StringUtils.hasText(request.getNickname()) ? request.getNickname() : "微信用户");
            user.setAvatar(StringUtils.hasText(request.getAvatar()) ? request.getAvatar() : "");
            userMapper.insert(user);
        } else if (StringUtils.hasText(request.getNickname())) {
            // 更新昵称和头像
            user.setNickname(request.getNickname());
            user.setAvatar(request.getAvatar());
            userMapper.update(user);
        }

        // 3. 生成 token
        String token = jwtUtil.generate(user.getId());

        // 4. 组装返回
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("userId", user.getId());
        userInfo.put("nickname", user.getNickname());
        userInfo.put("avatar", user.getAvatar());

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userInfo", userInfo);
        return result;
    }
}
