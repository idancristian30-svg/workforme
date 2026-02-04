# WorkforMe 🚀

**Aplicația care îți suplimentează venitul!**

O platformă gig economy modernă pentru România, care conectează persoane care au nevoie de ajutor cu cei care vor să câștige bani extra.

![WorkforMe Preview](https://api.dicebear.com/7.x/shapes/svg?seed=workforme&size=800&backgroundColor=6366f1)

## ✨ Funcționalități

### Pentru utilizatori:
- 🔍 **Căutare și filtrare joburi** - găsește oportunități pe categorii
- 📝 **Creare joburi** - postează sarcini în 3 pași simpli
- 💬 **Chat integrat** - comunică direct cu clienții/prestatorii
- 💰 **Sistem de plăți** - escrow sigur cu comision 3%
- ⭐ **Ratings și reviews** - sistem de încredere
- 🔔 **Notificări** - fii la curent cu aplicațiile
- 📊 **Dashboard** - urmărește activitatea și câștigurile

### Tehnic:
- 📱 **PWA** - instalabilă pe mobil ca aplicație nativă
- 🌐 **Offline support** - funcționează și fără internet
- ⚡ **Single-page app** - navigare rapidă fără refresh
- 🎨 **Design responsive** - optimizat pentru toate dispozitivele
- 🔒 **Siguranță** - plăți prin escrow

## 🚀 Quick Start

### Opțiunea 1: Direct în browser
Deschide `workforme.html` direct în browser - funcționează imediat!

### Opțiunea 2: Cu server local
```bash
# Instalează dependențele
npm install

# Pornește serverul
npm start

# Deschide http://localhost:3000
```

### Opțiunea 3: Cu Python
```bash
python -m http.server 8000
# Deschide http://localhost:8000/workforme.html
```

## 📦 Structura proiectului

```
workforme/
├── workforme.html    # Aplicația completă (React + CSS inline)
├── manifest.json     # PWA manifest pentru instalare
├── sw.js            # Service Worker pentru offline
├── package.json     # Configurare npm
└── README.md        # Documentație
```

## 🌍 Deployment

### Netlify (Recomandat)
1. Drag & drop folder-ul pe [netlify.com/drop](https://app.netlify.com/drop)
2. Sau: `npm run deploy:netlify`

### Vercel
```bash
npm run deploy:vercel
```

### GitHub Pages
1. Push codul pe GitHub
2. Settings → Pages → Deploy from main branch

### Firebase Hosting
```bash
firebase init hosting
firebase deploy
```

## 📱 Instalare ca PWA

### Pe Android:
1. Deschide site-ul în Chrome
2. Apasă "Add to Home Screen" sau butonul de instalare
3. Confirmă instalarea

### Pe iOS:
1. Deschide site-ul în Safari
2. Apasă butonul Share
3. Selectează "Add to Home Screen"

## 💼 Categorii disponibile

| Categorie | Icon | Descriere |
|-----------|------|-----------|
| IT & Tech | 💻 | Programare, design, support |
| Babysitting | 👶 | Îngrijire copii |
| Curățenie | 🧹 | Curățenie case, birouri |
| Transport | 🚚 | Mutări, livrări |
| Meseriași | 🔧 | Instalații, reparații |
| Turism | 🗺️ | Ghid turistic, traduceri |
| Remote | 🏡 | Joburi de acasă |
| Altele | 📦 | Diverse |

## 💰 Model de business

- **Comision**: 3% din valoarea jobului (minim 5 RON)
- **Premium**: Funcționalități extra pentru utilizatori premium
- **Plata**: Escrow - banii sunt blocați până la finalizare

## 🔧 Dezvoltare viitoare

- [ ] Backend Node.js/Express sau Python/FastAPI
- [ ] Bază de date PostgreSQL
- [ ] Integrare plăți Stripe/PayU
- [ ] Verificare identitate cu ONRC
- [ ] Notificări push reale
- [ ] App nativ React Native
- [ ] Chat în timp real cu WebSockets
- [ ] Sistem de dispute
- [ ] Analytics și rapoarte

## 🤝 Contribuții

Contribuțiile sunt binevenite! Deschide un issue sau pull request.

## 📄 Licență

MIT License - vezi [LICENSE](LICENSE)

---

**Made with ❤️ in Romania** 🇷🇴

[Website](https://workforme.ro) • [Contact](mailto:contact@workforme.ro) • [Blog](https://blog.workforme.ro)
