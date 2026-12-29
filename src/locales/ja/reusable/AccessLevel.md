
| パラメーター                   | 型            | 必須 | Null許容 | 説明                                                  |
| :---------------------------- | :------------ | -------- | -------- | :----------------------------------------------------------- |
| access_level_id               | String        | Yes      | No       | Adapty ダッシュボードで設定したアクセスレベルのID。 |
| store                         | String        | Yes      | No       | 購入によってアクセスが付与された場合、`store` は決済を処理したストアを示します。例: `app_store`、`play_store`、`stripe`、または[カスタムストア](custom-store)の **Store ID**。Adapty ダッシュボードまたは [Grant access level](api-adapty/operations/grantAccessLevel) エンドポイントからアクセスを付与した場合は `adapty` になります。 |
| store_product_id              | String        | Yes      | No       | このアクセスレベルを解放したアプリストア（App Store、Google Play、Stripe など）のプロダクトID。 |
| store_base_plan_id            | String        | Yes      | Yes      | Google Play の[ベースプランID](https://support.google.com/googleplay/android-developer/answer/12154973)、または Stripe の[価格ID](https://docs.stripe.com/products-prices/how-products-and-prices-work#use-products-and-prices)。 |
| store_transaction_id          | String        | Yes      | No       | アプリストア（App Store、Google Play、Stripe など）のトランザクションID。 |
| store_original_transaction_id | String        | Yes      | No       | サブスクリプションの場合、最初の購入とすべての更新を紐付けるオリジナルトランザクションID。Set transaction で報告する買い切り購入の場合、`store_original_transaction_id` と `store_transaction_id` は同一になります。 |
| offer                         | Object | Yes      | No       | [Offer](server-side-api-objects#offer) オブジェクト。顧客がアクセスレベルを持っていない場合は `null` になることがあります。 |
| environment                   | String        | No       | No       | アクセスを付与したトランザクションの環境。選択肢: `Sandbox`、`Production`。 |
| starts_at                     | ISO 8601 date | Yes      | Yes      | アクセスレベルが有効になる日時。将来の日時になる場合があります。 |
| purchased_at                  | ISO 8601 date | Yes      | No       | アクセスレベルに対する最新の購入日時。 |
| originally_purchased_at       | ISO 8601 date | Yes      | No       | サブスクリプションの場合、`store_original_transaction_id` に紐付いたチェーン内の最初の（オリジナルの）購入日時。 |
| expires_at                    | ISO 8601 date | Yes      | Yes      | アクセスレベルの有効期限の日時。過去の日時になる場合や、永続アクセスの場合は `null` になります。 |
| renewal_cancelled_at          | ISO 8601 date | Yes      | Yes      | サブスクリプションの自動更新がオフになった日時。サブスクリプション自体はまだ有効な場合があります（自動更新されないだけです）。ユーザーがサブスクリプションを再有効化した場合は `null` にセットされます。 |
| billing_issue_detected_at     | ISO 8601 date | Yes      | Yes      | 請求の問題（カード決済の失敗など）が検出された日時。サブスクリプションはまだ有効な場合があります。その後、決済が成功した場合はクリアされます。 |
| is_in_grace_period            | Boolean       | Yes      | No       | サブスクリプションが[グレース期間](https://developer.apple.com/news/?id=09122019c)中かどうかを示します（自動更新サブスクリプションのみ）。 |
| cancellation_reason           | String        | Yes      | Yes      | キャンセル理由。選択肢: `voluntarily_cancelled`、`billing_error`、`price_increase`、`product_was_not_available`、`refund`、`upgraded`、`unknown`。 |
