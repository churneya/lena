#!/bin/sh
set -eu

# '-' rather than ':-': empty values must fail, only absent values get defaults.
START_DATE=${START_DATE-2026-11-15}
TZ=${TZ-Europe/Moscow}

if ! jq -en --arg value "$START_DATE" -f /etc/lena/validate-date.jq >/dev/null; then
    echo 'START_DATE: ожидается существующая дата в формате YYYY-MM-DD.' >&2
    exit 1
fi

# Reject paths/traversal and non-zoneinfo files before reading the IANA database.
if ! printf '%s\n' "$TZ" | grep -Eq '^[A-Za-z0-9_+-]+(/[A-Za-z0-9_+-]+)*$' \
    || [ "$TZ" = 'Factory' ] || [ "$TZ" = 'posixrules' ] \
    || [ ! -f "/usr/share/zoneinfo/$TZ" ] \
    || [ "$(head -c 4 "/usr/share/zoneinfo/$TZ")" != 'TZif' ]; then
    echo 'TZ: ожидается известный идентификатор часового пояса IANA.' >&2
    exit 1
fi

config=$(jq -cn --arg startDate "$START_DATE" --arg timeZone "$TZ" \
    '{startDate: $startDate, timeZone: $timeZone}')

target=/usr/share/nginx/html/config.js
printf 'window.__LENA_CONFIG__ = %s;\n' "$config" > "$target.tmp"
mv "$target.tmp" "$target"
