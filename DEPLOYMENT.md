# 🚀 Ghid de Deployment - WorkforMe

## Opțiuni de Hosting

### 1. Netlify (Frontend) - GRATUIT
```bash
# Instalează Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=.
```

Sau drag & drop pe [app.netlify.com/drop](https://app.netlify.com/drop)

### 2. Vercel (Frontend) - GRATUIT
```bash
npm install -g vercel
vercel --prod
```

### 3. Railway (Backend + Database) - $5/lună
1. Conectează GitHub repo
2. Adaugă PostgreSQL addon
3. Setează environment variables
4. Deploy automat la push

### 4. Render (Backend) - GRATUIT tier disponibil
1. New Web Service → Connect repo
2. Environment: Node
3. Build: `npm install`
4. Start: `npm start`

### 5. Heroku - €7/lună
```bash
heroku create workforme-api
heroku addons:create heroku-postgresql:mini
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

---

## Hosting Românesc

### 1. Starter.ro
- VPS de la 19 RON/lună
- cPanel inclus
- Support în română

### 2. WebHostingPad.ro
- Hosting shared de la 15 RON/lună
- SSL gratuit
- Suport 24/7

### 3. Starter VPS (Digital Ocean via românesc)
- De la 25 RON/lună
- Full root access
- SSD storage

---

## Setup Complet Production

### Pasul 1: Domain
```
workforme.ro - ~50 RON/an de la Rotld
```

### Pasul 2: SSL Certificate
- Let's Encrypt (gratuit)
- Cloudflare (gratuit + CDN)

### Pasul 3: Database
```bash
# Railway/Render PostgreSQL
# Sau Supabase (gratuit tier)
```

### Pasul 4: Backend Deploy
```bash
# Railway
railway login
railway init
railway add --database postgresql
railway up

# Sau Render
# Connect GitHub → Auto deploy
```

### Pasul 5: Frontend Deploy
```bash
# Netlify
netlify init
netlify deploy --prod
```

### Pasul 6: Connect Domain
1. Netlify: Custom domain în Site settings
2. Backend: Environment variable FRONTEND_URL
3. DNS: A records sau CNAME

---

## Configurare DNS (Exemplu)

```
# Pentru Cloudflare/DNS Provider

Type    Name        Content              TTL
A       @           <IP-SERVER>          Auto
A       api         <IP-BACKEND>         Auto
CNAME   www         workforme.ro         Auto
```

---

## Monitorizare

### Gratuit:
- **UptimeRobot** - Monitorizare uptime
- **Sentry** - Error tracking
- **LogRocket** - Session replay

### Plătit:
- **Datadog** - Full observability
- **New Relic** - APM

---

## Backup Strategy

```bash
# Database backup (zilnic)
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Automatic cu cron
0 3 * * * /path/to/backup.sh
```

---

## Security Checklist

- [ ] HTTPS activat
- [ ] JWT secret complex (32+ chars)
- [ ] Rate limiting configurat
- [ ] CORS restricționat la domeniul tău
- [ ] SQL injection prevention (parametri)
- [ ] Input validation
- [ ] Helmet.js activat
- [ ] Environment variables (nu hardcodate)
- [ ] Backup automat

---

## Costuri Estimate (Lunar)

| Serviciu | Gratuit | Basic | Pro |
|----------|---------|-------|-----|
| Frontend (Netlify) | ✅ | - | €19 |
| Backend (Railway) | ✅* | €5 | €20 |
| Database (Supabase) | ✅ | €25 | €100 |
| Domain | - | ~4€/an | - |
| Email (SendGrid) | ✅** | €15 | €50 |
| **TOTAL** | **~0€** | **~€30** | **~€200** |

*Railway free tier: 500 ore/lună
**SendGrid: 100 emails/zi gratuit

---

## Comenzi Utile

```bash
# Verifică dacă site-ul funcționează
curl -I https://workforme.ro

# Testează API
curl https://api.workforme.ro/api/health

# Logs în timp real (Railway)
railway logs

# Database connection (local)
psql $DATABASE_URL

# Migrări
npm run db:migrate
```

---

## Contact pentru Ajutor

Dacă ai nevoie de ajutor la deployment:
- GitHub Issues
- Discord community
- Email: support@workforme.ro

**Happy deploying! 🚀**
