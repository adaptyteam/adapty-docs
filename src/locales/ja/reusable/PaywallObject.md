
ペイウォールに関する情報を含むオブジェクトです。

#### プロパティ

| 名前          | 型               | 必須               | 説明                                                  |
| ------------- | ---------------- | ------------------ | ------------------------------------------------------------ |
| placement_id  | String           | :heavy_plus_sign:  | このペイウォールが表示される[プレースメント](placements)のID。Adapty ダッシュボードでプレースメントを作成する際に設定します。 |
| variation_id  | String(uuid)     | :heavy_plus_sign:  | このペイウォールに紐付いた購入を追跡するためのバリアションIDです。 |
| paywall_id    | String(uuid)     | :heavy_plus_sign:  | ペイウォールの一意の識別子です。                        |
| ab_test_name  | String           | :heavy_minus_sign: | 親となる A/B テストの名前です。                             |
| paywall_name  | String           | :heavy_plus_sign:  | Adapty ダッシュボードで定義されたペイウォールの名前です。 |
| products      | Array of objects | :heavy_plus_sign:  | ペイウォールのプロダクト情報を含む[Products](server-side-api-objects#product)オブジェクトの配列です。 |
| remote_config | JSON             | :heavy_minus_sign: | ペイウォールの完全な[リモートコンフィグ](customize-paywall-with-remote-config)を含むJSON形式の[RemoteConfig](web-api-objects#remoteconfig-object)オブジェクトです。 |

#### 例

```json showLineNumbers title="JSON"
{
  "placement_id": "PaywallPlacementId",
  "variation_id": "00000000-0000-0000-0000-000000000000",
  "paywall_id": "InternalPaywallId",
  "ab_test_name": "Existing Offer | Improved Offer",
  "paywall_name": "Used Paywall",
  "products": [
    {
      "title": "Monthly Subscription w/o Trial",
      "is_consumable": true,
      "adapty_product_id": "InternalProductId",
      "vendor_product_id": "onemonth_no_trial",
      "introductory_offer_eligibility": false,
      "promotional_offer_eligibility": true,
      "base_plan_id": "B1",
      "offer": {
        "category": "promotional",
        "type": "unknown",
        "id": "StoreOfferId"
      }
    }
  ],
  "remote_config": {
    "lang": "en",
    "data": "RemoteConfigObject"
  }
}
```
