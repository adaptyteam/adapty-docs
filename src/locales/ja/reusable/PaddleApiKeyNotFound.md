
リクエストが失敗しました。[**App settings** > **Paddle**](https://app.adapty.io/settings/paddle) タブの **API key** が正しくありません。値が正確であり、正しいアプリに紐付けられていることを確認してください。

#### Body

| Parameter   | Type    | Description                                                  |
| ----------- | ------- | ------------------------------------------------------------ |
| errors      | Object  | <ul><li> **source**: (string) 常に `non_field_errors`。</li><li> **errors**: エラーの説明。 </li></ul> |
| error_code  | String  | エラーの短い名前。指定可能な値: `paddle_api_key_not_found`。 |
| status_code | Integer | HTTP ステータス。常に `400`。                                |

#### レスポンス例

```json showLineNumbers
{
  "errors": [
    {
      "source": "non_field_errors",
      "errors": [
        "Paddle API key not found"
      ]
    }
  ],
  "error_code": "paddle_api_key_not_found",
  "status_code": 400
}
```

