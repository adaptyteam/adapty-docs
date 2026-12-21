 

请求失败的原因有两种：[App settings](https://app.adapty.io/settings/paddle) 中的 Paddle 凭证不正确，或者提供的令牌无效。请检查以下内容：

1. [**App settings** > **Paddle**](https://app.adapty.io/settings/paddle) 标签页中的 **API key** 正确无误，且归属于正确的应用。
2. 你使用的 `paddle_token` 在应用中存在，且请求中没有拼写错误。

#### Body

| 参数        | 类型    | 描述                                                         |
| ----------- | ------- | ------------------------------------------------------------ |
| errors      | Object  | <ul><li> **source**：（字符串）固定值 `non_field_errors`。</li><li> **errors**：错误描述。 </li></ul> |
| error_code  | String  | 错误简称。可能的值：`invalid_paddle_credentials_or_purchase_not_found`。 |
| status_code | Integer | HTTP 状态码。固定值 `400`。                                  |

#### 响应示例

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

