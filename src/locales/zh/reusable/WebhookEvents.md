
| 事件名称 | 描述 |
|:-----------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="subscription_started"></span>subscription_started | 当用户激活付费订阅（不含试用期）时触发，即立即计费。对于 App Store 订阅，Adapty 仅针对订阅组内的首次购买发送此事件。对于 Google Play 订阅，Adapty 可能以零收入发送此事件，例如 Google 将一个订阅替换为另一个订阅时。 |
| <span id="subscription_active"></span>subscription_active | 在 `subscription_started` 事件触发后，确认订阅仍处于有效状态。您可在集成设置的 **Sent after** 字段中设置从订阅开始到本次检查之间的时间间隔。若订阅仍然有效（包括用户已进入宽限期的情况），该事件将正常送达。如果订阅在此之前已结束，或用户已关闭自动续订，则不会触发任何事件，Adapty 也不会再次检查。此事件仅跟随未含试用期的订阅。由试用期转换的订阅会发送 `trial_converted`，该事件不会启动上述检查。 |
| <span id="subscription_renewed"></span>subscription_renewed | 当订阅续订且用户被扣款时触发。无论是试用还是非试用订阅，此事件从第二次计费周期开始触发。对于 App Store 订阅，Adapty 还会在同一订阅组内重新购买时，以及产品变更后首次付款时发送此事件。 |
| <span id="subscription_renewal_cancelled"></span>subscription_renewal_cancelled | 用户已关闭订阅自动续订。用户在付费订阅期结束前仍可继续使用高级功能。 |
| <span id="subscription_renewal_reactivated"></span>subscription_renewal_reactivated | 当用户重新开启订阅自动续订时触发。 |
| <span id="subscription_expired"></span>subscription_expired | 当订阅取消后完全到期时触发。例如，用户在 12 月 12 日取消订阅，但订阅仍有效至 12 月 31 日，则该事件将在 12 月 31 日订阅到期时记录。对于 App Store 订阅，产品变更后 Adapty 不会为旧产品发送此事件。 |
| <span id="subscription_paused"></span>subscription_paused | 当[订阅暂停](https://developer.android.com/google/play/billing/lifecycle/subscriptions#pause)在计费周期结束时生效时触发（仅限 Android）。 |
| <span id="subscription_deferred"></span>subscription_deferred | 当您免费延长用户订阅时触发：通过 Google Play Developer API 进行[延期](https://adapty.io/glossary/subscription-purchase-deferral/)，或通过 App Store Server API 进行[续订日期延期](https://developer.apple.com/documentation/appstoreserverapi/extend-a-subscription-renewal-date)。用户在延长后的续订日期前仍可继续使用高级功能。 |
| <span id="non_subscription_purchase"></span>non_subscription_purchase | 任何非订阅类购买，例如永久授权或消耗型商品（如游戏内货币）。 |
| <span id="trial_started"></span>trial_started | 当用户激活试用订阅时触发。Adapty 发送此事件时默认不含价格，除非您在集成设置中开启 **Send a price with trial starts**。Webhook、AppsFlyer、Braze 和 Slack 页面中该选项显示为 **Send trial price**。 |
| <span id="trial_active"></span>trial_active | 在 `trial_started` 事件触发后，确认试用仍处于有效状态。您可在集成设置的 **Sent after** 字段中设置从试用开始到本次检查之间的时间间隔。若试用仍在进行中，该事件将正常送达。如果试用在此之前已结束或已转换，或用户已关闭自动续订，则不会触发任何事件，Adapty 也不会再次检查。 |
| <span id="trial_converted"></span>trial_converted | 当试用期结束且用户被扣款（首次付款）时触发。例如，用户的试用期至 1 月 14 日，但在 1 月 7 日被扣款，则该事件在 1 月 7 日记录。对于 App Store 订阅，试用期过期后在同一订阅组内进行购买时，Adapty 也会发送此事件。 |
| <span id="trial_renewal_cancelled"></span>trial_renewal_cancelled | 用户在试用期内关闭了订阅自动续订。用户在试用结束前仍可继续使用高级功能，但不会被扣款，也不会开始正式订阅。 |
| <span id="trial_renewal_reactivated"></span>trial_renewal_reactivated | 当用户在试用期内重新开启订阅自动续订时触发。 |
| <span id="trial_expired"></span>trial_expired | 当试用期结束且未转换为订阅时触发。 |
| <span id="entered_grace_period"></span>entered_grace_period | 当付款尝试失败且用户进入宽限期（如已启用）时触发。用户在此期间仍可继续使用高级功能。Adapty 不会为 [Stripe 购买](stripe#billing-issues-and-grace-period)发送此事件。 |
| <span id="billing_issue_detected"></span>billing_issue_detected | 当扣款尝试期间出现付款问题时触发（例如，银行卡余额不足）。 |
| <span id="subscription_refunded"></span>subscription_refunded | 当订阅被退款时触发（例如，由 Apple 客服处理）。此事件的收入属性包含退款金额（负值）。Stripe 部分退款，或已过期计费周期的 Google Play 退款，Adapty 均不发送事件。 |
| <span id="non_subscription_purchase_refunded"></span>non_subscription_purchase_refunded | 当非订阅类购买被退款时触发。此事件的收入属性包含退款金额（负值）。 |
| <span id="access_level_updated"></span>access_level_updated | 当某笔交易或商店通知改变用户的访问等级时触发，例如购买、退款、授予或撤销。仅凭到期日期不会触发此事件，请读取 `expires_at` 以了解访问权限的结束时间。 |
