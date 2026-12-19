
| イベント名 | 説明 |
|:-----------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="subscription_started"></span>subscription_started | トライアル期間なしで有料サブスクリプションを開始したユーザーがいる場合（つまり即座に課金される場合）にトリガーされます。App Store のサブスクリプションの場合、Adapty はサブスクリプショングループ内の初回購入に対してのみこのイベントを送信します。Google Play のサブスクリプションの場合、たとえば Google が一方のサブスクリプションを別のものに切り替える際など、Adapty が収益ゼロでこのイベントを送信することがあります。 |
| <span id="subscription_active"></span>subscription_active | `subscription_started` イベントの後も引き続きサブスクリプションがアクティブであることを確認します。サブスクリプション開始からこの確認までの時間は、インテグレーション設定の **Sent after** フィールドで設定します。サブスクリプションがまだアクティブな場合（ユーザーがグレース期間に入っている場合も含む）にイベントが届きます。その時点でサブスクリプションが終了していた場合、または自動更新がオフになっていた場合は、イベントは届かず Adapty は再確認しません。このイベントはトライアルなしで購入したサブスクリプションにのみ続きます。トライアルからの移行では `trial_converted` が送信され、この確認は開始されません。 |
| <span id="subscription_renewed"></span>subscription_renewed | サブスクリプションが更新されてユーザーに課金されたときに発生します。トライアルあり・なしを問わず、2回目以降の請求から発生します。App Store のサブスクリプションの場合、Adapty は同じサブスクリプショングループからの再購入時や、プロダクト変更後の初回支払い時にもこのイベントを送信します。 |
| <span id="subscription_renewal_cancelled"></span>subscription_renewal_cancelled | ユーザーがサブスクリプションの自動更新をオフにしました。ユーザーは有料サブスクリプション期間が終了するまでプレミアム機能にアクセスできます。 |
| <span id="subscription_renewal_reactivated"></span>subscription_renewal_reactivated | ユーザーがサブスクリプションの自動更新を再有効化したときにトリガーされます。 |
| <span id="subscription_expired"></span>subscription_expired | キャンセル後にサブスクリプションが完全に終了したときにトリガーされます。たとえば、ユーザーが12月12日にサブスクリプションをキャンセルしたが12月31日まで有効な場合、イベントはサブスクリプションが期限切れになる12月31日に記録されます。App Store のサブスクリプションの場合、Adapty はプロダクト変更後に古いプロダクトに対してこのイベントを送信しません。 |
| <span id="subscription_paused"></span>subscription_paused | 請求期間の終わりに[サブスクリプションの一時停止](https://developer.android.com/google/play/billing/lifecycle/subscriptions#pause)が有効になったときに発生します（Android のみ）。 |
| <span id="subscription_deferred"></span>subscription_deferred | ユーザーのサブスクリプションを無償で延長したときにトリガーされます。Google Play Developer API を通じた[繰り延べ](https://adapty.io/glossary/subscription-purchase-deferral/)、または App Store Server API を通じた[更新日の延長](https://developer.apple.com/documentation/appstoreserverapi/extend-a-subscription-renewal-date)が対象です。ユーザーは延長された更新日までプレミアム機能にアクセスできます。 |
| <span id="non_subscription_purchase"></span>non_subscription_purchase | 永続アクセスやゲーム内コインなどの消耗型アイテムといった、サブスクリプション以外のすべての購入。 |
| <span id="trial_started"></span>trial_started | ユーザーがトライアルサブスクリプションを開始したときにトリガーされます。インテグレーション設定で **Send a price with trial starts** をオンにしない限り、Adapty はこのイベントを価格なしで送信します。Webhook、AppsFlyer、Braze、Slack のページではこのオプションは **Send trial price** と表示されます。 |
| <span id="trial_active"></span>trial_active | `trial_started` イベントの後もトライアルがまだアクティブであることを確認します。トライアル開始からこの確認までの時間は、インテグレーション設定の **Sent after** フィールドで設定します。トライアルがまだ継続中の場合にイベントが届きます。その時点でトライアルが終了または移行していた場合、あるいは自動更新がオフになっていた場合は、イベントは届かず Adapty は再確認しません。 |
| <span id="trial_converted"></span>trial_converted | トライアルが終了してユーザーに課金された（初回購入）ときに発生します。たとえば、ユーザーのトライアルが1月14日までだが1月7日に課金された場合、このイベントは1月7日に記録されます。App Store のサブスクリプションの場合、Adapty はトライアル期限切れ後に同じサブスクリプショングループから購入したときにもこのイベントを送信します。 |
| <span id="trial_renewal_cancelled"></span>trial_renewal_cancelled | ユーザーがトライアル期間中にサブスクリプションの自動更新をオフにしました。ユーザーはトライアルが終了するまでプレミアム機能にアクセスできますが、課金されることもサブスクリプションが開始されることもありません。 |
| <span id="trial_renewal_reactivated"></span>trial_renewal_reactivated | トライアル期間中にユーザーがサブスクリプションの自動更新を再有効化したときに発生します。 |
| <span id="trial_expired"></span>trial_expired | サブスクリプションに移行せずにトライアルが終了したときにトリガーされます。 |
| <span id="entered_grace_period"></span>entered_grace_period | 支払いの試みが失敗し、ユーザーがグレース期間（有効な場合）に入ったときに発生します。この期間中、ユーザーはプレミアムアクセスを維持します。Adapty は [Stripe での購入](stripe#billing-issues-and-grace-period)に対してはこのイベントを送信しません。 |
| <span id="billing_issue_detected"></span>billing_issue_detected | 課金の試みの際に請求の問題が発生したとき（例：カード残高不足）にトリガーされます。 |
| <span id="subscription_refunded"></span>subscription_refunded | サブスクリプションが返金されたとき（例：Apple サポートによる返金）にトリガーされます。このイベントの収益プロパティには返金された金額（マイナス値）が含まれます。Stripe の一部返金、またはすでに終了した請求期間に対する Google Play の返金については、イベントは送信されません。 |
| <span id="non_subscription_purchase_refunded"></span>non_subscription_purchase_refunded | サブスクリプション以外の購入が返金されたときにトリガーされます。このイベントの収益プロパティには返金された金額（マイナス値）が含まれます。 |
| <span id="access_level_updated"></span>access_level_updated | トランザクションまたはストアからの通知によってユーザーのアクセスレベルが変更されたとき（例：購入、返金、付与、取り消し）にトリガーされます。有効期限の変更だけではこのイベントは送信されないため、アクセスの終了時刻を知るには `expires_at` を参照してください。 |
