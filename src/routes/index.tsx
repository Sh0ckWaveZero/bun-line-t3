import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/home/pages";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    // Syne ใช้เฉพาะหน้าแรก (home.css) — preload เฉพาะ route นี้ กัน LCP โดน
    // font swap ดัก (latin เป็น subset ของ heading ภาษาอังกฤษบน hero)
    links: [
      {
        rel: "preload",
        href: "/fonts/syne-var-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
});
