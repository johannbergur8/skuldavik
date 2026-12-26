# Skuldavík

Íslenskir smáleikir úr litlum bæ með stór plön. Sex leikir í einni HTML-skrá, gerðir fyrir síma.

**Spila: https://johannbergur8.github.io/skuldavik/**

| Leikur | |
|---|---|
| Útrásin | Frá pylsuvagni að viðskiptaveldi, þar til bólan springur |
| Zombívaktin | Lifðu af nóttina eftir þorrablótið |
| Réttir | Flokkaðu kindur á 60 sekúndum |
| Bolludagur | Skjóttu rjómabollum og paraðu glassúr |
| Mávavaktin | Raðaðu upp vörnum og verðu pylsurnar |
| Álfhóllinn | Álfar stöðva vegagerð |

Þetta er frumgerð. Kaupfélagið er aðeins til prufu og engin greiðsla er tengd. Leikirnir vistast í vafranum þínum og ekkert þarf að skrá sig.

## Breyta leiknum

Ekki breyta `index.html` beint, hún er búin til úr skránum í `src/`:

- `src/core.js`: allar jafnvægistölur, efst í `CFG`
- `src/texts.js`: allir textar á íslensku og ensku
- `src/art.js`, `art2.js`, `art3.js`: teikningar

Keyrðu svo `python3 build.py`.

Letrin Lilita One og Nunito eru með SIL Open Font License, sjá `fonts/`.
