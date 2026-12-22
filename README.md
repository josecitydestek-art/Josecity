# JOSE CITY

Tarayıcıda gezilebilen küçük ve ayrıntılı bir 3B şehir. Bireysel sanal sakinler, gerçek kullanıcı avatarları, evler, işler, işletmeler ve sohbet içerir.

- `index.html`: giriş ekranı ve arayüz
- `gizlilik.html`: gizlilik politikası
- `js/`: şehir, kamera, ışık ve hesap kodu
- `js/config.js`: Supabase adresi ve herkese açık (publishable) anahtar
- `js/live.js`, `js/npc.js`, `js/world.js`, `js/home3d.js`: şehir yaşamı, sakinler, mekânlar ve ev içi
- `yonetim.html`: yönetici paneli (yetki sunucuda denetlenir)
- `db/jose-city-yasam.sql`: şehir yaşamının tabloları, kuralları ve işlevleri
- `db/jose-city-profil.sql`: profil tablosu ve RLS güvenlik kuralları

Site derleme gerektirmez. GitHub Pages, `main` dalının kök klasöründen yayınlar: https://josecitydestek-art.github.io/Josecity/

Bu depo herkese açıktır. Supabase `secret` / `service_role` anahtarı ve Google Client Secret buraya yazılmaz.
