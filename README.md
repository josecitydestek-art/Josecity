# JOSE CITY

Tarayıcıda gezilebilen küçük ve ayrıntılı bir 3B şehir. Bireysel sanal sakinler, gerçek kullanıcı avatarları, evler, meslekler, iş yerleri, şehir rehberi ve sohbet içerir.

- `index.html`: giriş ekranı ve arayüz
- `gizlilik.html`: gizlilik politikası
- `js/`: şehir, kamera, ışık ve hesap kodu
- `js/doku.js`: yüzey dokuları (işçide hesaplanır)
- `js/config.js`: Supabase adresi ve herkese açık (publishable) anahtar
- `js/live.js`, `js/npc.js`, `js/world.js`, `js/home3d.js`: şehir yaşamı, sakinler, mekânlar ve yaşam alanı
- `js/gardrop.js`, `js/avatar.js`, `js/studyo.js`, `js/halk.js`: kıyafet kataloğu, 3B avatar, karakter düzenleme ekranı ve avatarların şehirde görünümü
- `js/admin.js`: şehir yönetimi (yalnızca sunucunun doğruladığı yönetici hesabında açılır)
- `db/jose-city-yasam.sql`: şehir yaşamının tabloları, kuralları ve işlevleri
- `db/jose-city-profil.sql`: profil tablosu ve RLS güvenlik kuralları

Site derleme gerektirmez. GitHub Pages, `main` dalının kök klasöründen yayınlar: https://josecitydestek-art.github.io/Josecity/

Bu depo herkese açıktır. Supabase `secret` / `service_role` anahtarı ve Google Client Secret buraya yazılmaz.
