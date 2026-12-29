# CASEperSEC

Gra przeglądarkowa (PWA) o otwieraniu skrzynek. Działa na GitHub Pages, postęp i ranking trzyma Firebase.

## Jak pracować

Źródła są w `src/`. Pliki `app.js`, `app.css`, `gl.js`, `net.js`, `index.html`, `sw.js` i `ver.txt` w głównym katalogu **powstają automatycznie, nie edytuj ich ręcznie**.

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
| `src/gl.js` | skrzynka 3D (three.js), osobny plik wczytywany po starcie. Bez WebGL gra pokazuje `gfx/crate.webp` |
| `src/css/` | style, łączone w kolejności numerów: `00` tokeny (kolory, czcionki), `10` sam układ, `20` HUD i ekran Graj, `30` ekrany, `40` kasyno, `50` otwieranie, `60` okna |
| `gfx/` | wyrenderowane tła, miniatury gier, tekstury i model skrzynki, ścieżka dźwięków (`scripts/crate.py` zamienia model z Blendera na `crate.bin`) |
| `src/sw.js` | działanie bez internetu |
| `scripts/build-data.mjs` | codzienne pobieranie cen do `data.json` (GitHub Actions) |

## Zasady

- Zapis to `localStorage['casepersec-v2']`. Nowe pola dodawaj przez `BASE` albo `Save.repairSave`, zmiany starych przez migrację w `src/logic/save.js` z testem.
- Kolory i kroje bierz z tokenów w `src/css/00-tokeny.css`. Rzadkość pokazuje `data-k` (0–6) na kaflu, nigdy kolor całego tła. Narożniki najwyżej 2 px.
- Czasy otwierania są w jednym miejscu: `opRun`, `reel` i `opHit` w `src/js/12-otwieranie.js`.
- Powtarzalne zadania uruchamiaj przez `every(ms, fn)`, nie `setInterval`: zegary stają w tle, a zarobek liczy `offline()`.
- Wszystko od innych graczy przechodzi przez `G.clean` w `src/net.js`, a do HTML trafia przez `esc()`.
- Błędy zgłaszaj przez `report('gdzie', e)`. Gracz skopiuje je w Profilu.
