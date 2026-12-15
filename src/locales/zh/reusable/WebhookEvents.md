
| 事件名称 | 描述 |
|:-----------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="subscription_started"></span>subscription_started | 当用户激活没有试用期的付费订阅时触发，即立即扣费。对于 App Store 订阅，Adapty 仅针对订阅组中的首次购买发送此事件。对于 Google Play 订阅，Adapty 可能会发送零收入的此事件，例如当 Google 将一个订阅替换为另一个时。 |
| <span id="subscription_active"></span>subscription_active | 在 `subscription_started` 事件之后，确认订阅仍处于活跃状态。您需要设置从订阅开始到此次检查之间的天数。如果订阅仍处于活跃状态（包括用户已进入宽限期的情况），则会收到此事件。如果订阅在此之前已结束，或用户已关闭自动续订，则不会收到任何事件，Adapty 也不会再次检查。此事件仅跟随未经过试用期直接购买的订阅。从试用期转换的订阅会发送 `trial_converted`，该事件不会启动检查。 |
| <span id="subscription_renewed"></span>subscription_renewed | 当订阅续订且用户被扣费时触发。此事件从第二次计费开始，无论是试用订阅还是非试用订阅。对于 App Store 订阅，Adapty 还会在同一订阅组中重新购买时，以及产品变更后首次付款时发送此事件。 |
| <span id="subscription_renewal_cancelled"></span>subscription_renewal_cancelled | 用户已关闭订阅自动续订。用户可继续使用高级功能，直至付费订阅期结束。 |
| <span id="subscription_renewal_reactivated"></span>subscription_renewal_reactivated | 当用户重新激活订阅自动续订时触发。 |
| <span id="subscription_expired"></span>subscription_expired | 当订阅取消后完全到期时触发。例如，用户在 12 月 12 日取消订阅，但订阅在 12 月 31 日前仍保持活跃，则此事件将在 12 月 31 日订阅到期时记录。对于 App Store 订阅，产品变更后 Adapty 不会为旧产品发送此事件。 |
| <span id="subscription_paused"></span>subscription_paused | 当[订阅暂停](https://developer.android.com/google/play/billing/lifecycle/subscriptions#pause)在计费周期结束时生效时触发（仅限 Android）。 |
| <span id="subscription_deferred"></span>subscription_deferred | 当您免费延长用户的订阅时触发：通过 Google Play 开发者 API 进行的[延期](https://adapty.io/glossary/subscription-purchase-deferral/)，或通过 App Store 服务器 API 进行的[续订日期延长](https://developer.apple.com/documentation/appstoreserverapi/extend-a-subscription-renewal-date)。用户可继续使用高级功能，直至延长后的续订日期。 |
| <span id="non_subscription_purchase"></span>non_subscription_purchase | 任何非订阅购买，例如永久授权或消耗型商品（如游戏内金币）。 |
| <span id="trial_started"></span>trial_started | 当用户激活试用订阅时触发。除非您在集成设置中开启 **Send trial price**，否则 Adapty 发送此事件时不含价格。 |
| <span id="trial_active"></span>trial_active | 在 `trial_started` 事件之后，确认试用仍处于活跃状态。您需要设置从试用开始到此次检查之间的天数。如果试用仍在进行中，则会收到此事件。如果试用在此之前已结束或已转换，或用户已关闭自动续订，则不会收到任何事件，Adapty 也不会再次检查。 |
| <span id="trial_converted"></span>trial_converted | 当试用结束且用户被扣费（首次购买）时触发。例如，用户的试用期至 1 月 14 日，但在 1 月 7 日被扣费，则此事件将在 1 月 7 日记录。对于 App Store 订阅，Adapty 还会在试用到期后从同一订阅组购买时发送此事件。 |
| <span id="trial_renewal_cancelled"></span>trial_renewal_cancelled | 用户在试用期间关闭了订阅自动续订。用户可继续使用高级功能直至试用结束，但不会被扣费或开始订阅。 |
| <span id="trial_renewal_reactivated"></span>trial_renewal_reactivated | 当用户在试用期间重新激活订阅自动续订时触发。 |
| <span id="trial_expired"></span>trial_expired | 当试用结束且未转换为订阅时触发。 |
| <span id="entered_grace_period"></span>entered_grace_period | 当付款尝试失败且用户进入宽限期（如已启用）时触发。用户在此期间保留高级访问权限。Adapty 不会为 [Stripe 购买](stripe#billing-issues-and-grace-period)发送此事件。 |
| <span id="billing_issue_detected"></span>billing_issue_detected | 当扣费尝试期间发生计费问题时触发（例如，银行卡余额不足）。 |
| <span id="subscription_refunded"></span>subscription_refunded | 当订阅被退款时触发（例如，由 Apple 客服处理）。此事件的收入属性包含退款金额（负值）。Adapty 不会为 Stripe 部分退款，或已过期计费周期的 Google Play 退款发送事件。 |
| <span id="non_subscription_purchase_refunded"></span>non_subscription_purchase_refunded | 当非订阅购买被退款时触发。此事件的收入属性包含退款金额（负值）。 |
| <span id="access_level_updated"></span>access_level_updated | 当某笔交易或商店通知改变用户的访问等级时触发，例如购买、退款、授权或撤销。仅凭到期日本身不会触发此事件，因此请读取 `expires_at` 以了解访问何时结束。 |
