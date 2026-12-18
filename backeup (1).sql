-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: mady_basket
-- ------------------------------------------------------
-- Server version	8.4.10

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `addresses`
--

DROP TABLE IF EXISTS `addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addresses` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address_line` varchar(255) NOT NULL,
  `address_type` varchar(20) NOT NULL,
  `city` varchar(100) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `is_default` bit(1) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `pincode` varchar(6) NOT NULL,
  `state` varchar(100) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK1fa36y2oqhao3wgg2rw1pi459` (`user_id`),
  CONSTRAINT `FK1fa36y2oqhao3wgg2rw1pi459` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addresses`
--

LOCK TABLES `addresses` WRITE;
/*!40000 ALTER TABLE `addresses` DISABLE KEYS */;
INSERT INTO `addresses` VALUES (2,'3c-1-27 beside kammul a appana bangla ','Home','Eluru','2026-11-30 06:59:42.907251','Madhan',_binary '','8688211066','534001','Andhra Pradesh','2026-11-30 06:59:42.907251',3),(3,'western street','Home','Eluru','2026-12-03 06:22:00.863819','Madhu',_binary '','7896543210','534001','Andhra Pradesh','2026-12-03 06:22:00.863819',4);
/*!40000 ALTER TABLE `addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `quantity` int NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `cart_id` bigint NOT NULL,
  `product_id` bigint NOT NULL,
  `product_variant_id` bigint DEFAULT NULL,
  `variant_key` bigint GENERATED ALWAYS AS (coalesce(`product_variant_id`,0)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cart_item_product_variant` (`cart_id`,`product_id`,`variant_key`),
  KEY `fk_cart_item_product_variant` (`product_variant_id`),
  KEY `idx_cart_items_cart_id` (`cart_id`),
  KEY `idx_cart_items_product_id` (`product_id`),
  CONSTRAINT `FK1re40cjegsfvw58xrkdp6bac6` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `fk_cart_item_product_variant` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`),
  CONSTRAINT `FKpcttvuq4mxppo8sxggjtn5i2c` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` (`id`, `created_at`, `quantity`, `updated_at`, `cart_id`, `product_id`, `product_variant_id`) VALUES (15,'2026-12-08 10:10:45.078617',1,'2026-12-08 10:10:45.078617',3,6,NULL),(34,'2026-12-16 07:30:50.844886',1,'2026-12-16 07:30:50.844886',1,4,NULL),(35,'2026-12-17 04:29:36.732340',1,'2026-12-17 04:29:36.732340',4,10,20),(37,'2026-12-17 04:29:54.149186',1,'2026-12-17 04:30:35.168345',4,9,15);
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cart_user` (`user_id`),
  CONSTRAINT `FKb5o626f86h46m4s7ms6ginnop` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (1,'2026-11-30 11:36:33.991458','2026-11-30 11:36:33.991458',3),(2,'2026-12-03 06:21:09.976012','2026-12-03 06:21:09.976012',4),(3,'2026-12-08 10:10:45.068578','2026-12-08 10:10:45.068578',5),(4,'2026-12-17 04:29:36.670737','2026-12-17 04:29:36.670737',6);
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `image_url` varchar(1000) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `department` varchar(30) DEFAULT NULL,
  `menu_group` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_category_department_name` (`department`,`name`),
  UNIQUE KEY `uq_category_department_slug` (`department`,`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=198 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,_binary '\0','2026-11-14 07:43:41.356621','Electronic gadgets and accessories','https://example.com/electronics.jpg','Electronics','electronics','2026-12-03 13:11:26.000000',NULL,NULL),(2,_binary '','2026-12-03 13:09:32.000000','Casual and stylish T-Shirts',NULL,'T-Shirts','men-t-shirts','2026-12-03 13:50:22.000000','Men','Topwear'),(3,_binary '','2026-12-03 13:09:32.000000','Formal and casual shirts',NULL,'Shirts','shirts','2026-12-03 13:10:27.000000','Men','Topwear'),(4,_binary '','2026-12-03 13:09:32.000000','Jeans, trousers and pants',NULL,'Pants & Jeans','pants-jeans','2026-12-03 13:10:27.000000','Men','Bottomwear'),(5,_binary '','2026-12-03 13:09:32.000000','Fashion dresses for every occasion',NULL,'Dresses','women-dresses','2026-12-03 13:50:22.000000','Women','Western Wear'),(6,_binary '','2026-12-03 13:09:32.000000','Traditional and casual kurtis',NULL,'Kurtis','kurtis','2026-12-03 13:10:27.000000','Women','Indian & Fusion Wear'),(7,_binary '','2026-12-03 13:09:32.000000','Jackets and hoodies',NULL,'Jackets & Hoodies','jackets-hoodies','2026-12-03 13:10:27.000000','Men','Winterwear'),(8,_binary '','2026-12-03 13:09:32.000000','Casual and stylish shorts',NULL,'Shorts','men-shorts','2026-12-03 13:50:22.000000','Men','Bottomwear'),(9,_binary '','2026-12-03 13:09:32.000000','Shoes and sandals',NULL,'Footwear','footwear','2026-12-03 13:10:27.000000','Men','Footwear'),(26,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Casual Shirts','men-casual-shirts','2026-12-03 13:50:22.000000','Men','Topwear'),(27,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Formal Shirts','men-formal-shirts','2026-12-03 13:50:22.000000','Men','Topwear'),(28,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sweatshirts','men-sweatshirts','2026-12-03 13:50:22.000000','Men','Topwear'),(29,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sweaters','men-sweaters','2026-12-03 13:50:22.000000','Men','Topwear'),(30,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jackets','men-jackets','2026-12-03 13:50:22.000000','Men','Topwear'),(31,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Blazers & Coats','men-blazers-coats','2026-12-03 13:50:22.000000','Men','Topwear'),(32,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Suits','men-suits','2026-12-03 13:50:22.000000','Men','Topwear'),(33,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Rain Jackets','men-rain-jackets','2026-12-03 13:50:22.000000','Men','Topwear'),(34,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jeans','men-jeans','2026-12-03 13:50:22.000000','Men','Bottomwear'),(35,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Casual Trousers','men-casual-trousers','2026-12-03 13:50:22.000000','Men','Bottomwear'),(36,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Formal Trousers','men-formal-trousers','2026-12-03 13:50:22.000000','Men','Bottomwear'),(37,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Track Pants & Joggers','men-track-pants-joggers','2026-12-03 13:50:22.000000','Men','Bottomwear'),(38,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kurtas & Kurta Sets','men-kurtas-kurta-sets','2026-12-03 13:50:22.000000','Men','Indian & Festive Wear'),(39,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sherwanis','men-sherwanis','2026-12-03 13:50:22.000000','Men','Indian & Festive Wear'),(40,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Nehru Jackets','men-nehru-jackets','2026-12-03 13:50:22.000000','Men','Indian & Festive Wear'),(41,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Dhotis','men-dhotis','2026-12-03 13:50:22.000000','Men','Indian & Festive Wear'),(42,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Briefs & Trunks','men-briefs-trunks','2026-12-03 13:50:22.000000','Men','Innerwear & Sleepwear'),(43,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Boxers','men-boxers','2026-12-03 13:50:22.000000','Men','Innerwear & Sleepwear'),(44,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Vests','men-vests','2026-12-03 13:50:22.000000','Men','Innerwear & Sleepwear'),(45,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sleepwear & Loungewear','men-sleepwear-loungewear','2026-12-03 13:50:22.000000','Men','Innerwear & Sleepwear'),(46,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Thermals','men-thermals','2026-12-03 13:50:22.000000','Men','Innerwear & Sleepwear'),(47,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Casual Shoes','men-casual-shoes','2026-12-03 13:50:22.000000','Men','Footwear'),(48,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Shoes','men-sports-shoes','2026-12-03 13:50:22.000000','Men','Footwear'),(49,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Formal Shoes','men-formal-shoes','2026-12-03 13:50:22.000000','Men','Footwear'),(50,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sneakers','men-sneakers','2026-12-03 13:50:22.000000','Men','Footwear'),(51,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sandals & Floaters','men-sandals-floaters','2026-12-03 13:50:22.000000','Men','Footwear'),(52,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Flip Flops','men-flip-flops','2026-12-03 13:50:22.000000','Men','Footwear'),(53,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Socks','men-socks','2026-12-03 13:50:22.000000','Men','Footwear'),(54,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Wallets','men-wallets','2026-12-03 13:50:22.000000','Men','Fashion Accessories'),(55,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Belts','men-belts','2026-12-03 13:50:22.000000','Men','Fashion Accessories'),(56,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Caps & Hats','men-caps-hats','2026-12-03 13:50:22.000000','Men','Fashion Accessories'),(57,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sunglasses','men-sunglasses','2026-12-03 13:50:22.000000','Men','Fashion Accessories'),(58,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Watches','men-watches','2026-12-03 13:50:22.000000','Men','Fashion Accessories'),(59,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kurtas & Suits','women-kurtas-suits','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(60,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kurtis, Tunics & Tops','women-kurtis-tunics-tops','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(61,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sarees','women-sarees','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(62,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Ethnic Wear','women-ethnic-wear','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(63,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Leggings, Salwars & Churidars','women-leggings-salwars-churidars','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(64,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Skirts & Palazzos','women-skirts-palazzos','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(65,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Dress Materials','women-dress-materials','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(66,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Lehenga Cholis','women-lehenga-cholis','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(67,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Dupattas & Shawls','women-dupattas-shawls','2026-12-03 13:50:22.000000','Women','Indian & Fusion Wear'),(68,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Tops','women-tops','2026-12-03 13:50:22.000000','Women','Western Wear'),(69,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'T-Shirts','women-t-shirts','2026-12-03 13:50:22.000000','Women','Western Wear'),(70,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shirts','women-shirts','2026-12-03 13:50:22.000000','Women','Western Wear'),(71,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jeans','women-jeans','2026-12-03 13:50:22.000000','Women','Western Wear'),(72,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Trousers & Capris','women-trousers-capris','2026-12-03 13:50:22.000000','Women','Western Wear'),(73,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shorts & Skirts','women-shorts-skirts','2026-12-03 13:50:22.000000','Women','Western Wear'),(74,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Co-ords','women-co-ords','2026-12-03 13:50:22.000000','Women','Western Wear'),(75,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Playsuits','women-playsuits','2026-12-03 13:50:22.000000','Women','Western Wear'),(76,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jumpsuits','women-jumpsuits','2026-12-03 13:50:22.000000','Women','Western Wear'),(77,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shrugs','women-shrugs','2026-12-03 13:50:22.000000','Women','Western Wear'),(78,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sweaters & Sweatshirts','women-sweaters-sweatshirts','2026-12-03 13:50:22.000000','Women','Western Wear'),(79,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jackets & Coats','women-jackets-coats','2026-12-03 13:50:22.000000','Women','Western Wear'),(80,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Blazers & Waistcoats','women-blazers-waistcoats','2026-12-03 13:50:22.000000','Women','Western Wear'),(81,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bras','women-bras','2026-12-03 13:50:22.000000','Women','Lingerie & Sleepwear'),(82,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Briefs','women-briefs','2026-12-03 13:50:22.000000','Women','Lingerie & Sleepwear'),(83,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shapewear','women-shapewear','2026-12-03 13:50:22.000000','Women','Lingerie & Sleepwear'),(84,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sleepwear & Loungewear','women-sleepwear-loungewear','2026-12-03 13:50:22.000000','Women','Lingerie & Sleepwear'),(85,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Camisoles & Thermals','women-camisoles-thermals','2026-12-03 13:50:22.000000','Women','Lingerie & Sleepwear'),(86,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Maternity Wear','women-maternity-wear','2026-12-03 13:50:22.000000','Women','Maternity'),(87,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Flats','women-flats','2026-12-03 13:50:22.000000','Women','Footwear'),(88,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Casual Shoes','women-casual-shoes','2026-12-03 13:50:22.000000','Women','Footwear'),(89,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Heels','women-heels','2026-12-03 13:50:22.000000','Women','Footwear'),(90,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Boots','women-boots','2026-12-03 13:50:22.000000','Women','Footwear'),(91,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Shoes & Floaters','women-sports-shoes-floaters','2026-12-03 13:50:22.000000','Women','Footwear'),(92,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Clothing','women-sports-clothing','2026-12-03 13:50:22.000000','Women','Sports & Active Wear'),(93,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Footwear','women-sports-footwear','2026-12-03 13:50:22.000000','Women','Sports & Active Wear'),(94,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Accessories','women-sports-accessories','2026-12-03 13:50:22.000000','Women','Sports & Active Wear'),(95,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Equipment','women-sports-equipment','2026-12-03 13:50:22.000000','Women','Sports & Active Wear'),(96,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sunglasses & Frames','women-sunglasses-frames','2026-12-03 13:50:22.000000','Women','Accessories'),(97,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Fashion Jewellery','women-fashion-jewellery','2026-12-03 13:50:22.000000','Women','Jewellery'),(98,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Fine Jewellery','women-fine-jewellery','2026-12-03 13:50:22.000000','Women','Jewellery'),(99,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Handbags','women-handbags','2026-12-03 13:50:22.000000','Women','Bags & Accessories'),(100,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Belts, Scarves & More','women-belts-scarves','2026-12-03 13:50:22.000000','Women','Bags & Accessories'),(101,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Watches & Wearables','women-watches-wearables','2026-12-03 13:50:22.000000','Women','Accessories'),(102,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'T-Shirts','kids-t-shirts','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(103,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shirts','kids-shirts','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(104,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shorts','kids-shorts','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(105,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jeans','kids-jeans','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(106,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Trousers','kids-trousers','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(107,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Clothing Sets','kids-clothing-sets','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(108,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Ethnic Wear','kids-ethnic-wear','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(109,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Track Pants & Pyjamas','kids-track-pants-pyjamas','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(110,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jackets, Sweaters & Sweatshirts','kids-boys-jackets-sweaters','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(111,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Party Wear','kids-boys-party-wear','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(112,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Innerwear & Thermals','kids-girls-innerwear-thermals','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(113,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Nightwear & Loungewear','kids-girls-nightwear','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(114,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Value Packs','kids-boys-value-packs','2026-12-03 13:50:22.000000','Kids','Boys Clothing'),(115,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Dresses','kids-girls-dresses','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(116,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Tops','kids-girls-tops','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(117,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Tshirts','kids-girls-tshirts','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(118,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Lehenga Choli','kids-girls-lehenga-choli','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(119,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kurta Sets','kids-girls-kurta-sets','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(120,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Dungarees & Jumpsuits','kids-girls-dungarees-jumpsuits','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(121,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Skirts & Shorts','kids-girls-skirts-shorts','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(122,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Tights & Leggings','kids-girls-tights-leggings','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(123,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jeans, Trousers & Capris','kids-girls-jeans-trousers-capris','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(124,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Jacket, Sweater & Sweatshirts','kids-girls-jackets-sweaters','2026-12-03 13:50:22.000000','Kids','Girls Clothing'),(125,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Casual Shoes','kids-casual-shoes','2026-12-03 13:50:22.000000','Kids','Footwear'),(126,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Flipflops','kids-flipflops','2026-12-03 13:50:22.000000','Kids','Footwear'),(127,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sports Shoes','kids-sports-shoes','2026-12-03 13:50:22.000000','Kids','Footwear'),(128,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Flats','kids-flats','2026-12-03 13:50:22.000000','Kids','Footwear'),(129,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sandals','kids-sandals','2026-12-03 13:50:22.000000','Kids','Footwear'),(130,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Heels','kids-heels','2026-12-03 13:50:22.000000','Kids','Footwear'),(131,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'School Shoes','kids-school-shoes','2026-12-03 13:50:22.000000','Kids','Footwear'),(132,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Socks','kids-socks','2026-12-03 13:50:22.000000','Kids','Footwear'),(133,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Learning & Development','kids-learning-development','2026-12-03 13:50:22.000000','Kids','Toys & Games'),(134,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Activity Toys','kids-activity-toys','2026-12-03 13:50:22.000000','Kids','Toys & Games'),(135,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Soft Toys','kids-soft-toys','2026-12-03 13:50:22.000000','Kids','Toys & Games'),(136,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Action Figure / Play Set','kids-action-figure-play-set','2026-12-03 13:50:22.000000','Kids','Toys & Games'),(137,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bodysuits','kids-bodysuits','2026-12-03 13:50:22.000000','Kids','Infants'),(138,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Rompers & Sleepsuits','kids-rompers-sleepsuits','2026-12-03 13:50:22.000000','Kids','Infants'),(139,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Infant Clothing Sets','kids-infant-clothing-sets','2026-12-03 13:50:22.000000','Kids','Infants'),(140,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Infant Care','kids-infant-care','2026-12-03 13:50:22.000000','Kids','Infants'),(141,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bags & Backpacks','kids-bags-backpacks','2026-12-03 13:50:22.000000','Kids','Kids Accessories'),(142,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kids Watches','kids-watches','2026-12-03 13:50:22.000000','Kids','Kids Accessories'),(143,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kids Jewellery & Hair Accessories','kids-jewellery-hair-accessories','2026-12-03 13:50:22.000000','Kids','Kids Accessories'),(144,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kids Sunglasses','kids-sunglasses','2026-12-03 13:50:22.000000','Kids','Kids Accessories'),(145,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bed Runners','home-bed-runners','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(146,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Mattress Protectors','home-mattress-protectors','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(147,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bedsheets','home-bedsheets','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(148,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bedding Sets','home-bedding-sets','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(149,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Blankets, Quilts & Dohars','home-blankets-quilts-dohars','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(150,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Pillows & Pillow Covers','home-pillows-pillow-covers','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(151,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bed Covers','home-bed-covers','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(152,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Diwan Sets','home-diwan-sets','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(153,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Chair Pads & Covers','home-chair-pads-covers','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(154,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Sofa Covers','home-sofa-covers','2026-12-03 13:50:22.000000','Home','Bed Linen & Furnishing'),(155,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Floor Runners','home-floor-runners','2026-12-03 13:50:22.000000','Home','Flooring'),(156,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Carpets','home-carpets','2026-12-03 13:50:22.000000','Home','Flooring'),(157,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Floor Mats & Dhurries','home-floor-mats-dhurries','2026-12-03 13:50:22.000000','Home','Flooring'),(158,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Door Mats','home-door-mats','2026-12-03 13:50:22.000000','Home','Flooring'),(159,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bath Towels','home-bath-towels','2026-12-03 13:50:22.000000','Home','Bath'),(160,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Hand & Face Towels','home-hand-face-towels','2026-12-03 13:50:22.000000','Home','Bath'),(161,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Beach Towels','home-beach-towels','2026-12-03 13:50:22.000000','Home','Bath'),(162,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Towels Set','home-towels-set','2026-12-03 13:50:22.000000','Home','Bath'),(163,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bath Rugs','home-bath-rugs','2026-12-03 13:50:22.000000','Home','Bath'),(164,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bath Robes','home-bath-robes','2026-12-03 13:50:22.000000','Home','Bath'),(165,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bathroom Accessories','home-bathroom-accessories','2026-12-03 13:50:22.000000','Home','Bath'),(166,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Shower Curtains','home-shower-curtains','2026-12-03 13:50:22.000000','Home','Bath'),(167,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Floor Lamps','home-floor-lamps','2026-12-03 13:50:22.000000','Home','Lamps & Lighting'),(168,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Ceiling Lamps','home-ceiling-lamps','2026-12-03 13:50:22.000000','Home','Lamps & Lighting'),(169,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Table Lamps','home-table-lamps','2026-12-03 13:50:22.000000','Home','Lamps & Lighting'),(170,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Wall Lamps','home-wall-lamps','2026-12-03 13:50:22.000000','Home','Lamps & Lighting'),(171,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Outdoor Lamps','home-outdoor-lamps','2026-12-03 13:50:22.000000','Home','Lamps & Lighting'),(172,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'String Lights','home-string-lights','2026-12-03 13:50:22.000000','Home','Lamps & Lighting'),(173,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Plants & Planters','home-plants-planters','2026-12-03 13:50:22.000000','Home','Home Décor'),(174,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Aromas & Candles','home-aromas-candles','2026-12-03 13:50:22.000000','Home','Home Décor'),(175,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Clocks','home-clocks','2026-12-03 13:50:22.000000','Home','Home Décor'),(176,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Mirrors','home-mirrors','2026-12-03 13:50:22.000000','Home','Home Décor'),(177,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Wall Décor','home-wall-decor','2026-12-03 13:50:22.000000','Home','Home Décor'),(178,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Festive Décor','home-festive-decor','2026-12-03 13:50:22.000000','Home','Home Décor'),(179,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Pooja Essentials','home-pooja-essentials','2026-12-03 13:50:22.000000','Home','Home Décor'),(180,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Wall Shelves','home-wall-shelves','2026-12-03 13:50:22.000000','Home','Home Décor'),(181,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Fountains','home-fountains','2026-12-03 13:50:22.000000','Home','Home Décor'),(182,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Showpieces & Vases','home-showpieces-vases','2026-12-03 13:50:22.000000','Home','Home Décor'),(183,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Ottoman','home-ottoman','2026-12-03 13:50:22.000000','Home','Home Décor'),(184,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Cushions & Cushion Covers','home-cushions-covers','2026-12-03 13:50:22.000000','Home','Cushions & Cushion Covers'),(185,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Curtains','home-curtains','2026-12-03 13:50:22.000000','Home','Curtains'),(186,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Table Runners','home-table-runners','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(187,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Dinnerware & Serveware','home-dinnerware-serveware','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(188,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Cups and Mugs','home-cups-mugs','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(189,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bakeware & Cookware','home-bakeware-cookware','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(190,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Kitchen Storage & Tools','home-kitchen-storage-tools','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(191,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bar & Drinkware','home-bar-drinkware','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(192,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Table Covers & Furnishings','home-table-covers-furnishings','2026-12-03 13:50:22.000000','Home','Kitchen & Table'),(193,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Bins','home-bins','2026-12-03 13:50:22.000000','Home','Storage'),(194,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Hangers','home-hangers','2026-12-03 13:50:22.000000','Home','Storage'),(195,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Organisers','home-organisers','2026-12-03 13:50:22.000000','Home','Storage'),(196,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Hooks & Holders','home-hooks-holders','2026-12-03 13:50:22.000000','Home','Storage'),(197,_binary '','2026-12-03 13:50:22.000000',NULL,NULL,'Laundry Bags','home-laundry-bags','2026-12-03 13:50:22.000000','Home','Storage');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupon_products`
--

DROP TABLE IF EXISTS `coupon_products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupon_products` (
  `coupon_id` bigint NOT NULL,
  `product_id` bigint DEFAULT NULL,
  UNIQUE KEY `UKft5jlqmhhwmt425p9bhs6ta90` (`coupon_id`,`product_id`),
  CONSTRAINT `FK5u4bnfyj82tk2jheljyoty9lf` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupon_products`
--

LOCK TABLES `coupon_products` WRITE;
/*!40000 ALTER TABLE `coupon_products` DISABLE KEYS */;
INSERT INTO `coupon_products` VALUES (2,1),(2,2),(2,3),(2,4);
/*!40000 ALTER TABLE `coupon_products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `code` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `discount_type` varchar(20) NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `expiry_date` datetime(6) DEFAULT NULL,
  `first_order_only` bit(1) NOT NULL,
  `maximum_discount_amount` decimal(38,2) DEFAULT NULL,
  `minimum_order_amount` decimal(38,2) DEFAULT NULL,
  `per_user_usage_limit` int DEFAULT NULL,
  `start_date` datetime(6) DEFAULT NULL,
  `usage_count` int DEFAULT NULL,
  `usage_limit` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKeplt0kkm9yf2of2lnx6c1oy9b` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupons`
--

LOCK TABLES `coupons` WRITE;
/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
INSERT INTO `coupons` VALUES (1,_binary '','WELCOME15','','PERCENTAGE',10.00,NULL,_binary '',NULL,NULL,1,NULL,1,NULL),(2,_binary '','TEST10','','PERCENTAGE',10.00,NULL,_binary '\0',NULL,100.00,2,NULL,1,NULL);
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `line_total` decimal(12,2) NOT NULL,
  `product_id` bigint DEFAULT NULL,
  `product_image_url` varchar(1000) DEFAULT NULL,
  `product_name` varchar(200) NOT NULL,
  `product_sku` varchar(100) DEFAULT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `order_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKbioxgbv59vetrxe0ejfubep1w` (`order_id`),
  CONSTRAINT `FKbioxgbv59vetrxe0ejfubep1w` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1499.00,2,'https://example.com/headphones.jpg','Wireless Bluetooth Headphones','MADY-HEAD-003',1,1499.00,1),(2,1499.00,1,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85','Wireless Bluetooth Headphones','MADY-ELEC-001',1,1499.00,2),(3,1499.00,2,'https://example.com/headphones.jpg','Wireless Bluetooth Headphones','MADY-HEAD-003',1,1499.00,3),(4,159.00,3,'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGnDEm7WKXw9Aijd0U2uwvJwEUNgzC7Qqpsgkz-7J-Uw&s=10','Bluetooth','MADY',1,159.00,4),(5,159.00,3,'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGnDEm7WKXw9Aijd0U2uwvJwEUNgzC7Qqpsgkz-7J-Uw&s=10','Bluetooth','MADY',1,159.00,5),(6,1499.00,2,'https://example.com/headphones.jpg','Wireless Bluetooth Headphones','MADY-HEAD-003',1,1499.00,6),(7,1499.00,1,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85','Wireless Bluetooth Headphones','MADY-ELEC-001',1,1499.00,7),(8,1499.00,2,'https://example.com/headphones.jpg','Wireless Bluetooth Headphones','MADY-HEAD-003',1,1499.00,7),(9,899.00,6,'/uploads/products/2176ad58-9892-42f6-bde2-f01c5218de9d.png','Mens causal shirt','MADY-123',1,899.00,8),(10,399.00,11,'/uploads/products/eb21c4d6-3bdf-47c7-a109-402d291751df.png','MENS TOPWEAR','MADU123',1,399.00,9),(11,399.00,10,'/uploads/products/06a026c1-7729-409a-8f7d-cf276de677a4.png','mens sirt','madhan456',1,399.00,9),(12,399.00,9,'/uploads/products/5f8b3816-33b1-4a18-ba9c-423826f7fc62.png','Mens shirt','Madhan 123',1,399.00,9),(13,399.00,11,'/uploads/products/eb21c4d6-3bdf-47c7-a109-402d291751df.png','MENS TOPWEAR','MADU123',1,399.00,10),(14,399.00,10,'/uploads/products/06a026c1-7729-409a-8f7d-cf276de677a4.png','mens sirt','madhan456',1,399.00,10);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `delivery_address` varchar(255) NOT NULL,
  `delivery_address_type` varchar(20) DEFAULT NULL,
  `delivery_charge` decimal(12,2) NOT NULL,
  `delivery_city` varchar(100) NOT NULL,
  `delivery_name` varchar(100) NOT NULL,
  `delivery_phone` varchar(20) NOT NULL,
  `delivery_pincode` varchar(6) NOT NULL,
  `delivery_state` varchar(100) NOT NULL,
  `order_number` varchar(50) NOT NULL,
  `payment_method` varchar(30) NOT NULL,
  `payment_status` varchar(30) NOT NULL,
  `status` varchar(30) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint NOT NULL,
  `coupon_code` varchar(50) DEFAULT NULL,
  `discount_amount` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKnthkiu7pgmnqnu86i2jyoe2v7` (`order_number`),
  KEY `FK32ql8ubntj5uh44ph9659tiih` (`user_id`),
  CONSTRAINT `FK32ql8ubntj5uh44ph9659tiih` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'2026-12-01 04:45:47.732648','3c-1-27 beside kammul a appana bangla ','Home',0.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-F8686AFEF346','COD','PENDING','CANCELLED',1499.00,1499.00,'2026-12-01 05:47:01.327899',3,NULL,0.00),(2,'2026-12-01 05:12:10.573369','3c-1-27 beside kammul a appana bangla ','Home',0.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-5BDF5AA2E9FD','COD','PAID','DELIVERED',1499.00,1499.00,'2026-12-02 07:09:59.997058',3,NULL,0.00),(3,'2026-12-01 05:14:27.594566','3c-1-27 beside kammul a appana bangla ','Home',0.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-344839552341','COD','PENDING','CANCELLED',1499.00,1499.00,'2026-12-01 06:11:45.207615',3,NULL,0.00),(4,'2026-12-02 07:15:56.395378','3c-1-27 beside kammul a appana bangla ','Home',15.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-705FE475283A','COD','PAID','DELIVERED',159.00,174.00,'2026-12-02 07:17:29.033604',3,NULL,0.00),(5,'2026-12-03 06:22:17.934482','western street','Home',10.00,'Eluru','Madhu','7896543210','534001','Andhra Pradesh','MADY-E7419BE8B326','COD','PENDING','CANCELLED',159.00,153.10,'2026-12-03 06:25:37.134812',4,'WELCOME15',15.90),(6,'2026-12-03 06:26:02.661296','western street','Home',10.00,'Eluru','Madhu','7896543210','534001','Andhra Pradesh','MADY-A9B90BD1A4E3','COD','PENDING','PLACED',1499.00,1359.10,'2026-12-03 06:26:02.661296',4,'WELCOME15',149.90),(7,'2026-12-03 06:37:51.526002','3c-1-27 beside kammul a appana bangla ','Home',10.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-EDA4D29B40F7','COD','PENDING','PACKED',2998.00,2708.20,'2026-12-07 05:32:55.527242',3,'TEST10',299.80),(8,'2026-12-07 05:12:31.927538','3c-1-27 beside kammul a appana bangla ','Home',10.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-6574FAF6DDFF','COD','PAID','DELIVERED',899.00,909.00,'2026-12-07 05:18:34.260164',3,NULL,0.00),(9,'2026-12-16 07:22:09.790298','3c-1-27 beside kammul a appana bangla ','Home',10.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-7579B3794A2D','COD','PENDING','PLACED',1197.00,1009.00,'2026-12-16 07:22:09.790298',3,NULL,198.00),(10,'2026-12-16 07:25:46.331017','3c-1-27 beside kammul a appana bangla ','Home',10.00,'Eluru','Madhan','8688211066','534001','Andhra Pradesh','MADY-14B702086403','COD','PENDING','PLACED',798.00,808.00,'2026-12-16 07:25:46.331017',3,NULL,0.00);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_id` bigint NOT NULL,
  `image_url` varchar(1000) NOT NULL,
  `display_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_product_images_product` (`product_id`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (1,7,'/uploads/products/e1fb671d-ef56-4a94-8911-9b9eb64c8138.jpg',0),(2,7,'/uploads/products/ca3d21db-25b2-484e-9379-fa8ebd35b7e2.png',1),(8,8,'/uploads/products/2179883c-1b1e-44fe-a73a-b84653241e4c.jpg',0),(9,8,'/uploads/products/b0cfe6f2-f578-4b9d-86c8-0a6b1e0fadd7.jpg',1),(14,9,'/uploads/products/5f8b3816-33b1-4a18-ba9c-423826f7fc62.png',0),(15,9,'/uploads/products/498702e9-26d4-4d47-bb20-1680f77aaa7b.png',1),(16,10,'/uploads/products/06a026c1-7729-409a-8f7d-cf276de677a4.png',0),(17,11,'/uploads/products/eb21c4d6-3bdf-47c7-a109-402d291751df.png',0);
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_variants` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `size` varchar(30) NOT NULL,
  `stock_quantity` int NOT NULL,
  `product_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_variant_size` (`product_id`,`size`),
  CONSTRAINT `FKosqitn4s405cynmhb87lkvuau` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES (1,'S',1,5),(2,'M',2,5),(3,'L',2,5),(4,'XL',0,5),(5,'28',1,7),(6,'30',1,7),(7,'32',1,7),(8,'34',1,7),(9,'36',1,7),(10,'28',5,8),(11,'30',1,8),(12,'32',1,8),(13,'34',1,8),(14,'36',1,8),(15,'28',5,9),(16,'30',5,9),(17,'32',5,9),(18,'34',5,9),(19,'36',30,9),(20,'28',5,10),(21,'30',5,10),(22,'32',5,10),(23,'34',5,10),(24,'36',5,10),(25,'28',5,11),(26,'30',5,11),(27,'32',5,11),(28,'34',5,11);
/*!40000 ALTER TABLE `product_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `compare_at_price` decimal(12,2) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `description` text,
  `featured` bit(1) NOT NULL,
  `image_url` varchar(1000) DEFAULT NULL,
  `name` varchar(200) NOT NULL,
  `price` decimal(12,2) NOT NULL,
  `short_description` varchar(500) DEFAULT NULL,
  `sku` varchar(100) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `stock_quantity` int NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `category_id` bigint NOT NULL,
  `deleted` tinyint(1) NOT NULL DEFAULT '0',
  `mix_match_eligible` tinyint(1) NOT NULL DEFAULT '0',
  `mix_match_group` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKfhmd06dsmj6k0n90swsh8ie9g` (`sku`),
  UNIQUE KEY `UKostq1ec3toafnjok09y9l7dox` (`slug`),
  KEY `FKog2rp4qthbtt2lfyhfo32lsw9` (`category_id`),
  CONSTRAINT `FKog2rp4qthbtt2lfyhfo32lsw9` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,_binary '',1999.00,'2026-11-14 07:44:33.412063','High-quality wireless headphones.',_binary '','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85','Wireless Bluetooth Headphones',1499.00,'Wireless Bluetooth headphones','MADY-ELEC-001','wireless-bluetooth-headphones',48,'2026-12-09 08:22:33.209752',1,1,0,NULL),(2,_binary '',1999.00,'2026-11-15 04:10:30.768721','Comfortable headphones with clear sound.',_binary '','https://example.com/headphones.jpg','Wireless Bluetooth Headphones',1499.00,'Premium wireless headphones','MADY-HEAD-003','wireless-bluetooth-headphones-03',48,'2026-12-09 08:22:31.176085',1,1,0,NULL),(3,_binary '',199.00,'2026-12-02 06:20:33.806457','',_binary '\0','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGnDEm7WKXw9Aijd0U2uwvJwEUNgzC7Qqpsgkz-7J-Uw&s=10','Bluetooth',159.00,'','MADY','bluetooth',1,'2026-12-09 08:22:29.360147',1,1,0,NULL),(4,_binary '',899.00,'2026-12-03 07:28:27.246241','A beautiful jeans for the unisex',_binary '','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSR-D9WxxKSz16Smm-BWvkZiIUTb4bSEAfB8NFW3LvyKg&s=10','Highlander Jeans',599.00,'A highlander jeans tapered fit','MADY-HIGHLANDER1','highlander-jeans',3,'2026-12-09 05:05:50.817543',4,0,0,NULL),(5,_binary '',999.00,'2026-12-03 09:06:15.179227','HIGH',_binary '','YOUR_EXISTING_IMAGE_URL','Mens casual shirt',859.00,'HIGH','MADY-1','mens-casual-shirt',5,'2026-12-09 08:22:21.736801',3,1,0,NULL),(6,_binary '',1598.98,'2026-12-04 05:27:50.659635','Highlander',_binary '','/uploads/products/2176ad58-9892-42f6-bde2-f01c5218de9d.png','Mens causal shirt',899.00,'Highlander','MADY-123','mens-causal-shirt',4,'2026-12-09 08:22:23.440259',26,1,0,NULL),(7,_binary '',2998.98,'2026-12-09 06:12:18.214300','MENS PANT',_binary '','/uploads/products/e1fb671d-ef56-4a94-8911-9b9eb64c8138.jpg','Mens pant',599.00,'MENS PANT','MADY-2','mens-pant',5,'2026-12-09 08:22:19.978552',4,1,0,NULL),(8,_binary '\0',9999.00,'2026-12-09 08:26:40.967655','madhu',_binary '','/uploads/products/2179883c-1b1e-44fe-a73a-b84653241e4c.jpg','madhu',999.00,'madhu','mahdu','madhu',9,'2026-12-11 06:01:01.463037',3,0,0,NULL),(9,_binary '',3999.00,'2026-12-16 05:37:13.446872','a shirt',_binary '\0','/uploads/products/5f8b3816-33b1-4a18-ba9c-423826f7fc62.png','Mens shirt',399.00,'Ashirt','Madhan 123','mens-shirt',49,'2026-12-16 07:22:09.843527',3,0,1,'SHIRT'),(10,_binary '',3999.00,'2026-12-16 06:08:04.634921','',_binary '','/uploads/products/06a026c1-7729-409a-8f7d-cf276de677a4.png','mens sirt',399.00,'','madhan456','mens-sirt',23,'2026-12-16 07:25:46.339297',3,0,1,'SHIRT'),(11,_binary '',3999.00,'2026-12-16 06:09:01.023047','EGER',_binary '\0','/uploads/products/eb21c4d6-3bdf-47c7-a109-402d291751df.png','MENS TOPWEAR',399.00,'GRFE','MADU123','mens-topwear',18,'2026-12-16 07:25:46.339297',3,0,1,'SHIRT');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `email` varchar(150) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('ADMIN','CUSTOMER') NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,_binary '','2026-11-26 12:44:11.360218','madhan@gmail.com','Madhan','Nagireddy','$2a$10$xqjwAUKz9v77Lv1Yocy7nOL3hTJLfahBenvKYmLqVS/LbR9g2Tol2','9876543210','ADMIN','2026-11-26 12:44:11.360218'),(2,_binary '','2026-11-27 06:00:48.410960','madhan.new@gmail.com','Madhan','Nagireddy','$2a$10$wQ6g901UCo1LpjxEW7TaGeZzxT4m8.cK9tpR7P.ZUBYYmb32RrQNi','9876543210','CUSTOMER','2026-11-27 06:00:48.410960'),(3,_binary '','2026-11-27 07:14:01.193776','nagireddy@gmail.com','Madhan','Nagireddy','$2a$10$lb06.yrQ5ZEofHRNGzWCcuJu28ytbVVOVVjV8Xmyx80erFCdKt5/2','7896543210','ADMIN','2026-11-27 07:14:01.193776'),(4,_binary '','2026-12-03 06:21:05.747731','madhu@gmail.com','Madhu','Nagireddy','$2a$10$eK/Y1HaY13o4vtIByxEVGeSOkDrSR6iHKUo/mJPg8ybLGqiDu0v7i','7896543210','CUSTOMER','2026-12-03 06:21:05.747731'),(5,_binary '','2026-12-08 10:10:24.547692','madhu22@gmail.com','Nagireddy','Madhan','$2a$10$KPa9gTzTS.GXRTIk0EHX2.EIooGdcMCELirO2fXK73qRVPnHA6Wtm','7896543210','CUSTOMER','2026-12-08 10:10:24.547692'),(6,_binary '','2026-12-16 12:23:24.950587','naidu@gmail.com','Madhan','Nagireddy','$2a$10$B4dZKLApF4jI.pFVq43Z.OF2kHQyAPHgD8Uk9NDc45YbY/NKsZd9K','7896543210','CUSTOMER','2026-12-16 12:23:24.950587');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlists` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `product_id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_wishlist_user_product` (`user_id`,`product_id`),
  KEY `FKl7ao98u2bm8nijc1rv4jobcrx` (`product_id`),
  CONSTRAINT `FK330pyw2el06fn5g28ypyljt16` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `FKl7ao98u2bm8nijc1rv4jobcrx` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
INSERT INTO `wishlists` VALUES (5,'2026-12-08 10:51:19.399375',6,5),(6,'2026-12-10 06:29:44.828849',8,3),(8,'2026-12-16 07:30:41.411562',4,3),(9,'2026-12-17 04:49:28.424073',4,6);
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-17 12:15:58
