# ARCHITECTURE.md — Strenly Sistem Mimarisi

Bu doküman, **Strenly** ekosisteminin ilk çekirdeği olan **Bağımsız Egzersiz API'si (Standalone Exercise API)** mimarisini ve ileride eklenecek **Mobile-First + Web/Tarayıcı İstemcisi**, **İnteraktif Kas Haritası**, **Workout Tracker**, **Body Measurement Tracker** ve **Pedometer** modülleriyle entegrasyon sınırlarını tanımlar.

---

## 1. Yüksek Seviye Sistem Mimarisi (0 \$ Maliyetli Edge Yapısı)

```mermaid
flowchart TB
    subgraph Clients["İstemciler (Mobile-First + Tarayıcı)"]
        Mobile["Strenly Mobil App\n(iOS / Android — Offline SQLite)"]
        Web["Strenly Web / PWA\n(Mobile-First Responsive — IndexedDB)"]
    end

    subgraph Edge["Cloudflare Edge (0 $ Free Tier)"]
        Worker["Cloudflare Workers\nHono + TypeScript + Zod + OpenAPI"]
        D1["Cloudflare D1 (SQLite)\nEgzersiz, Kas Haritası & Uyarım Verisi"]
        R2["Cloudflare R2 + CDN Cache\nWebP, Thumbnail, Frames & Animated WebP"]
    end

    Mobile -->|"HTTPS / JSON + ETag + Delta Sync"| Worker
    Web -->|"HTTPS / JSON + CORS + ETag"| Worker
    Worker -->|"Parametreli SQL"| D1
    Mobile -->|"Doğrudan CDN WebP"| R2
    Web -->|"Doğrudan CDN WebP"| R2
```

### Neden Bu Mimari?
* **0 \$ Maliyet & Sıfır Cold Start:** Cloudflare Workers günlük 100.000 isteğe kadar ücretsizdir ve uyku moduna geçmez.
* **Hem Mobil Hem Tarayıcı İçin Tek API:** Aynı REST sözleşmesi (`/api/v1/*`), CORS + `ETag` + `sync?since=` desteğiyle hem mobil native/hibrit uygulamayı hem de tarayıcı PWA arayüzünü besler.
* **Sıfır Trafik Ücretli Görsel Dağıtımı:** Cloudflare R2 üzerinde 10 GB depolama ve sınırsız çıkış trafiği (egress) ücretsizdir.

---

## 2. Modüler Depo Yapısı (Şimdi Standalone API, İleride Genişlemeye Hazır)

```text
strenly/
├── .agents/
│   └── skills/                   # 31 kurulu Agent Skill (UI/UX, Brand, Security, Multilingual)
├── assets/
│   └── visuals/                  # Strenly Uzaylı Maskot hareket görselleri (Paket 1: 30 temel hareket)
├── src/                          # [Faz 1'de kurulacak] Bağımsız Hono API kaynak kodu
│   ├── index.ts                  # Hono giriş noktası, CORS, hata yönetimi, OpenAPI / Scalar Docs
│   ├── types/                    # Env (D1, R2, Secrets) ve ortak API zarf tipleri
│   ├── db/
│   │   └── migrations/           # D1 SQL migration dosyaları (0001_init.sql ...)
│   └── modules/
│       ├── exercises/            # Egzersiz kataloğu, çoklu filtre, alternatif motoru, offline sync
│       ├── muscles/              # İnteraktif insan vücudu kas haritası & uyarım sıralı hareketler
│       ├── filters/              # Ekipman, kategori, zorluk, tracking_type referansları
│       └── admin/                # X-API-Key korumalı yönetim endpoint'leri
├── scripts/                      # [Faz 2 & 4] Veri import, TR/EN birleştirme, WebP/Animated WebP pipeline
├── tests/                        # [Faz 3] Vitest entegrasyon ve sözleşme testleri
├── GEMINI.md                     # Proje Anayasası
├── AGENTS.md                     # AI Oturum ve Geliştirme Protokolü
├── RULES.md                      # Teknik, Mobile-First ve Görsel Kurallar
├── ARCHITECTURE.md               # Bu doküman
└── HANDOFF.md                    # Güncel Oturum Devir Teslim Dosyası
```

---

## 3. İlişkisel Veritabanı Şeması (Cloudflare D1 / SQLite)

### 3.1 `exercises` (Ana Egzersiz Kataloğu)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` / `slug` | `TEXT PK` | Okunaklı benzersiz kimlik (ör. `cable-lateral-raise`) |
| `name_tr`, `name_en` | `TEXT` | Türkçe ve İngilizce hareket adı |
| `aliases_json` | `TEXT` | Arama kısaltmaları ve alternatif adlar (JSON array) |
| `summary_tr`, `summary_en` | `TEXT` | Tek cümlelik özet açıklama |
| `category` | `TEXT` | `strength`, `cardio`, `stretching`, `plyometrics`, `powerlifting`, `olympic_weightlifting` |
| `equipment_id` | `TEXT FK` | `barbell`, `dumbbell`, `cable`, `machine`, `bodyweight`, `kettlebell`, `band`, `ez_bar` |
| `level` | `TEXT` | `beginner`, `intermediate`, `expert` |
| `mechanic` | `TEXT` | `compound`, `isolation` |
| `force` | `TEXT` | `push`, `pull`, `static` |
| `laterality` | `TEXT` | `bilateral`, `unilateral` |
| `tracking_type` | `TEXT` | `weight_reps`, `bodyweight_reps`, `assisted_bodyweight`, `duration`, `distance_duration` |
| `met_value` | `REAL` | Kalori tahmini için MET katsayısı |
| `sfr_score` | `INTEGER` | Uyarım / Yorgunluk Oranı (`1`–`5`) |
| `fatigue_level` | `TEXT` | `low`, `moderate`, `high` |
| `default_rest_seconds` | `INTEGER` | Varsayılan set arası dinlenme süresi |
| `recommended_rep_range` | `TEXT` | Önerilen tekrar aralığı (ör. `8-12`, `12-20`) |
| `instructions_tr_json`, `instructions_en_json` | `TEXT` | Adım adım yapılış talimatları |
| `tips_tr_json`, `tips_en_json` | `TEXT` | Koçluk ve kas hissi ipuçları |
| `common_mistakes_tr_json`, `common_mistakes_en_json` | `TEXT` | Sık yapılan form hataları |
| `image_url`, `thumbnail_url`, `animated_url` | `TEXT` | R2 CDN WebP ve 2 karelik Animated WebP adresleri |
| `frames_json` | `TEXT` | `[frame1_url, frame2_url]` (tıklayınca oynat / crossfade) |
| `visual_status` | `TEXT` | `pending`, `generated`, `verified` |
| `is_popular` | `INTEGER` | Öncelikli 30 temel hareket / popülerlik bayrağı (`0`/`1`) |
| `updated_at` | `TEXT` | ISO-8601 (offline delta sync için) |

### 3.2 `muscles` (İnteraktif İnsan Vücudu Kas Haritası)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `TEXT PK` | Detaylı anatomik alt kas (ör. `lateral_deltoid`, `upper_chest`, `long_head_triceps`) |
| `name_tr`, `name_en` | `TEXT` | Türkçe ve İngilizce kas adı |
| `scientific_name` | `TEXT` | Bilimsel / Latince adı (ör. *Musculus Deltoideus*) |
| `parent_group` | `TEXT` | `chest`, `shoulders`, `back`, `arms`, `legs`, `core` |
| `body_part` | `TEXT` | `upper`, `lower`, `core` |
| `anatomy_view` | `TEXT` | Vücut haritası görünümü (`front`, `back`, `both`) |
| `svg_region_id` | `TEXT` | Etkileşimli anatomik SVG bölge eşleştirme kimliği |
| `function_tr`, `function_en` | `TEXT` | Kasın biyomekanik görevi |
| `recommended_weekly_sets_min` / `max` | `INTEGER` | Haftalık önerilen hacim (set) |
| `optimal_rep_range` | `TEXT` | Kas lif tipine uygun tekrar aralığı |
| `recovery_hours` | `INTEGER` | Ortalama toparlanma süresi (saat) |
| `training_frequency_per_week` | `TEXT` | Haftalık ideal antrenman sıklığı (ör. `2-4`) |

### 3.3 `exercise_muscles` (Kas Uyarım & Yoğunluk Matrisi)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `exercise_id`, `muscle_id` | `TEXT PK/FK` | Bileşik anahtar |
| `role` | `TEXT` | `primary`, `secondary`, `stabilizer` |
| `activation_score` | `INTEGER` | **0–100** arası kas uyarım / yoğunluk skoru |
| `stimulation_level` | `TEXT` | `very_high`, `high`, `moderate`, `low` |
| `tension_profile` | `TEXT` | `lengthened`, `mid_range`, `shortened` |
| `note_tr`, `note_en` | `TEXT` | O hareketin ilgili kası nasıl uyardığına dair teknik not |

### 3.4 `equipments` & `catalog_meta`
* **`equipments`:** `id`, `name_tr`, `name_en`, `icon_key`
* **`catalog_meta`:** `key`, `value` (`catalog_version`, `last_updated_at`)

---

## 4. REST API Sözleşmesi (`/api/v1`)

| Method | Endpoint | Açıklama |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Workers + D1 sağlık kontrolü |
| `GET` | `/api/v1/meta` | Katalog versiyonu, toplam egzersiz, kas ve görsel istatistikleri |
| `GET` | `/api/v1/exercises` | Arama & çoklu filtre (`lang`, `q`, `muscle`, `equipment`, `category`, `level`, `mechanic`, `tracking_type`, `laterality`, `min_activation`, `popular`, `has_visual`, `page`, `limit`) |
| `GET` | `/api/v1/exercises/:id` | Tekil egzersiz detayları, tüm kas uyarım skorları, talimatlar ve `media` |
| `GET` | `/api/v1/exercises/:id/alternatives` | Aynı birincil kası yüksek `activation_score` ile hedefleyen alternatif hareketler |
| `GET` | `/api/v1/exercises/sync?since=...` | Mobil & Web/PWA offline önbellek için delta senkronizasyon |
| `GET` | `/api/v1/muscles` | İnteraktif insan vücudu haritası için tüm anatomik alt kas listesi |
| `GET` | `/api/v1/muscles/:id` | Seçilen kasın anatomisi, hacim/toparlanma rehberi ve **`activation_score DESC`** sıralı egzersizleri |
| `GET` | `/api/v1/filters` | Tüm ekipman, kas grubu, kategori, seviye ve takip tipleri (TR/EN + adetlerle) |
| `GET` | `/api/v1/docs` | İnteraktif OpenAPI 3.1 + Scalar dokümantasyonu |
| `POST/PUT/DELETE` | `/api/v1/admin/exercises` | `X-API-Key` korumalı egzersiz & görsel yönetim uçları |

---

## 5. Görsel & "Tıklayınca Oynat" Medya Akışı

1. Her egzersiz `16:9` iki aşamalı (Başlangıç + Tepe/Bitiş) **Strenly Uzaylı Maskot** olarak üretilir (`assets/visuals/<slug>.jpg`).
2. Otomasyon script'i (`scripts/sync-visuals.ts`) her görselden 4 optimize çıktı üretir:
   - `visuals/<slug>.webp` — 16:9 detay önizleme (~50–80 KB)
   - `visuals/thumbs/<slug>.webp` — 1. kare statik liste thumbnail'ı (~15–25 KB)
   - `visuals/frames/<slug>-1.webp` & `-2.webp` — Hizalanmış 2 ayrı kare
   - `visuals/anim/<slug>.webp` — 900ms döngülü **Animated WebP** (tıklayınca oynar, tekrar tıklayınca durur)

---

## 6. Gelecek Modül Yol Haritası (Kırılmasız Genişleme)

Bu bağımsız Egzersiz API'si oturduktan sonra aynı ekosistem üzerine şu katmanlar eklenecektir:
1. **Mobile-First + Web/PWA İstemci:** İnteraktif tıklanabilir anatomik kas haritası (ön/arka SVG) + Egzersiz Kütüphanesi (tıklayınca oynayan maskot kartları).
2. **Workout Tracker Modülü:** Antrenman şablonları, canlı set/tekrar/ağırlık/RPE kaydı (`tracking_type` ile doğrudan uyumlu), dinlenme sayacı, PR takibi ve haftalık kas hacmi grafiği (`recommended_weekly_sets` ile kıyaslamalı).
3. **Body Measurement Tracker Modülü:** Kilo, yağ oranı, kol/göğüs/bel/bacak çevre ölçümleri ve zaman serisi ilerleme grafikleri.
4. **Pedometer & Aktivite Modülü:** Günlük adım hedefi, mesafe, MET bazlı tahmini kalori hesabı ve seri (streak) takibi.
