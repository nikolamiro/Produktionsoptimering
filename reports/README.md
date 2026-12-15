## Struktur

```text
reports/
├── README.md
├── summary.md              
├── baseline/
│   ├── summary.md          
│   └── summary.json        
├── optimized/
│   └── README.md           
└── generated/              
```



## Lokala mätningar

Använd Node.js 24 och Google Chrome. I PowerShell kan `npm.cmd` användas i
stället för `npm` om exekveringspolicyn blockerar skript.

```bash
npm ci
npm run build
npm run lighthouse
npm run reports -- --input .lighthouseci --output reports/generated/local --label local --source-commit <uppmätt-commit>
```

## Verifiera verktygen

```bash
npm run test:monitoring
```

Tester täcker medianer, ofullständiga/felaktiga mätserier, jämförelsens riktning,
nollvärden, olika mätprofiler, HTTP-fel, felaktiga HTML-svar och timeouts.

