package com.game2048.dto;

import lombok.Data;
import javax.validation.constraints.NotBlank;

@Data
public class LoginRequest {
    @NotBlank(message = "code 不能为空")
    private String code;

    /** 可选：前端传入用户昵称和头像（需用户授权） */
    private String nickname;
    private String avatar;
}
