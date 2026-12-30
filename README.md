# Kiedy biegać

Widżet na ekran główny iPhone'a, który na podstawie godzinowej prognozy pogody podpowiada, o której dziś najlepiej pobiegać.

## Jak wygląda

Zrzuty z podglądu widżetu dla Gdyni, z prognozą MET Norway z 30 grudnia 2026 około 17:30. Na telefonie napisy są systemową czcionką zaokrągloną.

| | Przed biegiem | Po oznaczeniu „pobiegane” |
| --- | --- | --- |
| Mały | <img src="screenshots/small.png" width="180"> | <img src="screenshots/small-done.png" width="180"> |
| Średni | <img src="screenshots/medium.png" width="380"> | <img src="screenshots/medium-done.png" width="380"> |
| Duży | <img src="screenshots/large.png" width="380"> | <img src="screenshots/large-done.png" width="380"> |

Działa w silniku widżetów aplikacji Claude (iOS 26.4+). Kod nie uruchomi się samodzielnie w przeglądarce ani w Node. Korzysta z globali, które daje tylko ten silnik: `Canvas`, `ZStack`, `Button`, `Icon`, `location`, `fetch` z listą dozwolonych hostów oraz obiektu `widget`.

## Uzupełnij przed użyciem

W `widget.js` jest jedno miejsce oznaczone `<fill-me>`: zapasowa lokalizacja, której widżet używa, gdy telefon nie poda swojej.

```js
// <fill-me>: the fallback place, used when the phone gives no location (see README, "Uzupełnij przed użyciem")
const HOME = { name: "<fill-me>", lat: <fill-me>, lon: <fill-me> };
```

Podmień trzy wartości:

| Pole | Co wpisać | Przykład |
| --- | --- | --- |
| `name` | nazwa miejscowości pokazywana w nagłówku, w cudzysłowie | `"Gdynia"` |
| `lat` | szerokość geograficzna, liczba bez cudzysłowu | `54.52` |
| `lon` | długość geograficzna, liczba bez cudzysłowu | `18.53` |

Przykład po uzupełnieniu:

```js
const HOME = { name: "Gdynia", lat: 54.52, lon: 18.53 };
```

Współrzędne najprościej wziąć z Map Google: kliknij prawym przyciskiem w miejsce na mapie, pierwsza pozycja menu to `szerokość, długość`. Dwa miejsca po przecinku (około 1 km) w zupełności wystarczą do prognozy pogody. Jeśli repozytorium jest publiczne, lepiej wpisać centrum miasta niż okolice domu.

Dopóki zostaje `<fill-me>`, plik nie jest poprawnym JavaScriptem i widżet się nie wczyta.

## Pliki

- `widget.js`: cały widżet. Pobieranie pogody, wybór okien biegowych, rysowanie i akcje guzików.
- `widget.json`: nazwa, opis, dozwolone hosty (`api.met.no`, `api.open-meteo.com`) i użycie lokalizacji.

## Jak działa

**Pogoda.** Główne źródło to MET Norway (yr.no), godzinowa prognoza. Gdy nie odpowiada, widżet bierze Open-Meteo, które uzupełnia też minione godziny bieżącego dnia. Dane odświeżają się mniej więcej co godzinę, a guzikiem odświeżania także od razu.

**Okna biegowe.**

- Dni robocze: 8:00, 17:00 i 20:00.
- Weekendy i święta (polskie dni ustawowo wolne, Wielkanoc liczona na bieżący rok): okna co 2 godziny od 8:00 do 18:00.

Każde okno dostaje ocenę. Najmocniej obniżają ją opady i ich prawdopodobieństwo. Wiatr liczy się dopiero przy porywach powyżej 50 km/h. Do tego dochodzą temperatura odczuwalna (wind chill), oblodzenie po opadach przy około 0°C, burza i ciemność. Okno z najwyższą oceną jest polecane i wyróżnione bursztynowym kolorem.

**Guziki** (rozmiar średni i duży, wspólny pasek w nagłówku):

- **Biegacz / ptaszek:** oznacza dzień jako pobiegany. Widżet przestaje wtedy polecać godzinę i pokazuje pogodę na resztę dnia do 22:00: zakres temperatur, sumę opadów i porywy. Tło robi się zielone. Ponowne stuknięcie cofa oznaczenie. Znaczniki są w `ctx.state.ran` pod kluczem z datą i same wygasają po upływie dnia.
- **Odświeżanie:** pobiera prognozę od razu. Strzałka obraca się raz, gdy przyjdą nowe dane.
- **Strzałka:** przełącza na następny dzień i z powrotem. Data i kafelki przesuwają się w bok (0,35 s), a niebo i guziki stoją w miejscu.

**Rozmiary.**

| Rozmiar | Co pokazuje |
| --- | --- |
| Mały | polecana godzina, temperatura, opady |
| Średni | trzy kafelki z oknami dnia |
| Duży | główny panel, dwa pozostałe okna, wykres opadów od 7:00 do 22:00 (słupki: mm/h, jasna linia: szansa opadów, bursztynowy pas: polecana godzina), wskazówka ubioru, wschód i zachód słońca |

Są też widżety na ekran blokady: okrągły, prostokątny i tekstowy nad zegarem.

## Uwagi

- Grafika jest rysowana na dwóch warstwach `Canvas`. Tło (niebo i pasek guzików) stoi w miejscu. Pierwszy plan (data i szklane kafelki) dostaje przejście `move` przy zmianie dnia.
- Funkcja `__parts()` i sekcja `// PARTS` na końcu pliku to pomocnicze funkcje silnika widżetów, np. `midnights`.
