# CASEperSEC

Gra przeglądarkowa (PWA) o otwieraniu skrzynek. Działa na GitHub Pages, postęp i ranking trzyma Firebase.

## Jak pracować

Źródła są w `src/`. Pliki `app.js`, `app.css`, `net.js`, `index.html`, `sw.js` i `ver.txt` w głównym katalogu **powstają automatycznie, nie edytuj ich ręcznie**.

```
npm ci          # raz, instaluje narzędzia
npm test        # testy logiki
npm run build   # składa grę
npm run format  # formatuje kod
```

Wydanie nowej wersji: zmień `version` w `package.json`, uruchom `npm run build`, wyślij na `main`. Otwarte gry przeładują się same.

Wersja do debugowania: `npm run build -- --dev katalog` (bez kompresji, z funkcją `window.__E` dla testów).

## Budowa

| Miejsce | Co tam jest |
| --- | --- |
| `src/logic/` | czysta logika bez ekranu: gablota, rynek, Droga do noża, tabele wypłat kasyna, naprawa i migracje zapisu, kopie, czyszczenie danych z sieci. Ma testy w `tests/` |
| `src/js/` | moduły gry, łączone w kolejności numerów. Dzielą jeden zakres i stan `S` |
| `src/net.js` | Firebase: konto, zapis w chmurze, ranking, feed |
| `src/css/` | style, łączone w kolejności numerów (późniejsze nadpisują wcześniejsze) |
| `src/sw.js` | działanie bez internetu |
| `scripts/build-data.mjs` | codzienne pobieranie cen do `data.json` (GitHub Actions) |

## Zasady

- Zapis to `localStorage['casepersec-v2']`. Nowe pola dodawaj przez `BASE` albo `Save.repairSave`, zmiany starych przez migrację w `src/logic/save.js` z testem.
- Powtarzalne zadania uruchamiaj przez `every(ms, fn)`, nie `setInterval`: zegary stają w tle, a zarobek liczy `offline()`.
- Wszystko od innych graczy przechodzi przez `G.clean` w `src/net.js`, a do HTML trafia przez `esc()`.
- Błędy zgłaszaj przez `report('gdzie', e)`. Gracz skopiuje je w Profilu.
