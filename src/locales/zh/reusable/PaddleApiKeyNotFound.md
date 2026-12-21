
由于 [**App settings** > **Paddle**](https://app.adapty.io/settings/paddle) 标签页上的 **API key** 不正确，请求失败。请确认其准确性，并确保其与正确的应用关联。

#### Body

| Parameter   | Type    | Description                                                  |
| ----------- | ------- | ------------------------------------------------------------ |
| errors      | Object  | <ul><li> **source**: (string) 固定值为 `non_field_errors`。</li><li> **errors**: 错误描述。 </li></ul> |
| error_code  | String  | 错误简称。可能的值：`paddle_api_key_not_found`。 |
| status_code | Integer | HTTP 状态码。固定值为 `400`。                                   |

#### 响应示例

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

