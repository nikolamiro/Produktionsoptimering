# Rapporter och medianer

## Struktur

```text
reports/
├── README.md
├── summary.md              
├── comparison.md           
├── baseline/
│   ├── README.md           
│   ├── summary.md
│   ├── summary.json        
│   └── runs.md             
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

Om gränserna bryts ger Lighthouse felkod 1, men rapporterna finns kvar.
Kör ändå sammanställningen. Ofullständiga serier och felaktiga mätvärden avvisas.

## Uppdatera den sparade rapporten

```bash
npm run reports:update
```

Kommandot läser `baseline/summary.json` och, om den finns,
`optimized/summary.json`. Det kontrollerar att varje sparad median stämmer med
de fem enskilda mätvärdena och uppdaterar:


## Verifiera verktygen

```bash
npm run test:monitoring
```

