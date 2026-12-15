# DATABASE_PLAN.md — Strenly Veritabanı Mimarisi & Yıllık Wrapped Planı

Bu doküman, **Strenly** ekosistemindeki **kullanıcı verileri, antrenman kayıtları, interaktif kas hacmi, vücut ölçümleri (Size Tracker), adım sayar (Pedometer)** ve **Spotify Wrapped tarzı Yıllık Recap (Strenly Wrapped)** altyapısı için en performanslı, **0 \$ maliyetli** veritabanı seçimini ve eksiksiz tablo tasarımını tanımlar.

---

## 1. Ücretsiz & Yüksek Performanslı Veritabanı Karşılaştırması

| Seçenek | Motor | Ücretsiz Limit | Güçlü Yönü | Zayıf Yönü | Strenly Kararı |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Supabase** ⭐ | PostgreSQL 15+ | 500 MB DB, 50K MAU Auth, 1 GB Storage | Hazır Auth (Google/Apple/Email), **Row Level Security (RLS)**, güçlü SQL (`JSONB`, Window Functions — Wrapped için ideal) | 7 gün hiç trafik olmazsa proje duraklatılır (aktif app'te veya günlük health ping ile sorun olmaz) | **Kullanıcı DB + Auth için Birincil Seçim** |
| **Neon** | Serverless PostgreSQL | 500 MB DB, 100 CU-saat/ay | Otomatik scale-to-zero (duraklatma/pause yok, ~300–500ms uyanma), branching | Dahili Auth/Storage yok (ayrı servis gerekir) | Supabase alternatifi |
| **Cloudflare D1** ⭐ | Edge SQLite | 5 GB DB, 5M okuma/gün | **Sıfır cold start**, asla duraklamaz, Workers ile aynı edge'de (<5ms) | Auth ve RLS yok; ağır analitik sorgular Postgres kadar esnek değil | **Egzersiz Kataloğu API'si için Birincil Seçim** |
| **Turso** | Edge libSQL (SQLite) | 5 GB, 500M okuma/ay | Çok hızlı edge okuma | Auth/RLS yok | D1 varken gereksiz |
| **MySQL (TiDB/Aiven)** | MySQL | Sınırlı free tier (PlanetScale free kapandı) | Klasik ilişkisel yapı | `JSONB`, analitik Window sorguları ve ücretsiz Auth/RLS ekosistemi PostgreSQL kadar güçlü değil | **Önerilmez** |

### Önerilen Altın Hibrit Mimari (0 \$ Maliyet — Maksimum Performans)
1. **Egzersiz Kataloğu, Anatomik Kas Haritası & Görseller:** **Cloudflare Workers + D1 + R2**
   - Herkese açık, ağırlıklı okuma (read-heavy), 0 cold start, 5M okuma/gün, 0 \$ görsel trafiği.
2. **Kullanıcı Verileri, Auth, Workout, Ölçümler, Pedometer & Yıllık Wrapped:** **Supabase (PostgreSQL + Supabase Auth + RLS)**
   - **Neden MySQL yerine PostgreSQL (Supabase)?**
     - **Güvenlik (RLS):** Sağlık/vücut ölçümü ve antrenman verilerinde her satır `user_id = auth.uid()` politikasıyla veritabanı seviyesinde korunur.
     - **Yıllık Wrapped Gücü:** `DATE_TRUNC`, `LAG/LEAD`, `PERCENT_RANK`, `JSONB` ve zaman serisi indeksleri sayesinde yıl sonu özetleri tek sorguda milisaniyeler içinde çıkar.
     - **Auth + Mobil/Tarayıcı Uyumu:** Tek SDK ile hem mobil uygulamada hem tarayıcıda (Web/PWA) Google/Apple/Email girişi hazır gelir.

> [!TIP]
> **500 MB Supabase Free Kotası Ne Kadar Yeter?**
> Ortalama bir aktif kullanıcının 1 yıllık tüm antrenman setleri, ölçümleri ve günlük adım kayıtları yalnızca **~150–250 KB** yer kaplar. Yani 500 MB ücretsiz PostgreSQL kotası rahatlıkla **1.500 – 2.500 aktif yıllık kullanıcıyı** 0 \$ maliyetle taşır.

---

## 2. Veritabanı Tablo Tasarımı (6 Ana Modül — 16 Tablo)

> **Not:** Tüm tablolar `UUID` birincil anahtar, `TIMESTAMPTZ` (UTC zaman damgası), `deleted_at` (mobil offline sync için soft-delete) ve `updated_at` standartlarını izler. Egzersiz kimlikleri (`exercise_id`) Cloudflare D1 Egzersiz API'sindeki okunaklı slug'lara (`cable-lateral-raise`, `barbell-bench-press`) bağlanır.

---

### Modül 1 — Kullanıcı, Profil, Onboarding & Hatırlatıcılar (3 Tablo)

#### 1.1 `profiles` (`auth.users.id` ile 1-1 ilişkili)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK FK` | `auth.users(id)` |
| `username` | `TEXT UNIQUE` | Kullanıcı adı |
| `display_name` | `TEXT` | Görünen ad |
| `avatar_url` | `TEXT` | Profil fotoğrafı veya maskot avatarı |
| `gender` | `TEXT` | `male`, `female`, `other`, `unspecified` (kalori/BMR & anatomi haritası tercihi) |
| `birth_date` | `DATE` | Yaş bazlı kalori & hedef hesapları için |
| `height_cm` | `NUMERIC(5,1)` | Boy (cm) — BMI & adım uzunluğu hesabı |
| `target_weight_kg` | `NUMERIC(5,2)` | Hedef kilo (opsiyonel) |
| `unit_weight` | `TEXT` | `kg` (varsayılan) \| `lb` |
| `unit_length` | `TEXT` | `cm` (varsayılan) \| `in` |
| `preferred_lang` | `TEXT` | `tr` \| `en` |
| `timezone` | `TEXT` | Ör. `Europe/Istanbul` (**Kritik:** Streak, günlük adım sıfırlaması, hatırlatıcı ve Wrapped "en aktif saat" hesabı için) |
| `primary_goal` | `TEXT` | `hypertrophy`, `fat_loss`, `strength`, `general_fitness`, `maintenance` |
| `experience_level` | `TEXT` | `never_trained`, `beginner`, `intermediate`, `advanced` |
| `activity_level` | `TEXT` | `sedentary`, `light`, `moderate`, `very_active` |
| `training_location` | `TEXT` | `commercial_gym`, `home_gym`, `bodyweight_only`, `custom` |
| `available_equipments_json` | `JSONB` | Kullanıcının erişebildiği ekipman ID listesi |
| `preferred_workout_days_json` | `JSONB` | Ör. `["mon","wed","fri","sat"]` |
| `session_duration_minutes` | `INTEGER` | Ortalama antrenman süresi (`30`, `45`, `60`, `90`) |
| `preferred_workout_time_slot` | `TEXT` | `morning`, `midday`, `evening`, `night` |
| `focus_muscles_json` | `JSONB` | Odaklanılmak istenen kas grupları |
| `injury_flags_json` | `JSONB` | Opsiyonel hassasiyetler (`lower_back`, `knee`, `shoulder` vb.) |
| `daily_step_goal` | `INTEGER` | Günlük adım hedefi (aktivite seviyesine göre otomatik hesaplanır, kullanıcı değiştirebilir) |
| `weekly_workout_goal` | `INTEGER` | Haftalık antrenman hedefi (varsayılan `4`) |
| `onboarding_step` | `SMALLINT` | Yarım kalan onboarding'i kaldığı yerden sürdürmek için (`1`–`10`) |
| `onboarding_completed_at` | `TIMESTAMPTZ` | Onboarding tamamlanma zamanı |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Zaman damgaları |

#### 1.2 `user_reminders` (Antrenman, Adım & Ölçüm Hatırlatıcıları)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Hatırlatıcı kimliği |
| `user_id` | `UUID FK` | Kullanıcı |
| `reminder_type` | `TEXT` | `workout`, `daily_steps`, `body_measurement` |
| `is_enabled` | `BOOLEAN` | Aktif/Pasif |
| `days_of_week_json` | `JSONB` | Ör. `["mon","wed","fri"]` veya her gün |
| `reminder_time_local` | `TIME` | Kullanıcının yerel saatine göre bildirim saati (ör. `18:30`) |
| `lead_minutes` | `SMALLINT` | Antrenmandan kaç dk önce uyaracağı (ör. `30`) |
| `updated_at` | `TIMESTAMPTZ` | Son güncelleme |

#### 1.3 `user_devices`
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Cihaz kaydı |
| `user_id` | `UUID FK` | Kullanıcı |
| `platform` | `TEXT` | `ios`, `android`, `web` |
| `push_token` | `TEXT` | Hatırlatma / seri bildirimi token'ı |
| `last_synced_at` | `TIMESTAMPTZ` | Offline delta sync zamanı |

---

### Modül 2 — Workout Tracker (6 Tablo)

#### 2.1 `workout_routines` (Antrenman Programları / Şablonlar)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Program kimliği |
| `user_id` | `UUID FK` | Sahibi |
| `name` | `TEXT` | Ör. `"Push Day A"`, `"Üst Vücut"` |
| `folder_name` | `TEXT` | Program klasörü (ör. `"PPL 6 Gün"`) |
| `color_tag` | `TEXT` | İsteğe bağlı etiket |
| `order_index` | `INTEGER` | Sıralama |
| `is_archived` | `BOOLEAN` | Arşivlendi mi |
| `created_at`, `updated_at`, `deleted_at` | `TIMESTAMPTZ` | Sync alanları |

#### 2.2 `routine_exercises` (Şablondaki Egzersizler)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Satır kimliği |
| `routine_id` | `UUID FK` | `workout_routines(id)` |
| `exercise_id` | `TEXT` | Egzersiz API slug'ı (ör. `barbell-bench-press`) veya `custom:<uuid>` |
| `order_index` | `INTEGER` | Egzersiz sırası |
| `superset_group_id` | `TEXT` | Süperset eşleştirmesi (opsiyonel) |
| `target_sets` | `INTEGER` | Hedef set sayısı |
| `target_rep_min`, `target_rep_max` | `INTEGER` | Hedef tekrar aralığı |
| `rest_seconds` | `INTEGER` | Varsayılan dinlenme süresi |
| `notes` | `TEXT` | Sabit hareket notu (ör. `"Koltuk ayarı 4"`) |

#### 2.3 `workout_sessions` (Tamamlanan Antrenmanlar)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Antrenman kimliği |
| `user_id` | `UUID FK` | Kullanıcı |
| `routine_id` | `UUID FK NULL` | Hangi şablondan başlatıldığı |
| `title` | `TEXT` | Antrenman başlığı |
| `started_at` | `TIMESTAMPTZ` | Başlangıç saati |
| `ended_at` | `TIMESTAMPTZ` | Bitiş saati |
| `duration_seconds` | `INTEGER` | Toplam süre (sn) |
| `total_volume_kg` | `NUMERIC(12,2)` | **Denormalize toplam tonaj** (grafikler & Wrapped için anlık okuma) |
| `total_sets` | `INTEGER` | Toplam tamamlanan set |
| `total_reps` | `INTEGER` | Toplam tekrar |
| `estimated_calories_kcal` | `INTEGER` | MET + süre + vücut ağırlığı tahmini kalori |
| `prs_count` | `INTEGER` | Bu antrenmanda kırılan PR sayısı |
| `mood_score` | `SMALLINT` | 1–5 antrenman hissi / enerji |
| `location_type` | `TEXT` | `gym`, `home`, `outdoor` |
| `notes` | `TEXT` | Antrenman günlüğü notu |
| `updated_at`, `deleted_at` | `TIMESTAMPTZ` | Offline sync & soft-delete |

#### 2.4 `workout_exercises` (Oturumdaki Egzersizler)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Oturum egzersiz kaydı |
| `session_id` | `UUID FK` | `workout_sessions(id)` |
| `user_id` | `UUID FK` | RLS ve hızlı sorgu için |
| `exercise_id` | `TEXT` | Egzersiz API slug'ı |
| `order_index` | `INTEGER` | Sıra |
| `superset_group_id` | `TEXT` | Süperset grubu |
| `notes` | `TEXT` | O güne özel not |

#### 2.5 `workout_sets` (Her Bir Set — En Detaylı Veri)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Set kimliği |
| `workout_exercise_id` | `UUID FK` | `workout_exercises(id)` |
| `session_id` | `UUID FK` | Hızlı oturum toplama için |
| `user_id` | `UUID FK` | RLS ve hızlı PR/Wrapped sorguları için |
| `exercise_id` | `TEXT` | Egzersiz slug'ı (indeksli!) |
| `set_index` | `SMALLINT` | 1, 2, 3... |
| `set_type` | `TEXT` | `normal`, `warmup`, `dropset`, `failure`, `amrap` |
| `weight_kg` | `NUMERIC(7,2)` | Ağırlık (her zaman kg normalize; UI `lb` ise çevirir) |
| `reps` | `INTEGER` | Tekrar sayısı |
| `duration_seconds` | `INTEGER` | Plank/kardiyo gibi süreli hareketler için |
| `distance_meters` | `NUMERIC(9,2)` | Mesafe bazlı hareketler için |
| `rpe` | `NUMERIC(3,1)` | Algılanan zorluk (6.0 – 10.0) |
| `rir` | `SMALLINT` | Yedekte kalan tekrar (0 – 5) |
| `estimated_1rm_kg` | `NUMERIC(7,2)` | Epley formülü (`weight * (1 + reps / 30)`) — **Wrapped güç artışı grafiği için** |
| `is_pr_weight` | `BOOLEAN` | Yeni ağırlık rekoru mu |
| `is_pr_1rm` | `BOOLEAN` | Yeni tahmini 1RM rekoru mu |
| `is_pr_volume` | `BOOLEAN` | Yeni tek set tonaj rekoru mu |
| `completed_at` | `TIMESTAMPTZ` | Setin işaretlendiği an |

#### 2.6 `user_exercise_prs` & `user_custom_exercises`
* **`user_exercise_prs`:** `(user_id, exercise_id)` benzersiz anahtarıyla anlık en iyi değerler (`max_weight_kg`, `max_1rm_kg`, `max_reps`, `max_set_volume_kg`, `first_1rm_kg`, `achieved_at`, `session_id`) — her set eklendiğinde anında PR kontrolü ve Wrapped'da "Yıl içi güç artışı" hesabı sağlar.
* **`user_custom_exercises`:** Kullanıcının katalogda olmayan kendi özel egzersizini tanımlaması için (`id`, `user_id`, `name`, `primary_muscle_id`, `equipment_id`, `tracking_type`).

---

### Modül 3 — İnteraktif Kas Haritası & Yorgunluk / Hacim Takibi (1 Tablo)

#### 3.1 `workout_muscle_impacts`
Her antrenman kaydedildiğinde Egzersiz API'sindeki `activation_score` kullanılarak her kas için otomatik satır üretilir:
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Kayıt kimliği |
| `session_id` | `UUID FK` | `workout_sessions(id)` |
| `user_id` | `UUID FK` | Kullanıcı |
| `muscle_id` | `TEXT` | Anatomik alt kas (`lateral_deltoid`, `upper_chest`, `quadriceps` vb.) |
| `effective_sets` | `NUMERIC(5,2)` | Birincil kas = `1.0` set, yardımcı kas = `0.5` set |
| `weighted_stimulus` | `NUMERIC(8,2)` | `effective_sets × (activation_score / 100)` — bilimsel uyarım puanı |
| `volume_kg` | `NUMERIC(12,2)` | O kasa binen ağırlık hacmi |
| `performed_at` | `TIMESTAMPTZ` | İndeksli: son 48–72 saatlik **canlı kas yorgunluğu / toparlanma haritası** + yıllık Wrapped kas dağılımı! |

---

### Modül 4 — Body Measurement / Size Tracker (3 Tablo)

#### 4.1 `body_weight_logs`
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Kayıt kimliği |
| `user_id` | `UUID FK` | Kullanıcı |
| `weight_kg` | `NUMERIC(5,2)` | Vücut ağırlığı |
| `body_fat_pct` | `NUMERIC(4,1)` | Yağ oranı (%) — opsiyonel |
| `muscle_mass_kg` | `NUMERIC(5,2)` | Kas kütlesi — opsiyonel |
| `measured_at` | `TIMESTAMPTZ` | Ölçüm tarihi |
| `note` | `TEXT` | Ör. `"Sabah aç karnına"` |

#### 4.2 `body_measurements` (Çevre / Size Ölçümleri)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Ölçüm oturumu |
| `user_id` | `UUID FK` | Kullanıcı |
| `measured_at` | `TIMESTAMPTZ` | Ölçüm tarihi |
| `neck_cm`, `shoulders_cm`, `chest_cm`, `waist_cm`, `hips_cm` | `NUMERIC(5,1)` | Gövde ölçüleri |
| `bicep_left_cm`, `bicep_right_cm`, `forearm_left_cm`, `forearm_right_cm` | `NUMERIC(5,1)` | Kol ölçüleri (sağ/sol asimetri takibi!) |
| `thigh_left_cm`, `thigh_right_cm`, `calf_left_cm`, `calf_right_cm` | `NUMERIC(5,1)` | Bacak ölçüleri |
| `note` | `TEXT` | Not |

#### 4.3 `progress_photos` (İsteğe Bağlı — Private Storage)
* `id`, `user_id`, `pose` (`front` \| `side` \| `back`), `storage_path` (şifreli/private bucket, herkese açık URL yok), `taken_at`, `weight_kg_snapshot`.

---

### Modül 5 — Pedometer & Günlük Aktivite (1 Tablo)

#### 5.1 `daily_steps`
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Kayıt kimliği |
| `user_id` | `UUID FK` | Kullanıcı |
| `step_date` | `DATE` | Kullanıcının `timezone`'una göre gün (`UNIQUE(user_id, step_date)`) |
| `steps` | `INTEGER` | Toplam adım sayısı |
| `distance_meters` | `INTEGER` | Tahmini yürünen mesafe (metre) |
| `active_minutes` | `INTEGER` | Aktif hareket süresi |
| `calories_kcal` | `INTEGER` | Tahmini yakılan kalori |
| `goal_target` | `INTEGER` | O günkü hedef adım |
| `goal_reached` | `BOOLEAN` | Hedef tutturuldu mu (Wrapped & streak için) |
| `source` | `TEXT` | `phone_sensor`, `health_connect`, `apple_health`, `manual` |
| `updated_at` | `TIMESTAMPTZ` | Son senkronizasyon |

---

### Modül 6 — Streak & "Strenly Wrapped" Yıllık Recap Motoru (3 Tablo)

Yıl sonunda 1 milyon set satırını canlı taramak yerine **hafif aylık özetler + önceden üretilmiş Wrapped kartları** kullanıyoruz:

#### 6.1 `user_streaks`
* `user_id PK`, `current_workout_week_streak`, `longest_workout_week_streak`, `current_step_day_streak`, `longest_step_day_streak`, `last_workout_date`, `last_step_goal_date`, `updated_at`.

#### 6.2 `monthly_user_stats` (Otomatik Aylık Rollup — Ultra Hızlı Dashboard & Wrapped)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `user_id`, `year`, `month` | `PK` | Bileşik anahtar (`(user_id, 2026, 12)`) |
| `workouts_count` | `INTEGER` | O ayki toplam antrenman |
| `total_duration_minutes` | `INTEGER` | Toplam süre |
| `total_volume_kg` | `NUMERIC(14,2)` | O ay kaldırılan toplam tonaj |
| `total_sets`, `total_reps` | `INTEGER` | Toplam set & tekrar |
| `prs_broken_count` | `INTEGER` | Kırılan PR sayısı |
| `total_steps`, `total_distance_meters` | `BIGINT` | Aylık toplam adım ve mesafe |
| `step_goal_days_hit` | `SMALLINT` | Hedef tutturulan gün sayısı |
| `muscle_volume_json` | `JSONB` | `{"chest": 42, "lateral_deltoid": 38, ...}` |
| `exercise_counts_json` | `JSONB` | En çok yapılan hareket frekansları |

#### 6.3 `annual_recaps` (**Strenly Wrapped — Yıllık Hikaye Kartları**)
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `UUID PK` | Recap kimliği |
| `user_id` | `UUID FK` | Kullanıcı |
| `year` | `SMALLINT` | Ör. `2026` (`UNIQUE(user_id, year)`) |
| `archetype_code` | `TEXT` | Yılın Uzaylı Arketipi (ör. `IRON_TITAN`, `VOLUME_ARCHITECT`, `NIGHT_OWL_LIFTER`, `STEP_NOMAD`, `CONSISTENCY_MACHINE`) |
| `summary_json` | `JSONB` | Tüm Wrapped slayt kartlarının hazır JSON verisi |
| `generated_at` | `TIMESTAMPTZ` | Üretilme zamanı |
| `shared_count` | `INTEGER` | Kullanıcının paylaşım kartını kaç kez dışa aktardığı |

---

## 3. Strenly Wrapped (Yıllık Recap) İçinde Hangi Kartlar Olacak?

Veritabanımız şu **8 interaktif hikaye (story) kartını** < 50ms içinde üretecek şekilde tasarlandı:

1. **Yılın Tonajı (Total Volume):** Yıl boyu kaldırılan toplam kg + eğlenceli gerçek dünya kıyaslaması *(ör. "385.000 kg kaldırdın — bu 2 adet yolcu uçağına eşit!")*.
2. **İstikrar & Zaman Raporu:** Toplam antrenman günü, toplam saat, en uzun seri (streak), yılın en güçlü ayı ve **favori antrenman saati** *(ör. "Akşam Savaşçısı — antrenmanlarının %68'i 19:00–22:00 arası")*.
3. **Yıllık Kas Haritası Isı Dağılımı:** `workout_muscle_impacts` üzerinden yıl boyunca en çok uyarılan **Top 3 kas** (parlayan elektrik lime) ve en az çalışılan kas (gelecek yıl hedef önerisi!).
4. **Yılın İmza Hareketi:** En çok set yaptığın 1 numaralı hareket + toplam tekrar sayısı.
5. **Güç Patlaması (PR & 1RM Artışı):** Yıl boyu kırılan toplam PR sayısı + yıl başına göre 1RM yüzdesi en çok artan hareket *(ör. "Incline Dumbbell Press: +%32 güç artışı")*.
6. **Pedometer Yolculuğu:** Yıl boyu toplam adım, toplam km + mesafe kıyaslaması *(ör. "2.410 km yürüdün — İstanbul'dan Londra'ya yakın!")*, tek günlük adım rekoru ve hedef tutturulan gün sayısı.
7. **Vücut Dönüşümü (Size Tracker — Opsiyonel/Gizli):** Kullanıcının yıl başı vs yıl sonu kilo / bel / kol / omuz değişimi (paylaşım kartında tek tıkla gizlenebilir).
8. **Strenly Uzaylı Arketip Kartı (Paylaşılabilir 9:16 Kart):** Kullanıcının profiline özel koyu+lime **Strenly Uzaylı Maskot** rozeti ve yılın unvanı (Instagram Story / WhatsApp paylaşımına hazır).

---

## 4. Kritik İndeksler & Güvenlik (RLS)

* **Performans İndeksleri:**
  - `workout_sessions(user_id, started_at DESC)` — Geçmiş & yıllık aralık sorguları
  - `workout_sets(user_id, exercise_id, completed_at DESC)` — Hareket bazlı ilerleme grafiği & 1RM geçmişi
  - `workout_muscle_impacts(user_id, performed_at DESC, muscle_id)` — Canlı kas yorgunluk haritası & Wrapped
  - `daily_steps(user_id, step_date DESC)` — Pedometer takvimi & streak
  - `body_measurements(user_id, measured_at DESC)` — Ölçüm trend grafikleri
* **Row Level Security (RLS):** Tüm 16 tabloda `USING (auth.uid() = user_id)` aktif; hiçbir kullanıcı başka bir kullanıcının sağlık, ölçüm, fotoğraf veya adım verisine erişemez.
* **Offline-First Sync:** Mobil & Web PWA önce yerel SQLite/IndexedDB'ye yazar, internet geldiğinde `updated_at` / `deleted_at` üzerinden Supabase'e senkronize eder.
