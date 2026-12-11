-- MySQL Workbench Forward Engineering


SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';


-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema lojageek
-- -----------------------------------------------------


-- -----------------------------------------------------
-- Schema lojageek
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS lojageek DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci ;
USE lojageek ;


-- -----------------------------------------------------
-- Table lojageek.usuarios
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS lojageek.usuarios (
  id INT NOT NULL AUTO_INCREMENT,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  senha_hash VARCHAR(100) NOT NULL,
  role ENUM('cliente', 'admin') NOT NULL DEFAULT 'cliente',
  criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE INDEX email (email ASC) VISIBLE)
ENGINE = InnoDB
AUTO_INCREMENT = 4
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;




-- -----------------------------------------------------
-- Table lojageek.enderecos
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS lojageek.enderecos (
  id INT NOT NULL AUTO_INCREMENT,
  usuario_id INT NULL DEFAULT NULL,
  nome VARCHAR(120) NOT NULL,
  cep VARCHAR(20) NOT NULL,
  logradouro VARCHAR(200) NOT NULL,
  numero VARCHAR(30) NOT NULL,
  complemento VARCHAR(100) NULL DEFAULT NULL,
  bairro VARCHAR(100) NULL DEFAULT NULL,
  cidade VARCHAR(100) NOT NULL,
  estado VARCHAR(2) NOT NULL,
  criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX usuario_id (usuario_id ASC) VISIBLE,
  CONSTRAINT enderecos_ibfk_1
    FOREIGN KEY (usuario_id)
    REFERENCES lojageek.usuarios (id)
    ON DELETE CASCADE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;




-- -----------------------------------------------------
-- Table lojageek.pedidos
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS lojageek.pedidos (
  id INT NOT NULL AUTO_INCREMENT,
  usuario_id INT NULL DEFAULT NULL,
  status VARCHAR(50) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  frete DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  endereco JSON NOT NULL,
  pagamento JSON NOT NULL,
  criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX usuario_id (usuario_id ASC) VISIBLE,
  CONSTRAINT pedidos_ibfk_1
    FOREIGN KEY (usuario_id)
    REFERENCES lojageek.usuarios (id)
    ON DELETE SET NULL)
ENGINE = InnoDB
AUTO_INCREMENT = 2
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;




-- -----------------------------------------------------
-- Table lojageek.products
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS lojageek.products (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT '0',
  category VARCHAR(100) NOT NULL,
  image VARCHAR(255) NULL DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  descricao TEXT NULL DEFAULT NULL,
  imagem VARCHAR(500) NULL DEFAULT NULL,
  PRIMARY KEY (id))
ENGINE = InnoDB
AUTO_INCREMENT = 32
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;




-- -----------------------------------------------------
-- Table lojageek.pedido_itens
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS lojageek.pedido_itens (
  id INT NOT NULL AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  produto_id INT NULL DEFAULT NULL,
  nome VARCHAR(255) NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  quantidade INT NOT NULL,
  PRIMARY KEY (id),
  INDEX pedido_id (pedido_id ASC) VISIBLE,
  INDEX produto_id (produto_id ASC) VISIBLE,
  CONSTRAINT pedido_itens_ibfk_1
    FOREIGN KEY (pedido_id)
    REFERENCES lojageek.pedidos (id)
    ON DELETE CASCADE,
  CONSTRAINT pedido_itens_ibfk_2
    FOREIGN KEY (produto_id)
    REFERENCES lojageek.products (id)
    ON DELETE SET NULL)
ENGINE = InnoDB
AUTO_INCREMENT = 2
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;




SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;