
| イベント名 | 説明 |
|:-----------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="subscription_started"></span>subscription_started | ユーザーがトライアルなしの有料サブスクリプションを有効化したとき（つまり即時請求されたとき）にトリガーされます。App Store のサブスクリプションの場合、Adapty はサブスクリプショングループ内の最初の購入に対してのみこのイベントを送信します。Google Play のサブスクリプションの場合、たとえば Google がサブスクリプションを別のものに置き換えたときなど、収益がゼロの状態でこのイベントを送信することがあります。 |
| <span id="subscription_active"></span>subscription_active | `subscription_started` イベントの後、サブスクリプションがまだアクティブであることを確認します。サブスクリプション開始からこのチェックまでの日数を設定する必要があります。グレース期間に入っている場合も含め、サブスクリプションがまだアクティブであればイベントが届きます。その時点でサブスクリプションが終了していたり、ユーザーが自動更新をオフにしていた場合は何も届かず、Adapty は再チェックを行いません。このイベントはトライアルなしで購入されたサブスクリプションにのみ続きます。トライアルが移行すると `trial_converted` が送信されますが、このイベントはチェックを開始しません。 |
| <span id="subscription_renewed"></span>subscription_renewed | サブスクリプションが更新されてユーザーに請求されたときに発生します。このイベントはトライアルあり・なしを問わず、2 回目以降の請求から始まります。App Store のサブスクリプションの場合、Adapty は同じサブスクリプショングループからの再購入時や、プロダクト変更後の最初の支払い時にもこのイベントを送信します。 |
| <span id="subscription_renewal_cancelled"></span>subscription_renewal_cancelled | ユーザーがサブスクリプションの自動更新をオフにしました。ユーザーは有料サブスクリプション期間が終了するまでプレミアム機能にアクセスできます。 |
| <span id="subscription_renewal_reactivated"></span>subscription_renewal_reactivated | ユーザーがサブスクリプションの自動更新を再有効化したときにトリガーされます。 |
| <span id="subscription_expired"></span>subscription_expired | サブスクリプションがキャンセル後に完全に終了したときにトリガーされます。たとえば、ユーザーが 12 月 12 日にサブスクリプションをキャンセルしても 12 月 31 日まで有効な場合、このイベントは 12 月 31 日にサブスクリプションが期限切れになった時点で記録されます。App Store のサブスクリプションの場合、Adapty はプロダクト変更後に古いプロダクトに対してこのイベントを送信しません。 |
| <span id="subscription_paused"></span>subscription_paused | 請求期間の終了時に[サブスクリプションの一時停止](https://developer.android.com/google/play/billing/lifecycle/subscriptions#pause)が有効になったときに発生します（Android のみ）。 |
| <span id="subscription_deferred"></span>subscription_deferred | ユーザーのサブスクリプションを無償で延長したときにトリガーされます。Google Play Developer API による[繰り延べ](https://adapty.io/glossary/subscription-purchase-deferral/)、または App Store Server API による[更新日の延長](https://developer.apple.com/documentation/appstoreserverapi/extend-a-subscription-renewal-date)が対象です。ユーザーは延長された更新日までプレミアム機能にアクセスできます。 |
| <span id="non_subscription_purchase"></span>non_subscription_purchase | 永続アクセスやゲーム内コインなどの消耗型アイテムといった、サブスクリプション以外のすべての購入。 |
| <span id="trial_started"></span>trial_started | ユーザーがトライアルサブスクリプションを有効化したときにトリガーされます。インテグレーション設定で **Send trial price** をオンにしない限り、Adapty はこのイベントを価格なしで送信します。 |
| <span id="trial_active"></span>trial_active | `trial_started` イベントの後、トライアルがまだアクティブであることを確認します。トライアル開始からこのチェックまでの日数を設定する必要があります。トライアルがまだ進行中であればイベントが届きます。その時点でトライアルが終了または移行していたり、ユーザーが自動更新をオフにしていた場合は何も届かず、Adapty は再チェックを行いません。 |
| <span id="trial_converted"></span>trial_converted | トライアルが終了してユーザーに請求されたとき（最初の購入）に発生します。たとえば、ユーザーのトライアルが 1 月 14 日までであっても 1 月 7 日に請求された場合、このイベントは 1 月 7 日に記録されます。App Store のサブスクリプションの場合、Adapty はトライアル期限切れ後に同じサブスクリプショングループから購入したときにもこのイベントを送信します。 |
| <span id="trial_renewal_cancelled"></span>trial_renewal_cancelled | ユーザーがトライアル期間中にサブスクリプションの自動更新をオフにしました。ユーザーはトライアルが終了するまでプレミアム機能にアクセスできますが、請求されることもサブスクリプションが開始されることもありません。 |
| <span id="trial_renewal_reactivated"></span>trial_renewal_reactivated | ユーザーがトライアル期間中にサブスクリプションの自動更新を再有効化したときに発生します。 |
| <span id="trial_expired"></span>trial_expired | サブスクリプションに移行せずにトライアルが終了したときにトリガーされます。 |
| <span id="entered_grace_period"></span>entered_grace_period | 支払いの試みが失敗し、ユーザーがグレース期間（有効な場合）に入ったときに発生します。この期間中、ユーザーはプレミアムアクセスを維持します。Adapty は [Stripe での購入](stripe#billing-issues-and-grace-period)に対してはこのイベントを送信しません。 |
| <span id="billing_issue_detected"></span>billing_issue_detected | 請求試行中に請求エラーが発生したとき（例：カード残高不足）にトリガーされます。 |
| <span id="subscription_refunded"></span>subscription_refunded | サブスクリプションが返金されたとき（例：Apple サポートによる）にトリガーされます。このイベントの収益プロパティには返金額（マイナス値）が格納されます。Stripe の一部返金や、すでに終了した請求期間の Google Play 返金に対してはイベントが送信されません。 |
| <span id="non_subscription_purchase_refunded"></span>non_subscription_purchase_refunded | サブスクリプション以外の購入が返金されたときにトリガーされます。このイベントの収益プロパティには返金額（マイナス値）が格納されます。 |
| <span id="access_level_updated"></span>access_level_updated | トランザクションまたはストア通知によってユーザーのアクセスレベルが変更されたとき（購入、返金、付与、取り消しなど）にトリガーされます。有効期限だけではトリガーされないため、アクセスの終了日時は `expires_at` を確認してください。 |
