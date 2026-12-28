
| パラメータ         | 型       | Nullable           | 説明                                                  |
| ----------------- | ---------- | ------------------ | ------------------------------------------------------------ |
| app_id            | String     | :heavy_minus_sign: | アプリの内部 ID。 |
| profile_id        | UUID       | :heavy_minus_sign: | Adapty のプロファイル ID。[**Profiles & Segments** > **Profiles**](https://app.adapty.io/profiles/users) のプロファイルページの **Details** セクションで、**Adapty ID (Profile ID)** として確認できます。 |
| customer_user_id  | String     | :heavy_plus_sign:  | お使いのシステムにおけるユーザー ID。[**Profiles & Segments** > **Profiles**](https://app.adapty.io/profiles/users) のプロファイルページの **Attributes** セクションで、**Customer user ID** として確認できます。Adapty SDK を使ってモバイルアプリのコード内で[ユーザーを識別](identifying-users)している場合のみ機能します。 |
| total_revenue_usd | Float      | :heavy_minus_sign: | プロファイルで獲得した USD 建ての総収益を表す浮動小数点数。 |
| segment_hash      | String     | :heavy_minus_sign: | 内部パラメータ。                                          |
| timestamp         | Integer    | :heavy_minus_sign: | レスポンス時刻（ミリ秒）。競合状態の解決に使用します。 |
| custom_attributes | Array      | :heavy_minus_sign: | <p>プロファイルに設定できるカスタム属性は最大 30 件です。`custom_attributes` 配列を指定する場合、少なくとも 1 つの属性キーを含める必要があります。</p><p>**キー:** 文字列で 30 文字以内。使用できるのは英数字、ダッシュ、ピリオド、アンダースコアのみです。</p><p>**値:** 30 文字以内。文字列と浮動小数点数のみ使用可能で、真偽値は浮動小数点数に変換されます。空の値または null を送信すると属性が削除されます。</p> |
| access_levels     | Array      | :heavy_plus_sign:  | [アクセスレベル](server-side-api-objects#access-level)オブジェクトの配列。ユーザーにアクセスレベルがない場合は null になることがあります。 |
| subscriptions     | Array      | :heavy_minus_sign: | [Subscription](server-side-api-objects#subscription)オブジェクトの配列。サブスクリプションおよびサブスクリプション期間が **Lifetime** のプロダクト購入を保持します。どちらもない場合は空の配列になります。 |
| non_subscriptions | Array      | :heavy_minus_sign: | [Non-Subscription](server-side-api-objects#non-subscription)オブジェクトの配列。サブスクリプション期間が **Non-subscription** または **Consumable** のプロダクト購入を保持します。永続購入は `subscriptions` に含まれます。該当する購入がない場合は空の配列になります。 |