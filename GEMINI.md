# GEMINI.md — Strenly Proje Anayasası

Bu dosya, **Strenly** (Mobile-First Fitness Ekosistemi: Özel Egzersiz API'si, İnteraktif Kas Haritası, Workout Tracker, Vücut Ölçüm Takibi ve Pedometer) deposunda çalışan **tüm AI modelleri ve geliştiriciler** için bağlayıcı anayasadır. Burada belirtilen kurallar aksi kullanıcı tarafından açıkça onaylanmadıkça ihlal edilemez.

---

## 1. Platform Stratejisi: Mobile-First + Tarayıcı Uyumlu

1. **Asıl Deneyim Mobildir (Mobile-First):**
   - Tüm arayüz, bilgi hiyerarşisi ve API yanıt boyutları öncelikle **mobil ekranlara (`375px` – `430px`)** göre tasarlanır.
   - Dokunma hedefleri minimum **44×44 px**, tek elle kullanım (thumb-zone) ergonomisi, alt navigasyon çubuğu (bottom nav) ve düşük gecikmeli offline-first davranış esastır.
2. **Tarayıcı (Web / PWA) Desteği Zorunludur:**
   - Uygulama yalnızca native/mobil değil, masaüstü ve mobil tarayıcılarda da (`375px` → `1440px+`) yatay taşma olmadan temiz ve akıcı çalışır.
   - API, hem mobil istemcilerden hem de tarayıcıdan (CORS + `ETag` + `Cache-Control`) sıfır sürtünmeyle tüketilecek şekilde tasarlanır.
3. **Aşamalı Ekosistem Disiplini:**
   - Mevcut fazda bu depo **yalnızca bağımsız Egzersiz API'si (Standalone Exercise API)** olarak kurulur; ancak şema ve modül sınırları ileride eklenecek **Workout Tracker**, **Body Measurement Tracker**, **Pedometer** ve **İnteraktif Kas Haritası** modüllerini kırılma olmadan (zero breaking change) karşılayacak biçimde tasarlanır.

---

## 2. Tasarım, Marka & Görsel Kimlik Kuralları ("Strenly Dark-Lime")

1. **Resmi Marka Karakteri — Strenly Uzaylı Maskot (Seçenek B):**
   - Tüm egzersiz görsellerinde **Strenly Uzaylı Maskot** kullanılır: koyu antrasit atletik silüet (`#1E232A` – `#2A313C`), parlayan elektrik lime badem gözler (`#B6FF2E`), insan yüzü/burnu/ağzı yok.
   - Arka plan mat koyu obsidyen (`#0E1116`), birincil hedef kas **Elektrik Lime (`#B6FF2E`)**, yardımcı (sinerjist) kas **Yumuşak Zeytin-Lime (`#4D7C0F`)**.
   - Görsellerde **ok işareti (aşağı/yukarı/kavisli ok), metin, numara, filigran, çerçeve veya ayırıcı çizgi kesinlikle YASAKTIR** — yalnızca 2 aşamalı hareket (Başlangıç → Tepe/Bitiş) gösterilir.
   - İlk sürümde (v1) tüm katalogda tek sabit maskot kullanılır; API `media` yapısı ileride opsiyonel avatar varyantlarına (`avatar=default | feminine`) açık bırakılır.
2. **AI Klişesi ve Emoji Yasağı:**
   - Arayüz bileşenlerinde (buton, sekme, başlık, tablo, rozet) **emoji kullanımı yasaktır**; tüm ikonlar tutarlı SVG ikon setlerinden (ör. Lucide) gelir.
   - Aşırı neon glow fırtınaları, ucuz gökkuşağı gradient arka planlar ve okunabilirliği bozan cam/blur efektleri kullanılmaz.
3. **Kontrast ve Erişilebilirlik (WCAG AA Zorunluluğu):**
   - Gövde metinleri ve etkileşimli etiketlerde minimum **WCAG AA >= 4.5:1**, büyük başlıklar ve UI kenarlıklarında **>= 3.0:1** kontrast zorunludur.
   - Elektrik lime (`#B6FF2E`) üzerinde metin yazılacaksa mutlaka yüksek kontrastlı koyu antrasit (`#0E1116`) metin rengi kullanılır; beyaz metin lime zemin üstüne ASLA yazılmaz.
4. **Ticari Lisansı Ücretsiz Fontlar (SIL OFL 1.1):**
   - Başlıklar **Space Grotesk** veya **Plus Jakarta Sans**, arayüz metni **Inter**, sayısal alanlar (ağırlık, tekrar, set, dinlenme sayacı, adım sayısı, vücut ölçüleri, uyarım skoru) **JetBrains Mono** + `font-variant-numeric: tabular-nums`.
5. **Çift Dilli Mimari (`tr-TR` + `en-US`):**
   - API ve istemci tarafında sabit tek-dil bağımlılığı kurulmaz; tüm egzersiz, kas, ekipman, talimat ve ipuçları **TR + EN** destekler.

---

## 3. Sıfır Sahte Veri Kuralı (Zero Fake Data Policy)

1. **Sahte Veriyi Gerçek Gibi Gösterme YASAKTIR:**
   - Veritabanına (Cloudflare D1) veya API'ye henüz bağlanmamış hiçbir ekran, egzersiz kartı, kas uyarım skoru, antrenman geçmişi, adım sayacı veya ölçüm grafiği **hardcoded/uydurma veriyi canlı veri gibi gösteremez**.
2. **Ghost Loader / Skeleton Placeholder Zorunluluğu:**
   - Henüz üretilmemiş görseller (`visual_status = "pending"`) veya bağlanmamış modüller dürüst durum etiketi / temiz **Skeleton Placeholder** ile gösterilir ve `HANDOFF.md` altına kaydedilir.
3. **İzinli İstisna:**
   - Yalnızca `tests/` altındaki birim/entegrasyon test fixture'ları üretim koduna sızmadığı sürece serbesttir.

---

## 4. Maliyet, Performans & Veri Güvenliği Sınırları

1. **0 \$ Maliyet Disiplini (Cloudflare Free Tier):**
   - Altyapı **Cloudflare Workers** (100K istek/gün, sıfır cold start), **Cloudflare D1** (5 GB SQLite, 5M okuma/gün) ve **Cloudflare R2** (10 GB depolama, 0 \$ egress) limitleri içinde kalacak şekilde optimize edilir.
   - Mobil ve tarayıcı istemcileri için **offline delta sync** (`/api/v1/exercises/sync?since=...`) ve güçlü HTTP önbellekleme (`ETag`, `Cache-Control`) zorunludur.
   - Görseller R2'ye yalnızca optimize edilmiş **WebP** (statik kare, thumbnail ve tıklayınca oynayan 2 karelik **Animated WebP**) olarak yüklenir.
2. **API Güvenliği & Sağlık Verisi Gizliliği:**
   - Admin/yazma endpoint'leri `X-API-Key` (Cloudflare Secret) olmadan dışarı açılmaz; `.env`, secret veya API anahtarları asla Git'e commit edilmez.
   - Tüm query/body girdileri **Zod** ile doğrulanır; SQL sorgularında yalnızca parametreli (prepared) ifadeler kullanılır.
   - İleride eklenecek kullanıcı sağlık verileri (vücut ölçümleri, kilo, adım sayısı, antrenman geçmişi) KVKK/GDPR ilkelerine uygun şekilde minimum veri ve şifreli aktarım prensibiyle tasarlanır.
3. **Kalite Kapısı:**
   - Kod yazılan her aşamada `typecheck`, `lint` ve `test` (Vitest) kontrolleri yeşil geçmeden görev tamamlandı sayılmaz.
