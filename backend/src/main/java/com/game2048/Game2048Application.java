package com.game2048;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.game2048.mapper")
public class Game2048Application {
    public static void main(String[] args) {
        SpringApplication.run(Game2048Application.class, args);
    }
}
