# System rezerwacji miejsc w kinie

## 1. Opis projektu

Projekt przedstawia aplikację internetową umożliwiającą zarządzanie repertuarem kina oraz docelowo rezerwację miejsc na wybrane seanse. Użytkownik może przeglądać dostępne filmy, a administrator może zarządzać ich danymi.

Aplikacja wykorzystuje architekturę trójwarstwową oraz usługi chmurowe Google Cloud. Frontend został oparty na React i Vite, backend na Node.js i Express, a dane są przechowywane w bazie PostgreSQL działającej w Google Cloud SQL.

Projekt jest wdrożony i dostępny publicznie.

## 2. Cel projektu

Celem projektu jest stworzenie systemu umożliwiającego wygodne zarządzanie repertuarem i rezerwacjami miejsc kinowych z wykorzystaniem nowoczesnych technologii webowych, REST API oraz relacyjnej bazy danych w chmurze.

Projekt obejmuje również konfigurację infrastruktury chmurowej, automatyzację wdrażania, testowanie oraz monitorowanie działania aplikacji.

## 3. Funkcjonalności aplikacji

### Zaimplementowane funkcjonalności

- Wyświetlanie listy filmów.
- Pobieranie danych z bazy PostgreSQL przez REST API.
- Dodawanie nowych filmów.
- Edytowanie danych istniejących filmów.
- Usuwanie filmów.
- Walidacja danych po stronie frontendu i backendu.
- Obsługa komunikatów błędów i potwierdzeń operacji.
- Przechowywanie danych w Google Cloud SQL.
- Kontrola stanu API i połączenia z bazą danych.
- Automatyczne testy API i testy E2E.
- Automatyzacja kontroli jakości i wdrażania przez GitHub Actions.

### Planowane funkcjonalności

- Rejestracja i logowanie użytkowników.
- Przeglądanie seansów.
- Wyświetlanie szczegółów filmu i seansu.
- Interaktywny wybór miejsc na sali kinowej.
- Tworzenie i wyświetlanie rezerwacji.
- Zmiana zarezerwowanego miejsca.
- Anulowanie rezerwacji.
- Blokada zmiany miejsca na 30 minut przed rozpoczęciem seansu.

## 4. Wykorzystane technologie

| Element | Technologia |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Komunikacja | REST API, HTTPS, JSON |
| Baza danych | PostgreSQL |
| Usługa bazodanowa | Google Cloud SQL |
| Połączenie lokalne z bazą | Cloud SQL Auth Proxy |
| Hosting frontendu | Firebase Hosting |
| Środowisko backendu | Google Cloud Run |
| Sieć chmurowa | Google Cloud VPC |
| Infrastruktura jako kod | Terraform |
| Testy backendu | Node.js Test Runner |
| Testy E2E | Playwright, Chromium |
| CI/CD | GitHub Actions |
| Kontrola wersji | Git, GitHub |
| Monitoring i logi | Google Cloud Monitoring, Cloud Logging |

## 5. Architektura systemu

Aplikacja wykorzystuje architekturę trójwarstwową opartą na usługach Google Cloud.

### 5.1. Diagram architektury

```mermaid
flowchart TB
    U["Użytkownik"] -->|"HTTPS"| FH["Firebase Hosting<br/>React + Vite"]
    FH -->|"HTTPS / REST API / JSON"| CR["Google Cloud Run<br/>Node.js + Express"]
    CR -->|"Prywatna sieć VPC"| SQL[("Google Cloud SQL<br/>PostgreSQL")]

    GH["GitHub Repository"] --> GA["GitHub Actions<br/>CI/CD"]
    GA -->|"Build i deploy"| FH
    GA -->|"Build i deploy"| CR

    TF["Terraform"] -.->|"Konfiguracja infrastruktury"| GCP["Google Cloud"]
    GCP --- CR
    GCP --- SQL
```

### 5.2. Warstwy systemu

1. **Warstwa prezentacji** – React i Vite odpowiadają za interfejs użytkownika. Aplikacja jest publikowana za pomocą Firebase Hosting.
2. **Warstwa aplikacyjna** – Node.js i Express obsługują logikę aplikacji oraz udostępniają REST API uruchomione w Google Cloud Run.
3. **Warstwa danych** – PostgreSQL przechowuje informacje o filmach. Baza działa w Google Cloud SQL i komunikuje się z backendem przez prywatną sieć VPC.

### 5.3. Komunikacja i wdrażanie

Frontend komunikuje się z backendem przez HTTPS, wykorzystując REST API i format JSON. Backend wykonuje zapytania do PostgreSQL przy użyciu biblioteki `pg`.

Backend korzysta z prywatnego połączenia sieciowego z Google Cloud SQL. Instancja bazy danych nie posiada publicznego adresu IP.

Proces CI/CD realizowany przez GitHub Actions automatyzuje kontrolę jakości, testy oraz wdrażanie aplikacji. Infrastruktura chmurowa jest konfigurowana z wykorzystaniem Terraform.

## 6. Struktura projektu

kino-rezerwacje/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── controllers/
│   │   └── movieController.js
│   ├── routes/
│   │   └── movieRoutes.js
│   ├── tests/
│   │   └── server.test.js
│   ├── db.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── config/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── .env.example
│   ├── Dockerfile
│   ├── playwright.config.js
│   └── package.json
├── config/
├── docs/
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
├── .gitignore
└── README.md

## 7. Dokumentacja REST API

### Adres bazowy API

Lokalnie:

`http://localhost:3000`

W środowisku produkcyjnym:

`https://kino-backend-142480704354.europe-central2.run.app`

### Dostępne endpointy

| Metoda | Endpoint | Opis | Odpowiedź |
|---|---|---|---|
| GET | `/` | Informacja o działaniu API | 200 |
| GET | `/health` | Kontrola działania API i połączenia z bazą danych | 200 / 503 |
| GET | `/api/movies` | Pobieranie listy wszystkich filmów | 200 / 500 |
| GET | `/api/movies/:id` | Pobieranie filmu o podanym ID | 200 / 400 / 404 / 500 |
| POST | `/api/movies` | Dodawanie nowego filmu | 201 / 400 / 500 |
| PUT | `/api/movies/:id` | Aktualizacja danych filmu | 200 / 400 / 404 / 500 |
| DELETE | `/api/movies/:id` | Usuwanie filmu | 200 / 400 / 404 / 500 |

### Walidacja danych

Podczas dodawania i aktualizacji filmu API sprawdza:

- tytuł i gatunek – wymagane, nie mogą być puste;
- czas trwania – dodatnia liczba całkowita;
- ocenę – liczbę z zakresu od 0 do 10;
- identyfikator filmu – dodatnią liczbę całkowitą.

Nieprawidłowy format JSON zwraca HTTP 400. Nieobsługiwane adresy zwracają HTTP 404. W przypadku nieoczekiwanych błędów serwera zwracany jest HTTP 500.

Endpoint `/health` wykonuje zapytanie kontrolne do bazy danych. W przypadku problemów z połączeniem zwraca HTTP 503.

## 8. Uruchomienie lokalne

### Wymagania

- Node.js.
- npm.
- Git.
- Lokalna instancja PostgreSQL lub dostęp do Google Cloud SQL.
- Cloud SQL Auth Proxy – w przypadku korzystania z Google Cloud SQL.
- Odpowiednia łączność sieciowa z prywatną siecią VPC, jeśli używana jest prywatna instancja Cloud SQL.

### Krok 1. Pobranie projektu

```bash
git clone https://github.com/wrx81986/kino-rezerwacje.git
cd kino-rezerwacje
```

### Krok 2. Instalacja zależności

W katalogu `backend`:

```bash
npm ci
```

W katalogu `frontend`:

```bash
npm ci
```

### Krok 3. Konfiguracja zmiennych środowiskowych

W katalogu `backend` należy utworzyć plik `.env` na podstawie `.env.example`.

Przykładowa konfiguracja:

```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=kino_db
DB_USER=kino_app
DB_PASSWORD=twoje_haslo
```

W katalogu `frontend` należy utworzyć plik `.env.local`:

```env
VITE_API_URL=http://localhost:3000/api
```

Należy uzupełnić dane dostępowe do własnej instancji bazy danych. Poufne dane nie mogą być umieszczane w repozytorium GitHub.

### Krok 4. Przygotowanie bazy danych

Można wykorzystać lokalną instancję PostgreSQL albo Google Cloud SQL.

W przypadku lokalnej bazy danych należy przygotować bazę `kino_db`, użytkownika oraz wymaganą tabelę `movies`.

W przypadku korzystania z Google Cloud SQL należy uruchomić Cloud SQL Auth Proxy.

W katalogu `backend`, jeśli dostępny jest plik `cloud-sql-proxy.exe`:

```powershell
.\cloud-sql-proxy.exe --private-ip kino-rezerwacje:europe-central2:kino-postgres
```

**Ważne:** instancja Cloud SQL korzysta z prywatnego adresu IP. Samo uruchomienie Cloud SQL Auth Proxy nie zapewnia komputerowi dostępu do prywatnej sieci VPC. Komputer musi mieć odpowiednią łączność sieciową z tą siecią, np. przez skonfigurowany VPN lub inne środowisko z dostępem do VPC.

Jeżeli nie ma takiej łączności, do lokalnego uruchomienia projektu należy wykorzystać lokalną instancję PostgreSQL.

### Krok 5. Uruchomienie backendu

W osobnym terminalu, w katalogu `backend`:

```bash
npm start
```

Serwer API będzie dostępny pod adresem:

`http://localhost:3000`

### Krok 6. Uruchomienie frontendu

W osobnym terminalu, w katalogu `frontend`:

```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem:

`http://localhost:5173`

### 8.1. Wersja produkcyjna – Live Demo

Projekt jest wdrożony i dostępny publicznie w usługach Google Cloud i Firebase.

| Usługa | Adres |
|---|---|
| Aplikacja frontendowa | https://kino-rezerwacje.web.app |
| Backend REST API | https://kino-backend-142480704354.europe-central2.run.app |
| Kontrola zdrowia API | https://kino-backend-142480704354.europe-central2.run.app/health |
| Lista filmów | https://kino-backend-142480704354.europe-central2.run.app/api/movies |

Frontend komunikuje się z backendem przez HTTPS. Backend pobiera dane filmów z bazy PostgreSQL działającej w Google Cloud SQL.

## 9. Zmienne środowiskowe i bezpieczeństwo

Konfiguracja aplikacji jest przechowywana w zmiennych środowiskowych.

Wykorzystywane zmienne:

| Zmienna | Opis |
|---|---|
| `VITE_API_URL` | Adres REST API wykorzystywany przez frontend |
| `DB_HOST` | Adres serwera bazy danych |
| `DB_PORT` | Port PostgreSQL |
| `DB_NAME` | Nazwa bazy danych |
| `DB_USER` | Użytkownik bazy danych |
| `DB_PASSWORD` | Hasło użytkownika bazy danych |

Przykładowe pliki konfiguracyjne:

- `backend/.env.example`
- `frontend/.env.example`

Pliki zawierające poufne dane, takie jak `.env` i `.env.local`, są wykluczone z repozytorium za pomocą `.gitignore`.

W repozytorium nie należy umieszczać prawdziwych haseł, kluczy ani danych uwierzytelniających.

## 10. Infrastruktura i wdrożenie

Projekt wykorzystuje następujące usługi Google Cloud i Firebase:

- **Firebase Hosting** – hosting aplikacji frontendowej.
- **Google Cloud Run** – środowisko uruchomieniowe backendu REST API.
- **Google Cloud SQL** – zarządzana instancja PostgreSQL.
- **Google Cloud VPC** – prywatna sieć wirtualna umożliwiająca komunikację backendu z bazą danych.
- **Cloud SQL Auth Proxy** – narzędzie umożliwiające lokalne połączenie z Cloud SQL.
- **Terraform** – konfiguracja i zarządzanie infrastrukturą jako kodem.
- **GitHub Actions** – automatyzacja testów, kontroli jakości i wdrażania.

Frontend jest publikowany w Firebase Hosting, natomiast backend działa w Google Cloud Run. Baza danych PostgreSQL działa w Google Cloud SQL i korzysta z prywatnego adresu IP.

Proces CI/CD automatyzuje budowanie aplikacji, uruchamianie testów i wdrażanie zmian do środowiska produkcyjnego.

### Aktywna aplikacja – Live URL

- **Frontend:** https://kino-rezerwacje.web.app
- **Backend API:** https://kino-backend-142480704354.europe-central2.run.app
- **Kontrola zdrowia API:** https://kino-backend-142480704354.europe-central2.run.app/health
- **Lista filmów:** https://kino-backend-142480704354.europe-central2.run.app/api/movies

## 11. Kontrola wersji

Kod źródłowy projektu jest przechowywany w repozytorium GitHub:

https://github.com/wrx81986/kino-rezerwacje

Główną gałęzią projektu jest `main`.

Zmiany w kodzie są zapisywane za pomocą commitów i przesyłane do zdalnego repozytorium. Projekt wykorzystuje gałęzie robocze, pull requesty oraz kontrolę poprawności zmian za pomocą GitHub Actions.

Wersja `v1.0.0` została opublikowana jako pierwsze stabilne wydanie projektu.

## 12. Autor i role

**Autor:** Igor Jarczewski

Projekt indywidualny realizowany w ramach przedmiotu Projekt Zespołowy.

| Rola | Zakres odpowiedzialności |
|---|---|
| Project Owner | Planowanie, organizacja i rozwój projektu |
| Full-Stack Developer | Implementacja frontendu i backendu |
| Backend Developer | REST API, Node.js, Express i integracja z PostgreSQL |
| Frontend Developer | Interfejs użytkownika React i Vite |
| Cloud / DevOps Engineer | Google Cloud, Firebase, Cloud Run, Cloud SQL, Terraform i CI/CD |
| QA Engineer | Testy API, testy E2E i kontrola jakości |
| Technical Writer | Dokumentacja projektu i instrukcje uruchomienia |

## 13. Bezpieczeństwo infrastruktury i reguły dostępu

Projekt wykorzystuje zarządzane usługi Google Cloud i Firebase. Kontrola dostępu do poszczególnych warstw odbywa się za pomocą konfiguracji sieciowej VPC, ustawień usług oraz uprawnień IAM.

### 13.1. Warstwa prezentacji – Firebase Hosting

Firebase Hosting udostępnia aplikację frontendową przez HTTPS.

| Element | Konfiguracja |
|---|---|
| HTTPS | Publiczny dostęp do aplikacji przez port 443 |
| HTTP | Przekierowanie na HTTPS |
| Komunikacja z API | Żądania HTTPS z przeglądarki do Cloud Run |

Firebase Hosting jest usługą zarządzaną. Reguły ruchu są obsługiwane przez platformę, bez konieczności konfigurowania własnej maszyny wirtualnej ani grupy reguł firewall.

### 13.2. Warstwa aplikacyjna – Cloud Run

| Element | Konfiguracja |
|---|---|
| Usługa | `kino-backend` |
| Dostęp | Publiczny |
| Ingress | `all` |
| Uprawnienie wywoływania | `roles/run.invoker` dla `allUsers` |
| Protokół komunikacji | HTTPS |
| Połączenie z bazą | Prywatna sieć VPC |
| Konto usługi | `kino-backend-runtime` |

Usługa Cloud Run korzysta z sieci `kino-vpc` i podsieci `kino-app-subnet`. Ruch do prywatnych zakresów adresowych jest kierowany przez VPC.

Backend posiada publiczny punkt dostępu, ponieważ frontend Firebase komunikuje się z REST API bezpośrednio z przeglądarki. Dostęp do wywoływania usługi jest obecnie przyznany przez rolę IAM `roles/run.invoker` dla `allUsers`.

Jest to świadoma konfiguracja obecnej architektury. Oznacza to, że samo korzystanie z Firebase Hosting nie ogranicza możliwości wywoływania API do użytkowników tej aplikacji.

Usługa korzysta z dedykowanego konta `kino-backend-runtime`, któremu przyznano rolę `roles/cloudsql.client` niezbędną do komunikacji z bazą danych.

Cloud Run jest usługą zarządzaną, dlatego nie udostępnia tradycyjnego dostępu administracyjnego SSH ani RDP do maszyny wirtualnej.

### 13.3. Warstwa danych – Google Cloud SQL

| Element | Konfiguracja |
|---|---|
| Instancja | `kino-postgres` |
| Silnik | PostgreSQL |
| Adres prywatny | `172.28.18.3` |
| Sieć | `kino-vpc` |
| Publiczny adres IP | Wyłączony |
| Dozwolone publiczne adresy IP | Brak skonfigurowanych `authorizedNetworks` |
| Tryb SSL | `ENCRYPTED_ONLY` |

Instancja Cloud SQL `kino-postgres` nie posiada publicznego adresu IP. Dostęp do bazy odbywa się przez prywatny adres `172.28.18.3` w sieci `kino-vpc`.

Połączenia z bazą wymagają szyfrowania. Dostęp do Cloud SQL jest realizowany przez backend Cloud Run z wykorzystaniem dedykowanego konta usługi.

### 13.4. Podsumowanie zabezpieczeń

- Baza PostgreSQL jest niedostępna bezpośrednio z publicznego Internetu.
- Komunikacja z aplikacją i API odbywa się przez HTTPS.
- Żądania HTTP są przekierowywane na HTTPS.
- Cloud Run nie udostępnia tradycyjnych portów administracyjnych SSH (22) ani RDP (3389).
- Backend korzysta z dedykowanego konta usługi z ograniczonymi uprawnieniami.
- Dostęp do Cloud SQL odbywa się przez prywatną sieć VPC.
- Usługi Firebase Hosting, Cloud Run i Cloud SQL korzystają z zarządzanych mechanizmów bezpieczeństwa Google Cloud.

**Uwaga architektoniczna:** backend jest publicznie dostępny, ponieważ aplikacja frontendowa wywołuje jego API bezpośrednio. Ograniczenie dostępu wyłącznie do warstwy prezentacji wymagałoby zmiany architektury, np. zastosowania pośredniczącego backendu lub dodatkowego mechanizmu uwierzytelniania.

## 14. Monitoring, logi i kontrola kosztów

### 14.1. Alert budżetowy Google Cloud

W projekcie skonfigurowano miesięczny budżet Google Cloud:

| Parametr | Wartość |
|---|---|
| Nazwa | `kino-rezerwacje-monthly-budget-200PLN` |
| Budżet miesięczny | 200 PLN |
| Próg ostrzegawczy | 50% – 100 PLN |
| Próg ostrzegawczy | 90% – 180 PLN |
| Próg ostrzegawczy | 100% – 200 PLN |

Powiadomienia e-mail są wysyłane do administratorów rozliczeń i właścicieli projektu.

Alerty informują o wykorzystaniu budżetu, ale nie ograniczają automatycznie wydatków ani nie zatrzymują usług. Dane rozliczeniowe mogą być aktualizowane z opóźnieniem.

### 14.2. Centralne logowanie

Do monitorowania aplikacji wykorzystano Google Cloud Logging.

Logi backendu są dostępne w Logs Explorer dla zasobu Cloud Run – usługa `kino-backend`.

Logi bazy danych są dostępne dla zasobu Cloud SQL – instancja `kino-postgres`.

Oba strumienie logów można przeglądać i filtrować w jednym miejscu za pomocą Logs Explorer.

Przykładowe zapytanie:

```text
resource.type=("cloud_run_revision" OR "cloudsql_database")
```

### 14.3. Endpoint kontroli zdrowia API

Backend udostępnia endpoint:

`https://kino-backend-142480704354.europe-central2.run.app/health`

Endpoint wykonuje zapytanie kontrolne do PostgreSQL (`SELECT 1`) i zwraca informację o stanie aplikacji oraz połączenia z bazą danych.

Przykładowa poprawna odpowiedź HTTP 200:

```json
{
  "status": "ok",
  "database": "connected"
}
```

W przypadku problemu z połączeniem z bazą danych endpoint zwraca HTTP 503 oraz informację o niedostępności bazy.

### 14.4. Dashboard Google Cloud Monitoring

Utworzono dashboard `Kino Rezerwacje – Monitoring`.

Dashboard zawiera trzy wykresy monitorujące usługę Cloud Run `kino-backend`:

| Wykres | Monitorowana wartość |
|---|---|
| Backend – CPU Utilization | Wykorzystanie procesora kontenera |
| Backend – Memory Utilization | Wykorzystanie pamięci RAM kontenera |
| Backend – API Response Time | Czas odpowiedzi żądań API |

Wykresy wykorzystują metryki Google Cloud Monitoring i filtrują dane dla usługi `kino-backend`.

Dashboard umożliwia obserwowanie wykorzystania zasobów oraz czasu odpowiedzi API.

## 15. Testy automatyczne i kontrola jakości

Projekt wykorzystuje automatyczne testy backendu oraz testy end-to-end (E2E) frontendu. Testy są uruchamiane lokalnie oraz w procesie GitHub Actions.

### 15.1. Testy API backendu

Testy backendu wykorzystują wbudowany moduł `node:test` i sprawdzają między innymi:

- poprawność odpowiedzi endpointów REST API;
- statusy HTTP i nagłówki odpowiedzi;
- pobieranie, dodawanie, edycję i usuwanie filmów;
- walidację danych wejściowych;
- obsługę nieistniejących zasobów i błędnych żądań;
- obsługę błędów połączenia z bazą danych.

Uruchomienie testów lokalnie:

```bash
cd backend
npm ci
npm test
```

### 15.2. Testy E2E frontendu – Playwright

Do automatycznego testowania interfejsu wykorzystano Playwright z przeglądarką Chromium.

Scenariusz E2E sprawdza podstawową ścieżkę użytkownika:

1. Wyświetlenie listy filmów.
2. Dodanie nowego filmu.
3. Edycję dodanego filmu.
4. Usunięcie filmu.

Test korzysta z mockowanego API, dlatego nie modyfikuje danych w produkcyjnej bazie PostgreSQL.

Uruchomienie testów lokalnie:

```bash
cd frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

### 15.3. Raporty z testów

Playwright generuje raport HTML, który można otworzyć poleceniem:

```bash
npx playwright show-report
```

W przypadku niepowodzenia testów Playwright może zapisać materiały diagnostyczne, w tym zrzuty ekranu, nagrania wideo i ślady wykonania testu (trace).

### 15.4. Testy w GitHub Actions

Proces CI/CD uruchamia automatycznie następujące zadania:

| Zadanie | Zakres |
|---|---|
| Frontend Build | Instalacja zależności, kontrola jakości kodu i budowanie frontendu |
| Backend Tests | Instalacja zależności i testy backendu |
| E2E Tests | Uruchomienie testów interfejsu w przeglądarce Chromium |
| Deploy to Google Cloud | Wdrożenie aplikacji po poprawnym zakończeniu wcześniejszych zadań |

Wdrożenie aplikacji jest uzależnione od poprawnego zakończenia zadań frontend, backend i E2E. Zadanie wdrażania jest uruchamiane po zmianach na gałęzi `main`.

Wyniki testów można sprawdzić w zakładce **Actions** repozytorium GitHub.

Raport Playwright oraz dostępne materiały diagnostyczne są publikowane jako artefakty GitHub Actions. Ich dostępność zależy od tego, jakie pliki zostały wygenerowane i przesłane w danym uruchomieniu workflow. Skonfigurowany okres przechowywania artefaktów wynosi 7 dni.

Zielony status oznacza poprawne zakończenie danego zadania. Czerwony status oznacza błąd wymagający analizy logów i raportów testowych.
