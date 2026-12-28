 

İstek iki nedenlerden biriyle başarısız oldu: [App settings](https://app.adapty.io/settings/paddle) bölümündeki Paddle kimlik bilgileri hatalı ya da sağlanan token geçersiz. Lütfen aşağıdakileri kontrol edin:

1. [**App settings** > **Paddle**](https://app.adapty.io/settings/paddle) sekmesindeki **API key** doğru ve doğru uygulamaya ait.
2. Kullandığınız `paddle_token` uygulamada mevcut ve isteğinizde yazım hatası yok.

#### Body

| Parametre   | Tür     | Açıklama                                                     |
| ----------- | ------- | ------------------------------------------------------------ |
| errors      | Object  | <ul><li> **source**: (string) Her zaman `non_field_errors`.</li><li> **errors**: Hatanın açıklaması. </li></ul> |
| error_code  | String  | Kısa hata adı. Olası değer: `invalid_paddle_credentials_or_purchase_not_found`. |
| status_code | Integer | HTTP durumu. Her zaman `400`.                                |

#### Yanıt örneği

```json showLineNumbers
{
  "errors": [
    {
      "source": "non_field_errors",
      "errors": [
        "Invalid Paddle credentials or purchase not found"
      ]
    }
  ],
  "error_code": "invalid_paddle_credentials_or_purchase_not_found",
  "status_code": 400
}
```

