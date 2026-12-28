
Pour obtenir votre **Public SDK key** :

1. Accédez à Adapty Dashboard et rendez-vous dans [**App settings** > **General**](https://app.adapty.io/settings/general).
2. Dans la carte **API keys**, copiez la **Public SDK key** (et non la clé secrète).
3. Remplacez `"YOUR_PUBLIC_SDK_KEY"` dans le code.

Ou obtenez-la de manière programmatique avec [l'Adapty CLI](developer-cli) :

```
npm install -g adapty
adapty auth login
adapty apps list
```

Ou directement :

```
npx adapty auth login
adapty apps list
```

- Veillez à utiliser la **Public SDK key** pour l'initialisation d'Adapty ; la **Secret key** est réservée à [l'API côté serveur](getting-started-with-server-side-api) uniquement.
- Les **SDK keys** sont uniques pour chaque application ; si vous en avez plusieurs, assurez-vous de choisir la bonne.
