
| 参数                            | 类型          | 必填 | 可为空 | 描述                                                  |
| :---------------------------- | :------------ | ---- | ------ | :----------------------------------------------------------- |
| access_level_id               | String        | 是   | 否     | 在 Adapty 看板中设置的付费访问等级 ID。 |
| store                         | String        | 是   | 否     | 如果某次购买授予了访问权限，`store` 标识处理该付款的商店。示例包括 `app_store`、`play_store`、`stripe`，以及您的[自定义商店](custom-store)的 **Store ID**。如果您通过 Adapty 看板或 [Grant access level](api-adapty/operations/grantAccessLevel) 接口授予访问权限，则 `store` 为 `adapty`。 |
| store_product_id              | String        | 是   | 否     | 解锁此访问等级的应用商店（如 App Store、Google Play、Stripe）中的产品 ID。 |
| store_base_plan_id            | String        | 是   | 是     | Google Play 中的[基础方案 ID](https://support.google.com/googleplay/android-developer/answer/12154973) 或 Stripe 中的[价格 ID](https://docs.stripe.com/products-prices/how-products-and-prices-work#use-products-and-prices)。 |
| store_transaction_id          | String        | 是   | 否     | 应用商店（App Store、Google Play、Stripe 等）中的交易 ID。 |
| store_original_transaction_id | String        | 是   | 否     | 对于订阅，原始交易 ID 关联首次购买及所有续订记录。对于通过 Set transaction 上报的一次性购买，`store_original_transaction_id` 与 `store_transaction_id` 相同。 |
| offer                         | Object        | 是   | 否     | [Offer](server-side-api-objects#offer) 对象。如果用户没有任何访问等级，则可为 `null`。 |
| environment                   | String        | 否   | 否     | 授予访问权限的交易所在环境。可选值：`Sandbox`、`Production`。 |
| starts_at                     | ISO 8601 date | 是   | 是     | 访问等级生效的日期时间，可能是未来的某个时间。 |
| purchased_at                  | ISO 8601 date | 是   | 否     | 该访问等级最近一次购买的日期时间。 |
| originally_purchased_at       | ISO 8601 date | 是   | 否     | 对于订阅，这是与 `store_original_transaction_id` 关联的链条中首次（原始）购买的日期时间。 |
| expires_at                    | ISO 8601 date | 是   | 是     | 访问等级过期的日期时间。可能是过去的时间，永久授权则为 `null`。 |
| renewal_cancelled_at          | ISO 8601 date | 是   | 是     | 订阅关闭自动续订的日期时间。订阅可能仍处于有效期内，只是不会再自动续订。如果用户重新激活订阅，则重置为 `null`。 |
| billing_issue_detected_at     | ISO 8601 date | 是   | 是     | 发现扣款问题（如银行卡扣费失败）的日期时间。订阅可能仍处于有效期内。如果后续付款成功，此字段将被清除。 |
| is_in_grace_period            | Boolean       | 是   | 否     | 表示订阅是否处于[宽限期](https://developer.apple.com/news/?id=09122019c)（仅适用于自动续订订阅）。 |
| cancellation_reason           | String        | 是   | 是     | 取消原因，可选值包括：`voluntarily_cancelled`、`billing_error`、`price_increase`、`product_was_not_available`、`refund`、`upgraded`、`unknown`。 |
