#!/bin/sh
# 🚀 Docker Entrypoint Script สำหรับ compiled server (bun compile) + TanStack Start

set -e

echo "🔍 Verifying runtime environment..."

if [ ! -x "./bun-line-t3-server" ]; then
    echo "❌ Compiled server binary not found"
    exit 1
fi

if [ ! -d "dist/client" ]; then
    echo "❌ TanStack Start client bundle not found"
    exit 1
fi

echo "✅ Runtime environment verified"

# ─────────────────────────────────────────────
# Database Migrations
# ─────────────────────────────────────────────
# Runtime image ไม่มี bun และ Prisma CLI แล้ว (server เป็น binary จาก bun compile)
# migration ต้องรันผ่าน image target migrate ก่อนเปิดแอป
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
    echo "❌ Runtime image รัน migration เองไม่ได้แล้ว"
    echo "   รัน: docker compose --profile deploy run --rm migrate แล้วตั้ง RUN_MIGRATIONS=false"
    exit 1
fi

echo "🚀 Starting TanStack Start application..."

export HOSTNAME=0.0.0.0
export PORT=${PORT:-12914}

echo "🌐 Binding to $HOSTNAME:$PORT"
exec ./bun-line-t3-server
