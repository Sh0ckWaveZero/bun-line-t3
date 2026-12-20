# การ deploy production

GitHub Actions รันบน self-hosted runner ที่มี labels `linux` และ `ARM64` เมื่อ push เข้า `main` หรือ `production` และเรียกด้วยมือได้ผ่าน `workflow_dispatch` โดยทุกการ deploy รอคิวเดียวกัน

Lint ไม่รันใน CI — ตรวจผ่าน lefthook pre-commit (`bun lint --staged`) ในเครื่องผู้พัฒนาเท่านั้น

## สิ่งที่ runner ต้องมี

- Docker Engine, Docker Compose ที่รองรับ `up --wait --wait-timeout` และ BuildKit secrets จาก environment (Compose 2.19 ขึ้นไป)
- network `yadom` ที่สร้างไว้แล้ว และการเชื่อมต่อ PostgreSQL
- GitHub repository secrets ตามรายการ `env` ใน `.github/workflows/deploy.yml` โดย `PORT` ใช้ 12914 หากไม่กำหนด และ `ADMIN_LINE_USER_IDS` เป็นค่าเสริม
- พื้นที่และหน่วยความจำเพียงพอสำหรับสร้าง image บน Raspberry Pi

## ลำดับการทำงาน

1. ตรวจ secrets และ Compose โดยไม่พิมพ์ค่าลับ และไม่สร้าง `.env.prod`
2. เก็บ image ID ของ app และ cron ที่ใช้อยู่จริงไว้ด้วย tag สำหรับ rollback
3. สร้าง app, cron และ migration image ทีละ service ด้วย tag ของ commit และรอบ workflow
4. รัน Prisma CLI ที่ติดตั้งจาก lockfile ใน migration image ด้วย `migrate deploy` หากล้มเหลวจะหยุดก่อนเปลี่ยนบริการ
5. ใช้ Compose เปลี่ยนบริการและรอทั้ง app และ cron ผ่าน health check แล้วตรวจ HTTP จาก runner อีกครั้ง โดย `/api/health` ตรวจ PostgreSQL ด้วย `SELECT 1` และคืน 503 หากฐานข้อมูลหรือ environment ไม่พร้อม
6. หากขั้นตอนเปลี่ยนบริการล้มเหลว จะกลับไปใช้ image เดิมเมื่อมีครบสองบริการ โดย workflow ยังรายงานล้มเหลว

แต่ละข้อแสดงเป็น step แยกใน Actions ยกเว้นการเปลี่ยนบริการ ตรวจ health และ rollback ซึ่งอยู่ใน step เดียวเพื่อให้ `trap` ทำงานต่อเนื่อง Image ID จาก backup step ส่งผ่าน `GITHUB_OUTPUT` ไปยัง release step โดยไม่ส่ง secrets

`scripts/devops/deploy.sh` รองรับ `preflight`, `backup`, `build`, `migrate`, `release` และ `all` หากเรียกโดยไม่ระบุขั้นตอนจะทำทั้งหมดตามลำดับเหมือนเดิม การเรียก `release` แยกต้องส่ง `PREVIOUS_APP_IMAGE` และ `PREVIOUS_CRON_IMAGE` จาก backup เพื่อให้กู้คืนได้

Compose ยังต้องหยุด container เดิมระหว่างสร้างตัวแทน จึงมีช่วงหยุดบริการสั้น ๆ ขั้นตอนนี้ไม่ได้รับรองการ deploy แบบไม่หยุดบริการ

## ข้อจำกัดและการกู้คืน

- Rollback คืนเฉพาะ image ใช้ configuration และ secrets ของรอบปัจจุบัน และไม่ย้อน schema หรือข้อมูลใน PostgreSQL ต้องเขียน migration ให้รองรับแอปรุ่นเดิมและสำรองฐานข้อมูลก่อน migration ที่เปลี่ยนหรือลบข้อมูล
- การ deploy ครั้งแรกไม่มี image เดิมให้กู้คืน หากผิดพลาดให้ตรวจสถานะด้วย `docker compose ps` บน runner และแก้สาเหตุก่อนรันใหม่
- หาก migration ล้มเหลว ให้ตรวจสถานะ migration และทำตามขั้นตอนแก้ไขของ Prisma ก่อน retry ห้ามเปลี่ยนเป็น `db push`
- หลัง deploy สำเร็จ สคริปต์ลบเฉพาะ tag release เก่าของ `bun-line-t3-*` ด้วย `docker image rm` เก็บ `KEEP_RELEASES` release ล่าสุดต่อ service (ค่าเริ่มต้น 3) และ rollback tag ของรอบนั้น ไม่มีการ prune volume, image, build cache หรือ system
- ตัวเลือก staging เดิมถูกนำออก เพราะ Compose ใช้ชื่อ container, port และ network ของ production ชุดเดียว หากต้องการ staging ต้องแยก configuration และ runner ให้ชัดเจนก่อน
- เมื่อรัน Compose โดยตรง ต้องรัน migration image ก่อนและกำหนด `RUN_MIGRATIONS=false` ให้ app; runtime image ไม่มี Prisma CLI และจะหยุดหากขอให้รัน migration ตอนเปิดแอป

เอกสารอ้างอิง: [Docker Compose up](https://docs.docker.com/reference/cli/docker/compose/up/) และ [Prisma migrate deploy](https://www.prisma.io/docs/orm/v7/prisma-client/deployment/deploy-database-changes-with-prisma-migrate)

## Base image

ใช้ `oven/bun:1.4.4-slim` สำหรับ build, production dependencies และ runtime ทั้งหมด โดย migration สืบทอดจาก build ใช้ Debian และติดตั้ง Cairo/Pango พร้อม font สำหรับวาดกราฟและข้อความไทย ไม่บังคับ build stage เป็น BUILDPLATFORM เพื่อให้ native dependencies ตรงกับ target architecture

ยังไม่ตรึง digest เนื่องจากต้องทดสอบ image จริงบน runner ก่อน ส่วน cron ใช้ Alpine แยกต่างหากและไม่ได้คัดลอก native dependencies จากแอป

## Raspberry Pi 4 RAM 4 GB

ปลายทางใช้ Linux 64 บิตบน ARM กำหนด `platform: linux/arm64` ให้ทุก service สคริปต์เรียก build แยกทีละ service และกำหนด `COMPOSE_PARALLEL_LIMIT=1` เพื่อลดการใช้ RAM พร้อมกัน โดยไม่เพิ่ม memory limit ของ app (1.5 GB) และ cron (512 MB)

การ build ยังใช้หน่วยความจำร่วมกับบริการเดิมที่กำลังรัน ค่า `NODE_OPTIONS` จำกัด heap ของ Node.js แต่ไม่ได้จำกัดหน่วยความจำทั้งหมดของ Bun หรือ native compiler ต้องตรวจ peak memory บน runner จริงก่อนยืนยันว่า RAM เพียงพอ

Preflight แสดง RAM เมื่อมีคำสั่ง `free` และพื้นที่ filesystem ของ checkout ด้วย `df` ให้ตรวจบน runner ก่อน build; ยังไม่ได้ตั้งเกณฑ์หยุดอัตโนมัติเพราะต้องวัด workload จริง BuildKit อาจทำงานหลาย stage ภายใน service เดียว และ `build.shm_size` กำหนดเฉพาะขนาด `/dev/shm` ไม่ใช่ RAM รวมของ build

เพื่อจัดการพื้นที่ ให้เก็บอย่างน้อย image ที่บริการใช้อยู่และคู่ image สำหรับ rollback ล่าสุด ตรวจพื้นที่ด้วย `docker system df` แล้วลบเฉพาะ tag ของ release เก่าที่ไม่ต้องใช้งานผ่าน `docker image rm <repository:tag>` ขั้น `prune` ของสคริปต์ (`bash scripts/devops/deploy.sh prune`) ทำแบบเดียวกันให้อัตโนมัติ เฉพาะ tag ของ repo นี้ และไม่ใช้ `docker * prune` ที่กระทบบริการอื่นบน Pi build cache และ volume ยังต้องจัดการเอง
