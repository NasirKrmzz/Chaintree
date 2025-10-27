# ChainTree - On-Chain LinkTree

<div align="center">

## 🌐 **LIVE SITE**

### 🚀 **[Visit ChainTree](https://4o50pe7m5rkps1hwwdkiyekuzyb7zacr3o20f7rm7x3c0iu90z.trwal.app/)**

**🔗 SuiNS Domain:** `chaintree.sui`

[![Live Site](https://img.shields.io/badge/🌐_Visit_ChainTree-blue?style=for-the-badge&logo=globe)](https://4o50pe7m5rkps1hwwdkiyekuzyb7zacr3o20f7rm7x3c0iu90z.trwal.app/)

[![SuiNS Domain](https://img.shields.io/badge/🔗_chaintree.sui-green?style=for-the-badge&logo=link)](https://chaintree.sui)

<details>
<summary>📋 Technical Details</summary>

**Site Object ID:** `0xbb6450118cccbb7c1f6725c9cbd65356d035363960dc34f6e82a7c4649ef5b33`

**Walrus URL:** `https://4nivmskd65g5tno52a8imu4r54bvstzvokqmwpu5zpr99z41ok.trwal.app/`

</details>

</div>

---

A decentralized LinkTree built on Sui blockchain with Walrus Sites deployment and SuiNS integration.

## 🚀 Features

- **On-Chain Profiles**: Create and manage LinkTree profiles on Sui blockchain
- **Dynamic Links**: Add, update, and remove links dynamically
- **SuiNS Integration**: Link your `.sui` domain to your Walrus site
- **Walrus Sites**: Deploy your frontend as a decentralized website
- **Modern UI**: Built with React, TypeScript, and Radix UI

## 🏗️ Architecture

### Frontend
- **React + TypeScript**: Modern frontend framework
- **Vite**: Fast build tool and dev server
- **Radix UI**: Accessible component library
- **Mysten dApp Kit**: Sui wallet integration

### Backend
- **Sui Move**: Smart contracts for on-chain data
- **Walrus Sites**: Decentralized hosting
- **SuiNS**: Domain name service

### Services
- **ProfileService**: Profile management
- **LinkService**: Link management
- **NameRegistryService**: Domain registry
- **SuiNSService**: SuiNS integration

## 📁 Project Structure

```
src/
├── services/           # Service layer
│   ├── ProfileService.ts
│   ├── LinkService.ts
│   └── NameRegistryService.ts
├── components/         # React components
│   ├── App.tsx
│   ├── ProfileEditor.tsx
│   ├── ProfileView.tsx
│   └── SuiNSIntegration.tsx
└── utils/             # Utilities
    ├── networkConfig.ts
    └── suiService.ts

move_contract/          # Sui Move smart contracts
├── sources/
│   └── linktree_profile.move
└── Move.toml

dist/                   # Built frontend
├── index.html
├── index-DM6Qq6HE.js
└── index-Fn1OgV8t.css
```

## 🚀 Deployment

### Walrus Sites
- **Site Object ID**: `0xbb6450118cccbb7c1f6725c9cbd65356d035363960dc34f6e82a7c4649ef5b33`
- **URL**: `https://4nivmskd65g5tno52a8imu4r54bvstzvokqmwpu5zpr99z41ok.trwal.app/`

### SuiNS Domain
- **Domain**: `chaintree.sui`
- **Object ID**: `0x48aa42584a03225018402bfbc7e1310c52068bc2fb03c979da133c3defc867d3`

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Deploy to Walrus Sites
site-builder deploy ./dist --epochs 1
```

## 📋 Smart Contract

### LinkTreeProfile
- **Name**: Profile name
- **Description**: Profile description
- **Links**: Dynamic array of links
- **Owner**: Profile owner

### Link
- **Title**: Link title
- **URL**: Link URL
- **Description**: Link description

### NameRegistry
- **Domain**: SuiNS domain
- **Object ID**: Linked object ID

## 🔗 Links

- **Walrus Sites**: https://wal.app/
- **SuiNS**: https://suins.io/
- **Sui Blockchain**: https://sui.io/
- **Mysten dApp Kit**: https://sdk.mystenlabs.com/

## 📄 License

MIT License
