package com.game2048.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RankItemVO {
    private Long userId;
    private String nickname;
    private String avatar;
    private Integer score;
    private Integer maxTile;
    private String scoreTime;
    private Integer rank;
}
