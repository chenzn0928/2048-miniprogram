package com.game2048.mapper;

import com.game2048.entity.Score;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface ScoreMapper {

    @Insert("INSERT INTO score(user_id, score, max_tile) VALUES(#{userId}, #{score}, #{maxTile})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Score score);

    /** 查询某用户的最高分 */
    @Select("SELECT MAX(score) FROM score WHERE user_id = #{userId}")
    Integer findBestByUserId(Long userId);

    /** 查询指定 openId 列表的用户最高分（用于好友排行） */
    @Select({
        "<script>",
        "SELECT u.id AS userId, u.nickname, u.avatar, MAX(s.score) AS score, MAX(s.max_tile) AS maxTile,",
        "       DATE_FORMAT(MAX(s.created_at), '%Y-%m-%d') AS scoreTime",
        "FROM score s JOIN `user` u ON s.user_id = u.id",
        "WHERE u.openid IN",
        "<foreach collection='openIds' item='oid' open='(' separator=',' close=')'>",
        "  #{oid}",
        "</foreach>",
        "GROUP BY u.id ORDER BY score DESC",
        "</script>"
    })
    List<Score> findBestByOpenIds(@Param("openIds") List<String> openIds);
}
