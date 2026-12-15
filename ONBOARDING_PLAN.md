# ONBOARDING_PLAN.md — Strenly İlk Kayıt & Kişiselleştirme Akışı

Bu doküman, kullanıcının **Strenly**'ye ilk kez kayıt/giriş yaptığında karşılaşacağı **Mobile-First + Tarayıcı uyumlu**, **Strenly Uzaylı Maskot** rehberliğindeki adım adım kişiselleştirme (onboarding) akışını tanımlar.

---

## 1. UX İlkeleri (Mobile-First + Maskot Rehberliği)

* **Tek Ekran = Tek Net Soru:** Uzun form duvarları yerine her adımda 1 odak sorusu, üstte elektrik lime (`#B6FF2E`) ilerleme çubuğu, büyük dokunma hedefleri (`>= 48px` kartlar) ve alt başparmak bölgesinde (thumb-zone) sabit **Devam Et** butonu.
* **Her Soru Gerçek Bir Özelliği Besler:** Hiçbir soru boşuna sorulmaz; her yanıt doğrudan Egzersiz API filtrelerini, Pedometer hedefini, Workout Tracker rutinini, hatırlatıcıları veya yıllık **Strenly Wrapped** analizini besler.
* **Strenly Uzaylı Maskot Etkileşimi:** Ekranın üst kısmında koyu antrasit + elektrik lime **Strenly Uzaylı Maskot** kullanıcının adımına göre 4 farklı duruşla eşlik eder (`mascot-wave`, `mascot-think`, `mascot-clock`, `mascot-flex`) ve kısa, samimi, emojisiz rehberlik metinleri sunar.
* **Sürtünmesiz Akış & Atlanabilir Hassas Adımlar:** Vücut ölçüleri/kilo, odak kaslar ve bildirim izni adımlarında dürüst **"Şimdilik Atla"** seçeneği bulunur; kullanıcı yarım bırakırsa `onboarding_step` kaydedilir ve kaldığı yerden devam eder.

---

## 2. 10 Adımlı Onboarding Akışı

| Adım | Ekran / Soru | Maskot Duruşu | Kaydedilen Alanlar | Uygulamada Neyi Kişiselleştirir? |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Karşılama, Dil & Birim** (`TR`/`EN`, `kg/cm` veya `lb/in`) | `mascot-wave` | `preferred_lang`, `unit_weight`, `unit_length` | Tüm uygulama dili, Egzersiz API `lang` parametresi ve ağırlık/ölçü birimleri |
| **2** | **Ana Hedefin Ne?** (Kas Kazanma / Yağ Yakımı / Güç Artışı / Kondisyon & Sağlık / Form Koruma) | `mascot-think` | `primary_goal` | Önerilen tekrar aralığı, başlangıç antrenman şablonu ve Wrapped kıyaslamaları |
| **3** | **Spor Geçmişin Nasıl?** (İlk kez başlıyorum / 0–6 ay / 6 ay – 2 yıl / 2+ yıl ileri seviye) | `mascot-think` | `experience_level` | Egzersiz API `level` filtresi, haftalık kas set hedefi ve başlangıç zorluğu |
| **4** | **Günlük Hareketliliğin Nasıl?** (Masa başı / Hafif aktif / Orta aktif / Çok aktif) | `mascot-think` | `activity_level` | **Pedometer** günlük adım hedefi (`6.000` / `8.000` / `10.000`+) ve tahmini kalori (TDEE) hesabı |
| **5** | **Nerede ve Hangi Ekipmanla Çalışıyorsun?** (Spor Salonu / Evde Dumbbell+Bench / Sadece Vücut Ağırlığı / Özel Ekipman Seçimi) | `mascot-think` | `training_location`, `available_equipments` | Egzersiz API `equipment` varsayılan filtresi ve ekipmana uygun alternatif hareket motoru |
| **6** | **Haftada Kaç Gün & Kaç Dakika?** (2–7 gün, gün seçici Pzt–Paz, ortalama süre: 30 / 45 / 60 / 90 dk) | `mascot-clock` | `weekly_workout_goal`, `preferred_workout_days`, `session_duration_minutes` | Haftalık **Streak** hedefi, antrenman takvimi ve program önerisi |
| **7** | **Hangi Saat Diliminde Spor Yapıyorsun & Hatırlatıcı?** (Sabah / Öğlen / Akşam / Gece + Antrenman & Günlük Adım Hatırlatıcısı aç/kapa + saat seçimi) | `mascot-clock` | `preferred_workout_time_slot`, `timezone`, `user_reminders` | Push/Web bildirim zamanlaması (ör. spordan 30 dk önce ve akşam adım hedefi uyarısı) |
| **8** | **Temel Vücut Bilgileri** *(Atlanabilir)* (Cinsiyet/Anatomi tercihi, doğum tarihi, boy, mevcut kilo, hedef kilo) | `mascot-think` | `gender`, `birth_date`, `height_cm`, `target_weight_kg` + ilk `body_weight_logs` kaydı | BMR/kalori hesabı, adım uzunluğu, Size Tracker başlangıç noktası, vücut haritası silüeti |
| **9** | **Odak Bölgeler & Hassasiyet** *(Atlanabilir)* (Mini tıklanabilir kas seçimi: Göğüs, Sırt, Omuz, Kol, Bacak, Kalça, Karın + opsiyonel bel/diz/omuz hassasiyet bayrakları) | `mascot-think` | `focus_muscles`, `injury_flags` | İnteraktif kas haritası öncelik vurgusu ve hassas bölgeler için güvenli hareket uyarısı |
| **10** | **Strenly Planın Hazır! (Özet Kartı)** | `mascot-flex` | `onboarding_completed_at` | Kullanıcının cevaplarından hesaplanan günlük adım hedefi, haftalık gün planı ve ilk önerilen rutin özetlenir → **"Başla"** |

---

## 3. Hatırlatıcı Sistemi (`user_reminders`)

Onboarding Adım 7'de kullanıcı onay verirse 3 tip akıllı hatırlatıcı tek ekrandan yönetilebilir:
1. **Antrenman Hatırlatıcısı:** Seçilen günlerde (`preferred_workout_days`), seçilen saatten 30 dk önce nazik bildirim.
2. **Günlük Adım Hatırlatıcısı:** Ör. saat `20:00`'de günlük adım hedefi henüz tamamlanmadıysa kalan adım sayısını hatırlatır.
3. **Haftalık Ölçüm Hatırlatıcısı (Opsiyonel):** Pazar sabahı kilo/ölçüm kaydı için tek haftalık hatırlatma.

> **Tarayıcı (Web/PWA) + Mobil Uyumu:** Mobil uygulamada yerel bildirim (Local Notifications) + Push, tarayıcıda ise Web Push API (izin verilirse) ve uygulama içi bildirim merkezi kullanılır.

---

## 4. Maskot Görsel Varlıkları (Onboarding Seti — 4 Poz)

Egzersiz kütüphanesiyle %100 aynı **Strenly Dark-Lime Uzaylı Maskot** kimliğinde, ileride UI fazına geçildiğinde üretilecek 4 hafif WebP/PNG maskot varlığı:
- `assets/mascot/mascot-wave.webp` — Karşılama & selamlama
- `assets/mascot/mascot-think.webp` — Soru ekranları (dinleyen/analiz eden poz)
- `assets/mascot/mascot-clock.webp` — Saat dilimi & hatırlatıcı ekranı
- `assets/mascot/mascot-flex.webp` — Onboarding tamamlandı / PR kutlama ekranı
