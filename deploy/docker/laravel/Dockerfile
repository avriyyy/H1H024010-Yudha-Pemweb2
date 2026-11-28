FROM php:8.4-cli

RUN apt-get update \
    && apt-get install -y --no-install-recommends unzip git libzip-dev libicu-dev libonig-dev pkg-config \
    && docker-php-ext-install pdo_mysql mbstring zip intl opcache pcntl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY latihan-laravel/composer.json latihan-laravel/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

COPY latihan-laravel/ ./
COPY deploy/docker/laravel/entrypoint.sh /entrypoint.sh
RUN composer dump-autoload --optimize \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache \
    && chmod +x /entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["/entrypoint.sh"]
