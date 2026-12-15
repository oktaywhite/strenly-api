# RULES.md — Strenly Mühendislik, API, Mobile-First & Görsel Kuralları

Bu dosya, `GEMINI.md` anayasasının teknik ve operasyonel uygulama kurallarını tanımlar.

---

## 1. Backend & API Kodlama Kuralları (TypeScript + Hono + Cloudflare D1)

1. **Strict TypeScript:** `strict: true`, `noUncheckedIndexedAccess: true`. `any` kullanımı yasaktır; bilinmeyen dış veriler `unknown` + **Zod** şemasıyla doğrulanır.
2. **Katmanlı Modüler Yapı:** Her domain modülü (`exercises`, `muscles`, `filters`, `admin` ve ileride `workouts`, `measurements`, `pedometer`) kendi klasöründe şu ayrımı korur:
   - `schemas.ts` — Zod girdi/çıktı şemaları
   - `repository.ts` — Yalnızca parametreli D1 SQL sorguları (iş mantığı içermez)
   - `service.ts` — İş kuralları, dil çözümü (`tr`/`en`/`all`), alternatif motoru, cache anahtarları
   - `routes.ts` — Hono router tanımları ve HTTP yanıt eşlemesi
3. **Standart API Yanıt Zarfı (Envelope):**
   - Başarılı liste yanıtı: `{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 120, "total_pages": 6, "catalog_version": "..." } }`
   - Başarılı tekil yanıt: `{ "data": { ... }, "meta": { "catalog_version": "..." } }`
   - Hata yanıtı: `{ "error": { "code": "EXERCISE_NOT_FOUND", "message": "...", "details": ... } }`
4. **D1 SQL & Performans Kuralları:**
   - N+1 sorgu yasaktır; liste sorgularında kas ilişkileri tek toplu sorgu veya JSON aggregation ile çekilir.
   - Tüm filtre sütunları (`equipment_id`, `category`, `level`, `is_popular`, `exercise_muscles(muscle_id, activation_score DESC)`) indekslenir.
   - Salt okunur katalog endpoint'leri (`GET /exercises`, `GET /muscles`, `GET /filters`) uygun `Cache-Control` ve `ETag` başlıkları döner.
5. **Çift Dil (`lang`) Kuralı:**
   - Varsayılan `lang=tr`; desteklenen değerler `tr`, `en`, `all`.
   - Türkçe çevirisi henüz tamamlanmamış bir alt alan varsa `null` veya boş string döndürmek yerine güvenli biçimde İngilizce fallback + `translation_status` bilgisi sunulur (sahte/bozuk çeviri yazılmaz).

---

## 2. Mobile-First & Tarayıcı (Web/PWA) Kuralları

1. **Responsive Breakpoint Önceliği:** CSS ve layout her zaman **mobil tabanlı** yazılır (`375px` varsayılan), tablet (`768px`) ve masaüstü tarayıcı (`1024px`, `1280px+`) için kademeli genişletilir (`min-width`).
2. **Etkileşim & Dokunma Kuralları:**
   - Tüm tıklanabilir öğeler (egzersiz kartı, kas haritası bölgesi, set/tekrar girişi, timer kontrolü) minimum **44×44 px** dokunma alanına sahiptir.
   - Egzersiz animasyonları **varsayılan olarak statik** (`thumbnail_url`) yüklenir; kullanıcı **dokunduğunda/tıkladığında** 2 karelik `animated_url` (Animated WebP) oynar, tekrar dokununca durur (pil, veri ve dikkati korur).
3. **Offline-First & Düşük Veri Tüketimi:**
   - İstemci ilk açılışta `/api/v1/meta` ile `catalog_version` kontrolü yapar; sürüm değişmediyse yerel önbellekten (IndexedDB / SQLite) okur.
   - Sürüm değiştiyse yalnızca `/api/v1/exercises/sync?since=<timestamp>` ile delta güncelleme çeker.
4. **Tarayıcı Uyumluluğu & CORS:**
   - API, izin verilen Web/PWA origin'leri ve lokal geliştirme portları için temiz CORS başlıkları sunar.
   - Klavye erişilebilirliği (`Tab`, `Enter`, `Escape`, `focus-visible`) tarayıcı kullanıcıları için eksiksiz uygulanır.

---

## 3. Strenly Egzersiz Görsel Üretim Kuralları (Kilitli Stil)

Her yeni egzersiz görseli şu kurallara %100 uymak zorundadır:

1. **Dosya Adlandırma:** Kök dizindeki `assets/visuals/<slug>.jpg` (ham kaynak) ve R2 için optimize `assets/visuals/webp/<slug>.webp`, `thumbs/<slug>.webp`, `anim/<slug>.webp`, `frames/<slug>-1.webp`, `frames/<slug>-2.webp`.
2. **Referans Stil Kilidi:** `assets/visuals/horizontal-leg-press.jpg` görseli görsel tutarlılık çıpasıdır.
3. **Renk & Kompozisyon Kuralları:**
   - Oran: `16:9` yatay, solda **Başlangıç** sağda **Tepe/Bitiş** pozisyonu.
   - Arka plan: Kesintisiz mat koyu obsidyen `#0E1116`.
   - Karakter: **Strenly Uzaylı Maskot** — koyu antrasit atletik vücut (`#1E232A` – `#2A313C`), parlayan elektrik lime badem gözler (`#B6FF2E`), koyu şort ve koyu antrenman ayakkabısı, yüzsüz/burunsuz/ağızsız.
   - Ekipman: Minimalist mat koyu metal/gunmetal (`#252B34`) — figürle yarışmaz.
   - Kas Vurgusu: Birincil kas `#B6FF2E` (Elektrik Lime), yardımcı kas `#4D7C0F` (Yumuşak Zeytin-Lime), diğer tüm kaslar koyu antrasit.
   - **Tek Taraflı (Unilateral) Hareket Kuralı:** Cable Lateral Raise, Single-Arm Row vb. tek taraflı hareketlerde **yalnızca aktif çalışan tarafın** kası vurgulanır; pasif taraf tamamen koyu gri kalır.
   - **Yasaklar:** Ok işareti (yön oku dahil), metin, numara, rozet, çerçeve, orta çizgi ve filigran kesinlikle yasaktır.
4. **Animasyon Pipeline Kuralı:**
   - `16:9` iki aşamalı görsel, makine/zemin hizalaması korunarak 2 kareye (`frame-1`, `frame-2`) ayrılır ve `900ms` aralıklı **Animated WebP** olarak paketlenir.

---

## 4. Güvenlik & Kalite Kuralları

1. `.env`, Cloudflare API token veya admin secret'ları asla repoya eklenmez (`.gitignore` zorunlu).
2. Admin endpoint'leri (`POST/PUT/DELETE /api/v1/admin/*`) constant-time `X-API-Key` doğrulaması gerektirir.
3. Her yeni endpoint için en az 1 mutlu yol (200) ve 1 hata/sınır durumu (400/404) Vitest entegrasyon testi yazılır.
