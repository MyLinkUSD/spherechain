# 🔴 SphereChain

**OrbiSphere SphereChain** — A next-generation blockchain ecosystem powered by cipher-sphere cryptography and LinkUSD (LUSD) native currency.

## Architecture

```
spherechain/
├── landing/        → Marketing & landing page
├── singularity/    → The Singularity — genesis block & chain viewer
├── wallet/         → Wallet app, API layer & REST endpoints
└── explorer/       → SphereChain block explorer
```

## Live Production URLs

| App | URL | Description |
|-----|-----|-------------|
| Landing | [spherechain.space](https://spherechain.space) | Main landing page |
| Singularity | [singularity.spherechain.space](https://singularity.spherechain.space) | The Singularity — genesis of the chain |
| Wallet | [wallet.spherechain.space](https://wallet.spherechain.space) | Wallet interface with API documentation |
| API | [api.spherechain.space](https://api.spherechain.space) | REST API endpoints |
| Explorer | [explorer.spherechain.space](https://explorer.spherechain.space) | Public block explorer |

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS + Vite
- **Backend**: Convex (real-time serverless database & functions)
- **Hosting**: Vercel (frontend) + Convex Cloud (backend/API)
- **Domain**: GoDaddy DNS → Vercel + Convex

## Projects

### 🏠 Landing (`/landing`)
The main marketing page for OrbiSphere SphereChain. Introduces the project, technology, and vision.

### ⚡ The Singularity (`/singularity`)
The genesis block viewer and SphereChain explorer. Visualizes the birth of the chain and the initial sphere creation.

### 💰 Wallet (`/wallet`)
Full-featured wallet application with:
- Wallet creation & management
- LUSD balance tracking
- Transaction sending/receiving
- Node status monitoring
- Cipher-sphere key management
- REST API with 18+ endpoints
- Built-in API documentation page

### 🔍 Explorer (`/explorer`)
Public block explorer for the SphereChain network:
- Real-time dashboard with network stats
- Browse all spheres (transactions)
- View node status & shard distribution
- Wallet detail pages with transaction history
- Search by sphere hash or wallet address

## Development

Each project is a standalone Vite + React app. To run any project locally:

```bash
cd <project-folder>
bun install
bun run dev
```

### Environment Variables

Each project needs a `VITE_CONVEX_URL` pointing to its Convex backend:

```bash
# Landing
VITE_CONVEX_URL=https://notable-rooster-723.convex.cloud

# Singularity
VITE_CONVEX_URL=https://energetic-aardvark-514.convex.cloud

# Wallet & Explorer
VITE_CONVEX_URL=https://moonlit-sockeye-532.convex.cloud
VITE_CONVEX_SITE_URL=https://moonlit-sockeye-532.convex.site
```

## API Reference

The REST API is available at `https://api.spherechain.space`. Key endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wallets` | List all wallets |
| GET | `/api/wallet?address=...` | Get wallet by address |
| POST | `/api/wallet/create` | Create a new wallet |
| GET | `/api/transactions` | List all transactions |
| POST | `/api/send` | Send LUSD between wallets |
| GET | `/api/network/status` | Network status & stats |
| GET | `/api/nodes` | List all nodes |
| GET | `/api/explorer/transactions` | Explorer: all transactions |
| GET | `/api/explorer/wallets` | Explorer: all wallets |
| GET | `/api/explorer/search?q=...` | Explorer: search |

See the full API documentation at [wallet.spherechain.space](https://wallet.spherechain.space) → API Docs tab.

## License

Proprietary — © OrbiSphere / LinkUSD. All rights reserved.
