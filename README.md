# SHADY'S WORLD - FiveM (Qbox) server

Private repository. Some resources are licensed for private / non-commercial use only
(e.g. NPWD is CC-BY-NC-SA, some vehicle mods forbid re-uploading) - **never make this repo public.**

## What is in here
| Folder | Contents |
|---|---|
| `resources/` | All server resources (Qbox, ox, phone + apps, `shady_hud`, `speedometer`, banking, ...) |
| `resources/[disabled]/` | Replaced resources that are not started (`qbx_hud`, `qbx_chat_theme`) |
| `_source/` | Source code of the custom phone (NPWD 3.15.1-beta.2) and phone apps - edit + rebuild here |
| `_backups/` | Original copies of every file that was modified |
| `server.cfg`, `ox.cfg`, `voice.cfg`, ... | Server configuration (secrets are in `secrets.cfg`, not in git) |

**Not in git:** `secrets.cfg` (license key + database login), `cache/`, the database itself,
`node_modules/`, and the custom cars in `resources/[cars]/` (about 650 MB - keep a zip of that folder
in Google Drive or on an external drive).

## Set up on a new PC
1. Install **Git**, **MySQL or MariaDB**, and the **FiveM server** (FXServer artifacts + txAdmin).
2. Clone: `git clone https://github.com/<your-account>/shadys-world-server.git`
3. Copy `secrets.example.cfg` to `secrets.cfg` and fill in your license key and database connection.
4. Unzip your cars backup into `resources/[cars]/`.
5. Import your latest database backup (or let the resources create empty tables on first start).
6. In txAdmin, point the server data path at this folder and start it.

## Everyday use
```
git add -A
git commit -m "describe what changed"
git push
```
On another PC: `git pull` to get the latest changes.

## Rebuilding the phone / apps (only needed after editing their source)
- Phone core: `cd _source/npwd_src` → `pnpm install` → `npx turbo run build --filter=@npwd/nui`
  → copy `_source/npwd_src/dist/html` to `resources/[npwd]/npwd/dist/html`
- An app (e.g. News): `cd _source/npwd_news_web` → `npm install` → `npx vite build`
  (outputs straight into the app's `web/dist`)

## Database backups
Player data (characters, money, vehicles, phone data) lives in MySQL, not in git. Export it regularly,
e.g. `mysqldump -u root -p --port 3307 Qbox_1C0206 > backup.sql`, and keep the file somewhere safe.
