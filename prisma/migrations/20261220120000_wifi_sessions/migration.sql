-- Company Wi-Fi sign-ins (Starlink landing page -> /wifi).
CREATE TABLE `WifiSession` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `level` VARCHAR(20) NOT NULL,
    `context` TEXT NOT NULL,
    `ip` VARCHAR(64) NULL,
    `userAgent` VARCHAR(400) NULL,
    `released` BOOLEAN NOT NULL DEFAULT false,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `WifiSession_userId_idx`(`userId`),
    INDEX `WifiSession_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `WifiSession` ADD CONSTRAINT `WifiSession_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
