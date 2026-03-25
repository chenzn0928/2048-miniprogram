package com.game2048.dto;

import lombok.Data;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;

@Data
public class ScoreRequest {
    @NotNull(message = "分数不能为空")
    @Min(value = 0, message = "分数不能为负数")
    private Integer score;

    @NotNull(message = "最大方块值不能为空")
    private Integer maxTile;
}
