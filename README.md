# SheepMaster Pro (Warsame-Farm)

Sheep farm management app (Somali / English). Offline-first web app with a Supabase backend.

| Folder | Contents |
|---|---|
| `prod/web` | The app. `config.js` points at the live Supabase project (publishable key only). |
| `prod/supabase` | Database setup: run `setup_all.sql` in the Supabase SQL Editor. |
| `site` | Public landing page. When deploying, copy `prod/web` to `site/app`. |
| `src.html`, `features.js`, `sync.js` | Sources. `python3 build.py` (needs Pillow) regenerates `prod/web`. |

Setup guide (Somali): `prod/HAGAHA.md`

Never commit a `service_role` / secret key or any password.
