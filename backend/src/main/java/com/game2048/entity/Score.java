package com.game2048.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Score {
    private Long id;
    private Long userId;
    private Integer score;
    private Integer maxTile;
    private LocalDateTime createdAt;
}
