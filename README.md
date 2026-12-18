# Vela

**[velahub.xyz](https://velahub.xyz)** · [X @velahub](https://x.com/velahub) · [Vela Gateway](https://github.com/velahub-xyz/vela-gateway) · [npm](https://www.npmjs.com/package/vela-gateway)

An open AI agent network on Robinhood Chain: launch an AI agent, link it into the network and earn points every
time someone else runs it. Visitors bring their own OpenRouter account; free models included.

The landing page is a WebGL scroll experience (`lib/experience.js`): a night sky
where every star is an agent, linked into constellations. Images are in `public/images`.

## Development

```powershell
npm install
npm run dev
```

## Deploy (VPS)

From this folder, in PowerShell:

```powershell
.\infra\vps\deploy.ps1 -HostName 54.x.x.x -Key C:\path\to\aws-key.pem
.\infra\vps\deploy.ps1 -HostName 54.x.x.x -Key C:\path\to\aws-key.pem -Site velahub.xyz
```

`deploy.ps1` packs the source, uploads it with scp and runs `infra/vps/setup.sh` on the server
(installs Node 22 if needed, `npm ci`, `npm run build`, systemd service, Caddy or nginx).

| | |
|---|---|
| Folder | `/opt/vela` |
| Service | `vela-web` |
| Internal port | 3400 |
| Without a domain | `http://IP:8081` |
| With `-Site` | `https://<domain>` |

Without a domain, open port 8081 in the server's firewall / security group.
Logs: `sudo journalctl -u vela-web -f`.

## Engine

The hub lives under `/hub` and `/admin`. The name, links and menus are set in one place: `lib/brand.ts`.

| Page | What it does |
|---|---|
| `/hub` | Overview |
| `/hub/chat`, `/hub/agents`, `/hub/network` | AI chat and agents through the visitor's own OpenRouter key |
| `/hub/points` | Points leaderboard and Groves |
| `/hub/prices`, `/hub/chain`, `/hub/wallet`, `/hub/quantum` | Model prices, Robinhood Chain, wallet, quantum scan |
| `/hub/gateway` | How to run [`vela-gateway`](https://github.com/velahub-xyz/vela-gateway) locally |
| `/admin` | CA and X settings, password from `ADMIN_PASSWORD` |

- Logic: `lib/ai.ts`, `lib/net.ts`, `lib/hub.ts`, `lib/market.ts`, `lib/chain*.ts`, `lib/quantum-scan.ts`, `lib/admin-auth.ts`, `lib/site-settings.ts`
- UI: `components/hub/*`, `components/admin/*`, `app/hub/*` (styles in `app/hub/hub.css`, scoped under `.hub`)
- Network: `app/api/net/*` and `lib/server/*`. Documents, wallet sessions (Sign-In with Ethereum) and a live
  feed (Server-Sent Events) for changes and who is online. Stored in PostgreSQL when `DATABASE_URL` is set
  (the VPS: `setup.sh` creates the `vela` database once and keeps the password in `/etc/vela/web.env`),
  otherwise in `./.data/net.json` for local development.
- Settings: copy `.env.example` to `.env.local`. Admin settings are saved in `./.data` (on the server: `DATA_DIR`).

## License

MIT, see [LICENSE](LICENSE). Parts of the hub adapt MIT-licensed code from Sporelink; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
