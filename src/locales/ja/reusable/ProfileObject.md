
| パラメータ         | 型       | Nullable           | 説明                                                  |
| ----------------- | ---------- | ------------------ | ------------------------------------------------------------ |
| app_id            | String     | :heavy_minus_sign: | アプリの内部IDです。Adapty ダッシュボードの [App Settings -> General tab](https://app.adapty.io/settings/general) で確認できます。 |
| profile_id        | UUID       | :heavy_minus_sign: | Adapty プロファイルIDです。Adapty ダッシュボード -> [Profiles](https://app.adapty.io/profiles/users) -> 特定のプロファイルページの **Adapty ID** フィールドで確認できます。 |
| customer_user_id  | String     | :heavy_plus_sign:  | ご利用のシステムにおけるユーザーIDです。Adapty ダッシュボード -> [Profiles](https://app.adapty.io/profiles/users) -> 特定のプロファイルページの **Customer user ID** フィールドで確認できます。Adapty SDK を使ってモバイルアプリのコードで[ユーザーを識別](identifying-users)している場合のみ機能します。 |
| total_revenue_usd | Float      | :heavy_minus_sign: | そのプロファイルで獲得した総収益（USD）を表す浮動小数点数です。 |
| segment_hash      | String     | :heavy_minus_sign: | 内部パラメータです。                                          |
| timestamp         | Integer    | :heavy_minus_sign: | レスポンス時間（ミリ秒）です。競合状態の解決に使用します。 |
| custom_attributes | Array      | :heavy_minus_sign: | <p>プロファイルに設定できるカスタム属性は最大30件です。`custom_attributes` 配列を指定する場合は、属性キーを少なくとも1つ含める必要があります。</p><p>**キー：** キーは30文字以内の文字列で、使用できるのは英数字、ダッシュ、ピリオド、アンダースコアのみです。</p><p>**値：** 属性値は30文字以内で、文字列または浮動小数点数のみ使用できます。真偽値は浮動小数点数に変換されます。属性を削除するには、空の値またはnullを送信してください。</p> |
| access_levels     | Array      | :heavy_plus_sign:  | [アクセスレベル](server-side-api-objects#access-level)オブジェクトの配列です。ユーザーにアクセスレベルがない場合はnullになることがあります。 |
| subscriptions     | Array      | :heavy_minus_sign: | [サブスクリプション](server-side-api-objects#subscription)オブジェクトの配列です。サブスクリプションおよび **Lifetime** のサブスクリプション期間を持つプロダクトの購入情報を保持します。どちらもない場合は空の配列になります。 |
| non_subscriptions | Array      | :heavy_minus_sign: | [非サブスクリプション](server-side-api-objects#non-subscription)オブジェクトの配列です。**Non-Subscriptions** または **Consumables** のサブスクリプション期間を持つプロダクトの購入情報を保持します。ライフタイム購入は `subscriptions` に含まれます。該当する購入がない場合は空の配列になります。 |