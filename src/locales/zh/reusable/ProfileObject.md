
| 参数 | 类型 | 可为空 | 描述 |
| ----------------- | ---------- | ------------------ | ------------------------------------------------------------ |
| app_id            | String     | :heavy_minus_sign: | 您应用的内部 ID。 |
| profile_id        | UUID       | :heavy_minus_sign: | Adapty 用户画像 ID。您可以在 [**Profiles & Segments** > **Profiles**](https://app.adapty.io/profiles/users) 的用户画像页面 **Details** 部分查看，显示为 **Adapty ID (Profile ID)**。 |
| customer_user_id  | String     | :heavy_plus_sign:  | 您系统中的用户 ID。您可以在 [**Profiles & Segments** > **Profiles**](https://app.adapty.io/profiles/users) 的用户画像页面 **Attributes** 部分查看，显示为 **Customer user ID**。仅当您通过 Adapty SDK 在移动应用代码中[识别用户](identifying-users)后才会生效。 |
| total_revenue_usd | Float      | :heavy_minus_sign: | 浮点数，表示该用户画像累计获得的 USD 总收入。 |
| segment_hash      | String     | :heavy_minus_sign: | 内部参数。                                          |
| timestamp         | Integer    | :heavy_minus_sign: | 响应时间（毫秒），用于解决竞态条件。 |
| custom_attributes | Array      | :heavy_minus_sign: | <p>每个用户画像最多可设置 30 个自定义属性。如果提供 `custom_attributes` 数组，则至少需要包含一个属性键。</p><p>**Key：** 键必须为字符串，长度不超过 30 个字符，仅允许使用字母、数字、短横线、点和下划线。</p><p>**Value：** 属性值长度不超过 30 个字符，仅支持字符串和浮点数，布尔值将被转换为浮点数。发送空值或 null 可删除该属性。</p> |
| access_levels     | Array      | :heavy_plus_sign:  | [访问等级](server-side-api-objects#access-level) 对象数组。如果用户没有任何访问等级，可为 null。 |
| subscriptions     | Array      | :heavy_minus_sign: | [订阅](server-side-api-objects#subscription) 对象数组。包含订阅记录以及订阅时长为 **Lifetime** 的产品购买记录。如果用户均无，则为空数组。 |
| non_subscriptions | Array      | :heavy_minus_sign: | [非订阅](server-side-api-objects#non-subscription) 对象数组。包含订阅时长为 **Non-subscription** 或 **Consumable** 的产品购买记录。永久授权购买记录存放在 `subscriptions` 中。如果用户没有此类购买记录，则为空数组。 |