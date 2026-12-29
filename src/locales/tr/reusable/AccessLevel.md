
| Parametre                     | Tür           | Zorunlu  | Null Olabilir | Açıklama                                                     |
| :---------------------------- | :------------ | -------- | ------------- | :----------------------------------------------------------- |
| access_level_id               | String        | Evet     | Hayır         | Adapty Kontrol Paneli'nde ayarlanan Ücretli Access Level için ID. |
| store                         | String        | Evet     | Hayır         | Bir satın alma erişim verdiyse, `store` ödemeyi işleyen mağazayı belirtir. Örnekler: `app_store`, `play_store`, `stripe` ve [özel mağazanızın](custom-store) **Store ID**'si. Erişimi Adapty Kontrol Paneli veya [Grant access level](api-adapty/operations/grantAccessLevel) uç noktası aracılığıyla verdiyseniz, `store` değeri `adapty` olur. |
| store_product_id              | String        | Evet     | Hayır         | Bu access level'ı açan ürünün uygulama mağazasındaki (App Store, Google Play, Stripe gibi) ID'si. |
| store_base_plan_id            | String        | Evet     | Evet          | Google Play'deki [Temel plan ID'si](https://support.google.com/googleplay/android-developer/answer/12154973) veya Stripe'taki [fiyat ID'si](https://docs.stripe.com/products-prices/how-products-and-prices-work#use-products-and-prices). |
| store_transaction_id          | String        | Evet     | Hayır         | Uygulama mağazasındaki (App Store, Google Play, Stripe vb.) işlem ID'si. |
| store_original_transaction_id | String        | Evet     | Hayır         | Abonelikler için, orijinal işlem ID'si ilk satın alma ile tüm yenilemeleri birbirine bağlar. Set transaction ile bildirdiğiniz tek seferlik satın almalarda `store_original_transaction_id` ve `store_transaction_id` aynıdır. |
| offer                         | Object        | Evet     | Hayır         | [Offer](server-side-api-objects#offer) nesnesi. Müşterinin access level'ı yoksa `null` olabilir. |
| environment                   | String        | Hayır    | Hayır         | Erişim veren işlemin ortamı. Seçenekler: `Sandbox`, `Production`. |
| starts_at                     | ISO 8601 date | Evet     | Evet          | Access level'ın aktif hale geldiği tarih ve saat. Gelecekte bir tarih olabilir. |
| purchased_at                  | ISO 8601 date | Evet     | Hayır         | Access level için en son satın almanın gerçekleştiği tarih ve saat. |
| originally_purchased_at       | ISO 8601 date | Evet     | Hayır         | Abonelikler için, zincirdeki ilk (orijinal) satın almanın tarih ve saati; `store_original_transaction_id` ile ilişkilidir. |
| expires_at                    | ISO 8601 date | Evet     | Evet          | Access level'ın sona erdiği tarih ve saat. Geçmişte bir tarih olabilir ya da süresiz erişim için `null` olabilir. |
| renewal_cancelled_at          | ISO 8601 date | Evet     | Evet          | Bir abonelik için otomatik yenilemenin kapatıldığı tarih ve saat. Abonelik hâlâ aktif olabilir; sadece otomatik olarak yenilenmez. Kullanıcı aboneliği yeniden etkinleştirirse `null` olarak ayarlanır. |
| billing_issue_detected_at     | ISO 8601 date | Evet     | Evet          | Bir faturalama sorunun tespit edildiği tarih ve saat (örneğin başarısız bir kart ödemesi). Abonelik hâlâ aktif olabilir. Ödeme daha sonra gerçekleşirse bu alan temizlenir. |
| is_in_grace_period            | Boolean       | Evet     | Hayır         | Aboneliğin [ek süre](https://developer.apple.com/news/?id=09122019c) içinde olup olmadığını gösterir (yalnızca otomatik yenilenen abonelikler için). |
| cancellation_reason           | String        | Evet     | Evet          | İptal nedeni. Olası değerler: `voluntarily_cancelled`, `billing_error`, `price_increase`, `product_was_not_available`, `refund`, `upgraded`, `unknown`. |
