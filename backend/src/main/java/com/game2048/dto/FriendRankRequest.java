package com.game2048.dto;

import lombok.Data;
import java.util.List;

@Data
public class FriendRankRequest {
    /** 好友的 openId 列表（由前端通过微信开放数据域获取） */
    private List<String> openIds;
}
