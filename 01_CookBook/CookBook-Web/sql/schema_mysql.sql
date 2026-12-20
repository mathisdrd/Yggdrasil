-- Schéma MySQL optionnel pour CookBook Web
-- (À importer dans phpMyAdmin uniquement si vous passez DB_DRIVER à 'mysql' dans php/config.php)

CREATE DATABASE IF NOT EXISTS `cookbook`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cookbook`;

CREATE TABLE IF NOT EXISTS `app_meta` (
  `meta_key` VARCHAR(100) PRIMARY KEY,
  `meta_value` TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recipes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT NULL,
  `cover_image` VARCHAR(500) NULL,
  `images_json` LONGTEXT NOT NULL,
  `ingredients_json` LONGTEXT NOT NULL,
  `steps_json` LONGTEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tags` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL UNIQUE,
  `persistent` TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `appliances` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL UNIQUE,
  `thumbnail` VARCHAR(120) NULL DEFAULT 'xmark.app'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recipe_tags` (
  `recipe_id` INT NOT NULL,
  `tag_id` VARCHAR(36) NOT NULL,
  PRIMARY KEY (`recipe_id`, `tag_id`),
  CONSTRAINT `fk_rt_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rt_tag` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recipe_appliances` (
  `recipe_id` INT NOT NULL,
  `appliance_id` INT NOT NULL,
  PRIMARY KEY (`recipe_id`, `appliance_id`),
  CONSTRAINT `fk_ra_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ra_appliance` FOREIGN KEY (`appliance_id`) REFERENCES `appliances`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
