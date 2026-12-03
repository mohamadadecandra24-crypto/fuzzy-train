CREATE DATABASE IF NOT EXISTS dolan_game
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'arsip'@'localhost' IDENTIFIED BY 'arsip123';

GRANT ALL PRIVILEGES ON dolan_game.* TO 'arsip'@'localhost';

FLUSH PRIVILEGES;
