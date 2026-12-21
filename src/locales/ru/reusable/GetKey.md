
Чтобы получить **Public SDK key**:

1. Откройте дашборд Adapty и перейдите в [**App settings** > **General**](https://app.adapty.io/settings/general).
2. В карточке **API keys** скопируйте **Public SDK key** (не секретный ключ).
3. Замените `"YOUR_PUBLIC_SDK_KEY"` в коде.

Или получите его программно с помощью [Adapty CLI](developer-cli):

```
npm install -g adapty
adapty auth login
adapty apps list
```

Или напрямую:

```
npx adapty auth login
adapty apps list
```

- Используйте **Public SDK key** для инициализации Adapty — **Secret key** предназначен только для [серверного API](getting-started-with-server-side-api).
- **SDK keys** уникальны для каждого приложения, поэтому при наличии нескольких приложений убедитесь, что выбрали нужный ключ.
