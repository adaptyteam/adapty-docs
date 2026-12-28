 

リクエストは次の2つのいずれかの理由で失敗しました：[App settings](https://app.adapty.io/settings/paddle) の Paddle 認証情報が正しくないか、指定したトークンが無効です。以下を確認してください：

1. [**App settings** > **Paddle**](https://app.adapty.io/settings/paddle) タブの **API key** が正しく、対象のアプリに紐づいていること。
2. 使用している `paddle_token` がアプリに存在し、リクエスト内にタイポがないこと。

#### Body

| パラメーター | 型      | 説明                                                         |
| ------------ | ------- | ------------------------------------------------------------ |
| errors       | Object  | <ul><li> **source**: (string) 常に `non_field_errors`。</li><li> **errors**: エラーの説明。 </li></ul> |
| error_code   | String  | エラーの短い名称。可能な値: `invalid_paddle_credentials_or_purchase_not_found`。 |
| status_code  | Integer | HTTP ステータス。常に `400`。                                |

#### レスポンス例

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

