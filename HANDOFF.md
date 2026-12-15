# HANDOFF.md — Strenly Oturum Devir Teslim Dosyası

> **Yeni Oturum Kuralı:** Çalışmaya başlamadan önce sırasıyla `HANDOFF.md` → `AGENTS.md` → `GEMINI.md` → `ARCHITECTURE.md` → `RULES.md` dosyalarını oku.

---

## Project Snapshot

- **Proje Adı:** **Strenly** (`c:\Users\oktay\OneDrive\Masaüstü\strenly`)
- **Uzun Vadeli Vizyon:** **Mobile-First** (öncelikli mobil deneyim, aynı zamanda tarayıcı/Web PWA uyumlu) kapsamlı fitness ekosistemi: **Özel Egzersiz Veritabanı + İnteraktif Tıklanabilir Kas Haritası + Workout Tracker + Vücut Ölçüm Takibi (Size/Measurement Tracker) + Pedometer**.
- **Mevcut Faz Kapsamı:** Şimdilik **yalnızca bağımsız Egzersiz API'si (Standalone Exercise API)** ve **30 Temel Hareket Görsel Paketi (Paket 1)**.
- **Mevcut Aşama:** **CANLI DEPLOY TAMAMLANDI!** `https://strenly-exercise-api.oktaywhite.workers.dev` (914 egzersiz, 24 anatomik alt kas, 14 ekipman — EEUR Cloudflare D1, 7ms startup, 0 \$ maliyet). İlk 6/30 temel hareket görseli + Animated WebP hazır; kalan 24 görsel için zamanlayıcı (~16:05) aktif.
- **Canlı Adresler:**
  - API & Etkileşimli Dokümantasyon: `https://strenly-exercise-api.oktaywhite.workers.dev/api/v1/docs`
  - Sağlık & Katalog Meta: `https://strenly-exercise-api.oktaywhite.workers.dev/api/v1/meta`
  - Cloudflare D1 (`strenly-exercises-db`, EEUR): `4076ba68-77b3-4d45-9ca0-8e88b960c645` (3.58 MB / 5 GB ücretsiz)
- **Depo / Git Durumu:** `main` dalında `origin` → `https://github.com/oktaywhite/strenly-api.git` bağlı.
- **Temel Dosyalar:**
  - `GEMINI.md` — Proje anayasası (Mobile-First + Tarayıcı, Dark-Lime Uzaylı Maskot, WCAG AA, 0 \$ maliyet, Sıfır Sahte Veri)
  - `AGENTS.md` — Zorunlu AI oturum başlangıç, doğrulama, bitiş ve Context Hygiene protokolü
  - `RULES.md` — TypeScript/Hono/D1 kodlama, Mobile-First UI ve kilitli Uzaylı Maskot görsel üretim kuralları
  - `ARCHITECTURE.md` — Sistem mimarisi, Cloudflare Workers + D1 + R2 şeması, interaktif kas uyarım matrisi, REST API sözleşmesi ve Animated WebP akışı
  - `DATABASE_PLAN.md` — Hibrit 0 \$ DB stratejisi (Egzersiz API: Cloudflare D1; Kullanıcı/Workout/Ölçüm/Pedometer/Wrapped: Supabase PostgreSQL + RLS) ve 17 tablolu tam şema + Strenly Wrapped yıllık recap motoru
  - `ONBOARDING_PLAN.md` — Strenly Uzaylı Maskot rehberliğindeki 10 adımlı Mobile-First ilk kayıt/kişiselleştirme ve hatırlatıcı akışı
  - `HANDOFF.md` — Bu devir teslim dosyası
  - `.agents/skills/` — `rlrc` projesinden dahil edilen **31 Agent Skill** (UI/UX Pro Max, Design System, Brand, Multilingual, API Security, DevSecOps vb.)
  - `assets/visuals/` — Üretilen egzersiz görselleri (**6/30 hazır**)

---

## Current State (Working vs Pending)

| Bileşen / Modül | Durum | Detay |
| :--- | :--- | :--- |
| Yönetişim & Mimari Dokümantasyon (`GEMINI.md`, `AGENTS.md`, `RULES.md`, `ARCHITECTURE.md`, `HANDOFF.md`) | **Working (Done)** | Tüm ürün, görsel, mobil-first + tarayıcı ve API kararları kilitli |
| Agent Skill Ekosistemi (`.agents/skills/`) | **Working (Done)** | `rlrc` projesinden **31 skill** eksiksiz kopyalandı |
| Temel Hareket Görsel Paketi (`assets/visuals/` — 30 Hareket) | **In Progress (6 / 30 Done)** | Göğüs (5/5) + Horizontal Leg Press (1/6) tamamlandı ve doğrulandı; kalan 24 görsel kota sıfırlanmasını bekliyor |
| Otomatik Devam Zamanlayıcısı (`task-92`) | **Running (Scheduled)** | ~16:05 (4s 45dk) civarı kota sıfırlanınca kalan 24 görseli otomatik başlatmak üzere kurulu |
| Bağımsız Egzersiz API'si (`src/`, `wrangler.jsonc`, D1 Migrations & Seed) | **Working (Verified — 914 Exercises Live)** | Hono + TS + Zod + OpenAPI/Scalar (`/api/v1/docs`) + **14 ekipman, 24 anatomik alt kas, 914 egzersiz** (30 el yapımı TR/EN çekirdek + 884 `free-exercise-db` normalize) lokal D1'e migrated & seeded. `typecheck`, `lint`, `vitest` (**11/11 yeşil**) |
| Animated WebP / GIF Pipeline (`scripts/sync-visuals.ts`) | **Working (Verified — 6 Ready)** | `sharp` + `node-webpmux` ile 6 hazır görsel WebP (~35 KB), thumbnail (~6 KB), 2 kare ve 900ms Animated WebP (~30 KB) + `assets/visuals/dist/preview.html` üretildi; `/media/*` R2 ucu eklendi |
| Mobil-First + Tarayıcı İstemcisi (Web/PWA & Mobil) | **Planned (Future Phase)** | Bağımsız Egzersiz API'si tamamlandıktan sonra eklenecek |

---

## Visual Asset Progress Tracker (Paket 1 — 6 / 30 Done)

> **Referans Stil Çıpası:** `assets/visuals/horizontal-leg-press.jpg`
> **Kilitli Stil:** 16:9, `#0E1116` koyu mat zemin, koyu antrasit Strenly Uzaylı Maskot (`#1E232A`–`#2A313C`), elektrik lime badem gözler & birincil kas (`#B6FF2E`), zeytin-lime yardımcı kas (`#4D7C0F`), 2 aşamalı yan yana sekans (Başlangıç → Tepe), **SIFIR ok, SIFIR metin, SIFIR çerçeve**. Tek taraflı hareketlerde **yalnızca çalışan taraf** vurgulanır.

### Grup 1 — Göğüs (5 / 5 Tamamlandı)
- [x] `assets/visuals/barbell-bench-press.jpg`
- [x] `assets/visuals/incline-dumbbell-press.jpg`
- [x] `assets/visuals/cable-chest-fly.jpg`
- [x] `assets/visuals/chest-dips.jpg`
- [x] `assets/visuals/push-up.jpg`

### Grup 2 — Sırt (0 / 5 Kalan)
- [ ] `lat-pulldown` (Wide-Grip Lat Pulldown — Primary: lats; Secondary: biceps, rear delts)
- [ ] `pull-up` (Pull-Up — Primary: lats; Secondary: biceps, upper back)
- [ ] `seated-cable-row` (Seated Cable Row — Primary: mid back & lats; Secondary: biceps, rear delts)
- [ ] `barbell-bent-over-row` (Barbell Bent-Over Row — Primary: lats & mid back; Secondary: rear delts, biceps)
- [ ] `conventional-deadlift` (Conventional Barbell Deadlift — Primary: erector spinae, glutes, hamstrings; Secondary: quads, traps)

### Grup 3 — Bacak & Kalça (1 / 6 Tamamlandı)
- [x] `assets/visuals/horizontal-leg-press.jpg` *(Referans stil çıpası)*
- [ ] `barbell-back-squat` (Barbell Back Squat — Primary: quads, glutes; Secondary: hamstrings)
- [ ] `romanian-deadlift` (Barbell Romanian Deadlift — Primary: hamstrings, glutes; Secondary: lower back)
- [ ] `leg-extension` (Seated Leg Extension Machine — Primary: quadriceps)
- [ ] `lying-leg-curl` (Lying Leg Curl Machine — Primary: hamstrings; Secondary: calves)
- [ ] `standing-calf-raise` (Standing Calf Raise Machine — Primary: calves/gastrocnemius)

### Grup 4 — Omuz (0 / 4 Kalan)
- [ ] `overhead-dumbbell-press` (Seated Dumbbell Shoulder Press — Primary: anterior & lateral delts; Secondary: triceps)
- [ ] `cable-lateral-raise` (Single-Arm Cable Lateral Raise — **Unilateral:** Primary: lateral deltoid ONLY on working arm; Secondary: upper trap on working side ONLY)
- [ ] `dumbbell-lateral-raise` (Standing Dumbbell Lateral Raise — Primary: lateral deltoids; Secondary: upper traps)
- [ ] `cable-face-pull` (Cable Rope Face Pull — Primary: rear deltoids & upper back; Secondary: biceps)

### Grup 5 — Kol / Biceps & Triceps (0 / 6 Kalan)
- [ ] `barbell-bicep-curl` (Standing Barbell Bicep Curl — Primary: biceps; Secondary: forearms)
- [ ] `incline-dumbbell-curl` (Incline Dumbbell Bicep Curl — Primary: biceps long head; Secondary: forearms)
- [ ] `dumbbell-hammer-curl` (Standing Dumbbell Hammer Curl — Primary: brachialis & forearms; Secondary: biceps)
- [ ] `cable-tricep-pushdown` (Cable Rope Tricep Pushdown — Primary: triceps; Secondary: forearms)
- [ ] `overhead-cable-tricep-extension` (Overhead Cable Rope Tricep Extension — Primary: triceps long head)
- [ ] `ez-bar-skull-crusher` (Lying EZ-Bar Skull Crusher — Primary: triceps)

### Grup 6 — Karın & Core (0 / 4 Kalan)
- [ ] `cable-crunch` (Kneeling Cable Rope Crunch — Primary: rectus abdominis)
- [ ] `hanging-leg-raise` (Hanging Leg Raise — Primary: lower abs & hip flexors; Secondary: obliques)
- [ ] `plank` (Forearm Plank — Primary: rectus abdominis & transverse core; Secondary: shoulders, glutes)
- [ ] `russian-twist` (Seated Russian Twist — Primary: obliques & abs)

---

## Known Issues / Blockers / Quota State

- **Görsel Üretim Kotası (`429 RESOURCE_EXHAUSTED`):** 2026-12-15 saat ~11:17'de ilk 6 temel görsel tamamlandıktan sonra dahili görsel üretim kotası doldu (~4 saat 39 dakika sıfırlama süresi → tahmini **16:00–16:05**).
  - **Önlem:** `04aa5ffc-fae7-4c08-ae7e-b0b5db00b838/task-92` zamanlayıcısı 4s 45dk sonrası için kuruldu. Yeni bir oturumda başlanırsa doğrudan kalan 24 görselden (Grup 2 — Sırt) devam edilebilir.
- **Subagent Dosya Kayıt Notu:** `image-generator` alt ajanı görselleri artifact dizinine yazar; ana ajan üretilen her dosyayı `assets/visuals/<slug>.jpg` adına kopyalamalı ve `read_file` ile doğrulamalıdır.
- **Sahte Veri Durumu:** **0 sahte veri** (henüz kod aşamasına geçilmedi).

---

## Decisions Locked

- **Platform Önceliği:** **Mobile-First** + **Tarayıcı (Web/PWA)** uyumlu.
- **İlk Faz Kapsamı:** Şimdilik yalnızca **Bağımsız Egzersiz API'si** (kök dizinde standalone proje) + 30 temel hareket görseli.
- **Backend & Veritabanı & Deploy (0 \$):** **Hibrit Mimari** — Egzersiz Kataloğu API'si: **TypeScript + Hono + Zod + Cloudflare Workers + D1 (SQLite) + R2** (0 cold start, 100K istek/gün, 5M okuma/gün, 0 \$ egress). Kullanıcı Verileri, Auth, Workout, Ölçüm, Pedometer & Yıllık Wrapped: **Supabase (PostgreSQL + Auth + RLS)** (`DATABASE_PLAN.md`, 16 tablo + aylık rollup + `annual_recaps`).
- **Dil Desteği:** Çift dilli **TR + EN** (`lang=tr|en|all`), açık kaynak `free-exercise-db` verisi kendi şemamıza normalize edilip TR/EN ve biyomekanik verilerle zenginleştirilecek.
- **İnteraktif Kas Haritası & Uyarım Modeli:** 30+ detaylı anatomik alt-kas (`svg_region_id`, `anatomy_view`), her egzersiz-kas ilişkisinde `activation_score` (0–100), `stimulation_level`, `tension_profile`, `sfr_score` ve `GET /api/v1/muscles/:id` ile kasa tıklayınca uyarım sıralı hareket + hacim/toparlanma rehberi.
- **Görsel Kimlik (Seçenek B):** **Strenly Uzaylı Maskot** (koyu antrasit `#0E1116` zemin, koyu gri figür, elektrik lime `#B6FF2E` gözler & birincil kas, `#4D7C0F` yardımcı kas, oksuz/metinsiz 2 aşama).
- **Animasyon Stratejisi:** Statik `thumbnail_url` + kullanıcı dokununca oynayan 2 karelik **Animated WebP** (`animated_url` + `frames: [frame1, frame2]`, `900ms`).
- **Karakter Cinsiyet Politikası (v1):** İlk sürümde tek sabit nötr Uzaylı Maskot; ileride interaktif vücut haritası SVG'sinde cinsiyet seçimi ve API `media` varyant genişlemesi mümkün.
- **Ticari / Ücretli API Release Notu (Kapalı Kaynak):** Bu API ileride **ücretli (kapalı kaynak / SaaS)** olarak sunulacaktır. Şu an 0 \$ ve kartsız olarak **Cloudflare Workers Static Assets** (`assets/visuals/dist`) ile servis edilmektedir (Private GitHub reposuyla %100 uyumlu). Ücretli release aşamasına geçilirken kullanıcıya otomatik olarak şunlar sunulup uygulanacaktır:
  1. Müşteri bazlı `X-API-Key` yönetimi + katmanlı rate-limiting (Free / Pro / Enterprise),
  2. Görsel varlıkların API anahtarıyla korunması / Cloudflare R2 + imzalı URL (Signed URL) geçişi,
  3. Kullanım ölçümü (usage metering) ve abonelik faturalandırma (Paddle / Stripe) entegrasyonu.

---

## Next Up (Öncelik Sırası)

1. **[P0 — Görsel Paketi Tamamlama] Kalan 24 Temel Hareket Görselini Üret:**
   - Kota sıfırlandığında (veya zamanlayıcı ~16:05 tetiklendiğinde) Grup 2 (Sırt) → Grup 3 (Bacak) → Grup 4 (Omuz) → Grup 5 (Kol) → Grup 6 (Karın) sırasıyla 4–5'erli paralel partiler halinde üret, `assets/visuals/<slug>.jpg` olarak kaydet ve kalite doğrulaması yap.
2. **[P1 — Faz 4] Animated WebP / GIF Pipeline (`scripts/sync-visuals.ts`):**
   - 30 görselin tamamından otomatik `16:9` WebP, `1. kare` statik thumbnail, hizalanmış `frame-1`/`frame-2` ve 900ms döngülü **Animated WebP** üret + D1'deki `visual_status` alanlarını `verified` olarak güncelle.
3. **[P1 — Faz 5] Ücretsiz Cloudflare Canlı Deploy (`wrangler deploy`):**
   - Gerçek Cloudflare D1 ve R2 kaynaklarını oluştur, görselleri R2'ye yükle, `ADMIN_API_KEY` secret'ını tanımla ve canlı `*.workers.dev` adresinde uçtan uca test et.
4. **[P2 — Genişletme] `free-exercise-db` Katalog İçe Aktarma + Mobile-First / Web PWA İstemci & Supabase Kurulumu (`DATABASE_PLAN.md`, `ONBOARDING_PLAN.md`).**

---

## Session Log

- **2026-12-15 (Oturum 1 — Mimari Planlama, Marka Görsel Stil Kilidi, 6/30 Görsel & Proje Yönetişimi):**
  - Strenly için 0 \$ maliyetli Cloudflare Workers + Hono + D1 + R2 mimarisi, TR/EN veri sözleşmesi, interaktif tıklanabilir insan vücudu kas haritası + kas uyarım/yoğunluk modeli ve tap-to-play Animated WebP/GIF stratejisi kilitlendi.
  - Görsel stil iterasyonları yapıldı (Barbell Bench Press açık tema → Cable Lateral Raise koyu+lime → Horizontal Leg Press Yüzsüz Manken vs Uzaylı Maskot) ve **Seçenek B: Strenly Uzaylı Maskot** resmi stil olarak onaylandı.
  - 30 temel hareket paketinden ilk **6 görsel** (`horizontal-leg-press`, `barbell-bench-press`, `incline-dumbbell-press`, `cable-chest-fly`, `chest-dips`, `push-up`) üretildi, `read_file` ile doğrulandı ve `assets/visuals/` klasörüne kaydedildi.
  - Dahili görsel üretim kotası (`429 RESOURCE_EXHAUSTED`, ~4s 39dk) dolduğu için kalan 24 görsel adına 4s 45dk sonrası için otomatik zamanlayıcı (`task-92`) kuruldu.
  - `rlrc` projesindeki **31 Agent Skill** `.agents/skills/` altına dahil edildi; **Mobile-First + Tarayıcı** vizyonunu da kapsayan `GEMINI.md`, `AGENTS.md`, `RULES.md`, `ARCHITECTURE.md` ve `HANDOFF.md` dosyaları oluşturuldu.
  - **Doğrulama:** 6/6 görsel dosya boyutu ve görsel tutarlılık açısından incelendi; 31/31 skill klasörü ve 5 yönetişim/mimari dokümanı doğrulandı.
- **2026-12-15 (Oturum 1b — `DATABASE_PLAN.md`, `ONBOARDING_PLAN.md` & Faz 1–3 Bağımsız Egzersiz API Kurulumu):**
  - Hibrit 0 \$ veritabanı planı (`DATABASE_PLAN.md` — 17 tablo, RLS, Strenly Wrapped yıllık recap motoru) ve Strenly Uzaylı Maskot rehberliğindeki 10 adımlı Mobile-First ilk kayıt/hatırlatıcı planı (`ONBOARDING_PLAN.md`) oluşturuldu.
  - Bağımsız Egzersiz API'si (`package.json`, `wrangler.jsonc`, `src/db/migrations/0001_init.sql`, `src/db/data/{equipments,muscles,exercises}.ts`, `scripts/generate-seed-sql.ts`, `src/modules/{exercises,muscles,filters,admin}/`, `src/docs/openapi.ts`, `src/index.ts`, `tests/api.test.ts`) sıfırdan kuruldu.
  - Lokal Cloudflare D1 migration (`0001_init.sql` — 17 SQL komutu) ve seed (`src/db/seed.sql` — 10 ekipman, 24 anatomik alt kas, 30 temel egzersiz, 6 `verified` + 24 `pending` görsel durumu) uygulandı.
  - **Doğrulama:** `npm run typecheck` (0 hata), `npm run lint` (0 hata), `npm test` (**11/11 Vitest entegrasyon testi yeşil**).
- **2026-12-15 (Oturum 1c — 914 Egzersizlik Derin Hareket Kütüphanesi):**
  - `scripts/import-free-exercise-db.ts` yazıldı; kamu malı `free-exercise-db` kataloğundan **884 gerçek egzersiz** çekilip 24 anatomik alt kasa, `activation_score` (0–100), `tension_profile`, `tracking_type`, `laterality`, `sfr_score` ve `visual_status = 'pending'` alanlarıyla normalize edilerek `src/db/data/imported-exercises.json` içine kaydedildi.
  - 30 el yapımı TR/EN çekirdek hareketle birleştirilerek toplam **914 egzersiz / 14 ekipman / 24 anatomik alt kas** lokal Cloudflare D1'e (**4.551 SQL komutu**) seed edildi.
  - **Doğrulama:** `npm run typecheck`, `npm run lint`, `npm test` (**11/11 Vitest testi 914 egzersizle yeşil**).
- **2026-12-15 (Oturum 1d — Özel Strenly API Docs UI, Animated WebP Pipeline & İlk Git Commit):**
  - Harici Scalar CDN kaldırıldı; `src/docs/openapi.ts` %100 Strenly Dark-Lime, İngilizce varsayılan, 3 sütunlu (Sidebar + Editorial Docs + cURL/JS/TS/Dart & Syntax-Highlighted Live Runner), koyu tema scrollbar'lı interaktif API referans portalına dönüştürüldü.
  - `scripts/sync-visuals.ts` (`sharp` + `node-webpmux`) kuruldu ve 6 hazır Uzaylı Maskot görseli optimize WebP (~25–42 KB), thumbnail (~5–7 KB), 2 kare ve tıklayınca oynayan 900ms Animated WebP (~22–36 KB) + `assets/visuals/dist/preview.html` olarak üretildi; `src/index.ts` içine `/media/*` R2 ucu eklendi.
  - **Doğrulama:** `npm run typecheck`, `npm run lint`, `npm test` (**11/11 yeşil**), ilk temiz Git commit atıldı.
- **2026-12-15 (Oturum 1e — GitHub Push & Canlı 0 \$ Cloudflare Workers + D1 Deploy):**
  - `origin` → `https://github.com/oktaywhite/strenly-api.git` bağlandı ve `main` dalına pushlandı.
  - Uzak Cloudflare D1 (`strenly-exercises-db`, `4076ba68-77b3-4d45-9ca0-8e88b960c645`, EEUR) oluşturuldu; `0001_init.sql` (2.92ms) + `seed.sql` (4.551 sorgu, 824ms, 3.58 MB — 914 egzersiz) uygulandı.
  - `wrangler deploy` ile `https://strenly-exercise-api.oktaywhite.workers.dev` (7ms startup, 55.25 KiB gzip) canlıya alındı.
  - **Doğrulama:** Canlı HTTPS `/api/v1/health`, `/api/v1/meta` (914 egzersiz) ve `/api/v1/muscles/lateral_deltoid` smoke testleri yeşil. *(Not: Cloudflare R2 henüz hesapta dashboard üzerinden aktive edilmediği için `r2_buckets` geçici olarak yorum satırında; aktive edilince 1 komutla açılıp WebP/Animated WebP yüklenebilir.)*
