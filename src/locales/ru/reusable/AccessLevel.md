
| Parameter                     | Type          | Required | Nullable | Description                                                  |
| :---------------------------- | :------------ | -------- | -------- | :----------------------------------------------------------- |
| access_level_id               | String        | Yes      | No       | ID уровня доступа, настроенного в дашборде Adapty. |
| store                         | String        | Yes      | No       | Если доступ был предоставлен в результате покупки, `store` указывает стор, обработавший платёж. Примеры: `app_store`, `play_store`, `stripe`, а также **Store ID** вашего [кастомного стора](custom-store). Если доступ был предоставлен через дашборд Adapty или эндпоинт [Grant access level](api-adapty/operations/grantAccessLevel), `store` равен `adapty`. |
| store_product_id              | String        | Yes      | No       | ID продукта в сторе приложений (App Store, Google Play, Stripe и т.д.), который открыл этот уровень доступа. |
| store_base_plan_id            | String        | Yes      | Yes      | [ID базового плана](https://support.google.com/googleplay/android-developer/answer/12154973) в Google Play или [ID цены](https://docs.stripe.com/products-prices/how-products-and-prices-work#use-products-and-prices) в Stripe. |
| store_transaction_id          | String        | Yes      | No       | ID транзакции в сторе приложений (App Store, Google Play, Stripe и т.д.). |
| store_original_transaction_id | String        | Yes      | No       | Для подписки оригинальный ID транзакции связывает первую покупку со всеми последующими продлениями. Для разовой покупки, переданной через Set transaction, `store_original_transaction_id` и `store_transaction_id` совпадают. |
| offer                         | Object | Yes      | No       | Объект [Offer](server-side-api-objects#offer). Может быть `null`, если у пользователя нет активных уровней доступа. |
| environment                   | String        | No       | No       | Среда транзакции, предоставившей доступ. Варианты: `Sandbox`, `Production`. |
| starts_at                     | ISO 8601 date | Yes      | Yes      | Дата и время, когда уровень доступа становится активным. Может быть в будущем. |
| purchased_at                  | ISO 8601 date | Yes      | No       | Дата и время последней покупки для данного уровня доступа. |
| originally_purchased_at       | ISO 8601 date | Yes      | No       | Для подписок — дата и время самой первой (оригинальной) покупки в цепочке, привязанной к `store_original_transaction_id`. |
| expires_at                    | ISO 8601 date | Yes      | Yes      | Дата и время истечения уровня доступа. Может быть в прошлом или `null` для пожизненного доступа. |
| renewal_cancelled_at          | ISO 8601 date | Yes      | Yes      | Дата и время отключения автопродления подписки. Подписка при этом может оставаться активной — просто не будет продлеваться автоматически. Сбрасывается в `null`, если пользователь восстанавливает автопродление. |
| billing_issue_detected_at     | ISO 8601 date | Yes      | Yes      | Дата и время обнаружения проблемы с оплатой (например, неудачного списания с карты). Подписка при этом может оставаться активной. Очищается, если платёж впоследствии проходит успешно. |
| is_in_grace_period            | Boolean       | Yes      | No       | Указывает, находится ли подписка в [льготном периоде](https://developer.apple.com/news/?id=09122019c) (только для автопродляемых подписок). |
| cancellation_reason           | String        | Yes      | Yes      | Причина отмены. Возможные значения: `voluntarily_cancelled`, `billing_error`, `price_increase`, `product_was_not_available`, `refund`, `upgraded`, `unknown`. |
