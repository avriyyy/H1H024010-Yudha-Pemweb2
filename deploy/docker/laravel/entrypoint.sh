#!/bin/sh
set -e

# Tunggu MySQL siap (maksimal ~60 detik).
for i in $(seq 1 30); do
    if php -r 'try { new PDO("mysql:host=" . getenv("DB_HOST") . ";port=3306", getenv("DB_USERNAME"), getenv("DB_PASSWORD")); exit(0); } catch (Throwable $e) { exit(1); }'; then
        break
    fi
    sleep 2
done

php artisan migrate --force

# Seed hanya saat basis data masih kosong agar restart kontainer aman.
JUMLAH=$(php artisan tinker --execute="echo DB::table('program_studis')->count();" 2>/dev/null | tr -cd '0-9')
if [ "$JUMLAH" = "0" ] || [ -z "$JUMLAH" ]; then
    php artisan db:seed --force
fi

php artisan config:cache

exec php artisan serve --host=0.0.0.0 --port=8000
