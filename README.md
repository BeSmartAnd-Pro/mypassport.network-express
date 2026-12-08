# mypassport dla Express

## Instalacja

Wymaga Express 5 i Node.js 22.12 lub nowszego.

```sh
npm install @besmartandpro/mypassport.network-express
```

## Logowanie

Skonfiguruj `LoginFlow` i magazyn sesji logowania według [README klienta JS](https://github.com/BeSmartAnd-Pro/mypassport.network-client-js#sesje-logowania-w-redis). Zarejestruj ten sam adres callbacku w portalu mypassport i w `flow.redirectUri`.

```ts
import express from 'express';
import {createMyPassportHandlers} from '@besmartandpro/mypassport.network-express';
const app = express();
const handlers = createMyPassportHandlers({
  flow,
  successPath:'/konto',
  async onLogin(result, req, res) {
    // Powiąż lokalnego użytkownika po result.identity.issuer + subject.
    // Utwórz lokalną sesję przez własny mechanizm logowania.
    // Tokeny result.tokens zapisz wyłącznie na backendzie.
  },
});
app.get('/auth/mypassport', handlers.login);
app.get('/auth/mypassport/callback', handlers.callback);
```

Po udanym logowaniu adapter przekierowuje na lokalny `successPath`. Przy błędzie callback zwraca HTTP 400. Adapter usuwa cookie logowania w obu przypadkach.

W `onLogin` zapisz lokalną sesję. Odpowiedź HTTP wysyła adapter. Jeśli używasz `express-session`, poczekaj najpierw na `req.session.regenerate()`, a potem na `req.session.save()`. W produkcji używaj serwerowego magazynu sesji.

Ustaw adres przycisku logowania na `/auth/mypassport`.

## Edytor adresu

`addresses:write` pozwala otworzyć edytor mypassport przez `POST /api/widget-sessions`. Nie umożliwia bezpośredniego zapisu adresu przez REST ani GraphQL. Użytkownik zapisuje zmiany w oknie mypassport; odczyt wyniku wymaga osobnego `addresses:read`.
