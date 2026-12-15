# AGENTS.md — Strenly AI Oturum ve Geliştirme Protokolü

Bu protokol, `strenly` çalışma alanında görev alan **her AI ajanı / modeli** için zorunlu çalışma akışını belirler.

---

## 1. Zorunlu Oturum Başlangıç Protokolü (Her Yeni Oturumda)

Herhangi bir dosya oluşturmadan, kod yazmadan veya teknik karar vermeden **ÖNCE** aşağıdaki dosyaları **tam bu sırayla** oku:

1. **`HANDOFF.md`** — Projenin güncel durumu, üretilen/kalan egzersiz görselleri (6/30 takip tablosu), aktif zamanlayıcı/kota durumu, kilitli kararlar ve sıradaki öncelikli görev.
2. **`AGENTS.md`** — Oturum protokolü, doğrulama disiplini ve bağlam hijyeni kuralları.
3. **`GEMINI.md`** — Proje anayasası (Mobile-First + Tarayıcı, Dark-Lime Uzaylı Maskot stili, WCAG AA, 0 \$ maliyet ve Sıfır Sahte Veri kuralları).
4. **`ARCHITECTURE.md`** & **`RULES.md`** — Sistem mimarisi, veritabanı şeması, API sözleşmeleri ve kodlama/görsel kuralları.

> **Kurulu Agent Skill Referansları (`.agents/skills/` — 31 Skill):**
> - **UI / Mobil-First / Tasarım / Marka işlerinde:** `.agents/skills/ui-ux-pro-max/SKILL.md`, `design-system/SKILL.md`, `design/SKILL.md`, `ui-styling/SKILL.md`, `brand/SKILL.md`
> - **Çoklu Dil (TR/EN) işlerinde:** `.agents/skills/multilingual/SKILL.md`
> - **API Güvenliği / DevSecOps / Cloud işlerinde:** `.agents/skills/api-security-automation/SKILL.md`, `devsecops/SKILL.md`, `cloud-security-automation/SKILL.md`, `cybersecurity-partner/SKILL.md`
> - **Prompt & Görsel Üretim Optimizasyonunda:** `.agents/skills/prompt-enhancement/SKILL.md`

---

## 2. Çalışma Disiplini & Doğrulama Kuralları

1. **Kilitli Kararları Tekrar Sorma:** `HANDOFF.md` → `Decisions Locked` içinde onaylanmış kararları (Hono + TS, Cloudflare Workers + D1 + R2, TR+EN, Mobile-First + Tarayıcı, Seçenek B Uzaylı Maskot, oksuz 2 aşamalı görsel + Animated WebP, interaktif kas haritası + uyarım skoru) yeniden sorgulama; doğrudan uygula.
2. **Kullanıcı Kapsam Sınırına Sadakat:** Kullanıcı "şimdilik sadece X yap, başka şeye dokunma" dediğinde kapsam dışına taşma.
3. **Sıfır Sahte Veri Denetimi:** Backend/D1 bağlı olmayan hiçbir UI veya API yanıtında sahte veri üretme; placeholder/pending durumunu dürüstçe işaretle ve `HANDOFF.md` altına yaz.
4. **Görsel Tutarlılık Kontrolü:** Üretilen her yeni egzersiz görselini `read_file` ile görsel olarak incele (uzaylı maskot tutarlılığı, koyu `#0E1116` zemin, elektrik lime `#B6FF2E` birincil kas, sıfır ok/metin, tek taraflı hareketlerde yalnızca çalışan taraf vurgusu).
5. **Değişiklik Sonrası Doğrulama:** API/kod yazılan her oturumda `npm run typecheck`, `npm run lint` ve `npm test` (Vitest) çalıştırılmadan görev tamamlandı sayılmaz.
6. **Manuel Test & Görsel Önizleme Bildirimi:** Kullanıcının görsel incelemesi gereken yeni bir görsel paketi, OpenAPI dokümantasyonu veya tarayıcı/mobil önizleme kilometre taşına ulaşıldığında kullanıcıya **mutlaka haber ver ve nasıl açıp test edeceğini kısaca tarif et**.

---

## 3. Zorunlu Oturum Bitiş Protokolü

Her anlamlı görev, görsel partisi, kilometre taşı veya oturum bitiminde aşağıdaki adımları uygula:

1. **`HANDOFF.md` Güncellemesi (Zorunlu):**
   - `Current State` tablosunu gerçek duruma göre güncelle.
   - `Visual Asset Progress Tracker` listesinde yeni üretilen görselleri `[x]` olarak işaretle.
   - Yeni bilinen sorunları/kotaları `Known Issues / Blockers` altına yaz; çözülenleri kaldır.
   - `Next Up` listesini bir sonraki oturumun tam kalacağı yerden başlaması için güncelle.
   - `Session Log` bölümüne tarih (`YYYY-MM-DD`), yapılan iş özeti ve doğrulama sonucunu ekle.
2. **Git Commit (Repo başlatıldığında):**
   - Doğrulamalar yeşil geçtikten sonra değişen dosyalar + güncel `HANDOFF.md` net bir conventional commit mesajıyla (`feat(api): ...`, `assets(visuals): ...`, `docs(handoff): ...`) commit edilir.

---

## 4. Context Hygiene (Bağlam Hijyeni) Kuralı

Model performansının düşmesini önlemek için şu durumlarda kullanıcıyı **proaktif olarak uyar**:

- **Katman Değişimi:** Farklı bir mühendislik katmanına geçilirken (ör. Görsel Üretim → Bağımsız API Kurulumu → Web/Mobil İstemci).
- **Uzun Sohbet:** Çok sayıda görsel üretim/hata ayıklama turu biriktiğinde.
- **Önerilecek Aksiyon:** Önce `HANDOFF.md` dosyasını güncelle, ardından kullanıcıya **`/compact`** komutunu kullanmasını veya **yeni bir sohbet açıp `"HANDOFF.md dosyasını oku ve Next Up'tan devam et"`** demesini öner.
