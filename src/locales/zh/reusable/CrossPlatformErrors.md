
## 系统 StoreKit 代码 \{#system-storekit-codes\}

| 错误 | 代码 | 描述 |
|-----|----|-----------|
| unknown | 0 | 发生了未知或意外错误。 |
| clientInvalid | 1 | 客户端不允许执行所尝试的操作。 |
| paymentCancelled | 2 | <p>用户取消了付款请求。</p><p>无需采取任何操作，但从业务逻辑角度，您可以向用户提供折扣或稍后提醒他们。</p> |
| paymentInvalid | 3 | 商店无法识别某个付款参数。 |
| paymentNotAllowed | 4 | <p>用户不被允许授权付款。可能原因：</p><p></p><p>- 该用户所在国家/地区不支持付款。</p><p>- 用户未成年。</p> |
| storeProductNotAvailable | 5 | 请求的产品在 App Store 中不存在。请确认该产品在所用国家/地区可用。 |
| cloudServicePermissionDenied | 6 | 用户未允许访问云服务信息。 |
| cloudServiceNetworkConnectionFailed | 7 | 设备无法连接到网络。 |
| cloudServiceRevoked | 8 | 用户已撤销使用此云服务的权限。 |
| privacyAcknowledgementRequired | 9 | 用户尚未确认商店隐私政策。 |
| unauthorizedRequestData | 10 | 请求构建不正确。 |
| invalidOfferIdentifier | 11 | <p>优惠标识符无效。可能原因：</p><p></p><p>- 您尚未在 App Store 中设置具有该标识符的优惠。</p><p>- 您已撤销该优惠。</p><p>- 优惠 ID 填写有误。</p> |
| invalidSignature | 12 | 付款折扣中的签名无效。请确保您已填写 **Subscription key ID** 字段，并在 **App Store promotional offers** 部分上传了 **Subscription key (.p8 file)**。详情请参阅[将应用内购买密钥添加到 Adapty](generate-in-app-purchase-key#add-the-key-to-adapty)。 |
| missingOfferParams | 13 | <p>此错误表示 Adapty 集成或优惠存在问题。</p><p>请参阅[配置 App Store 集成](app-store-connection-configuration)和[优惠](offers)了解设置详情。</p> |
| invalidOfferPrice | 14 | 您在商店中指定的价格已不再有效。优惠价格必须始终低于原价。 |

## 自定义 Android 代码 \{#custom-android-codes\}

| 错误 | 代码 | 描述 |
|-----|----|-----------|
| adaptyNotInitialized | 20 | 您需要通过 `activate` 方法正确配置 Adapty SDK。请参阅[安装并配置 Adapty SDK](sdk-installation-capacitor) 了解操作方法。 |
| productNotFound | 22 | 请求购买的产品在商店中不可用。 |
| currentSubscriptionToUpdateNotFoundInHistory | 24 | 未找到需要续订的原始订阅。 |
| billingServiceTimeout | 97 | 请求在 Google Play 响应之前已超时。可能原因是 Play Billing Library 调用所请求的操作执行延迟等。 |
| featureNotSupported | 98 | 当前设备上的 Play Store 不支持所请求的功能。 |
| billingServiceDisconnected | 99 | 这是一个严重错误，表示客户端应用通过 `BillingClient` 与 Google Play Store 服务的连接已断开。 |
| billingServiceUnavailable | 102 | 这是一个暂时性错误，表示 Google Play 结算服务当前不可用。大多数情况下，这意味着客户端设备与 Google Play 结算服务之间存在网络连接问题。 |
| billingUnavailable | 103 | <p>此错误表示在购买过程中发生了用户结算错误。可能发生此情况的示例包括：</p><p></p><p>1\. 用户设备上的 Play Store 应用已过期。</p><p>2. 用户所在国家/地区不受支持。</p><p>3. 用户是企业用户，其企业管理员已禁止用户进行购买。</p><p>4. Google Play 无法向用户的付款方式收费。例如，用户的信用卡可能已过期。</p><p>5. 用户未登录 Play Store 应用。</p> |
| developerError | 105 | 这是一个严重错误，表示您不正确地使用了某个 API。 |
| billingError | 106 | 这是一个严重错误，表示 Google Play 本身存在内部问题。 |
| itemAlreadyOwned | 107 | 该消耗型商品已被购买。 |
| itemNotOwned | 108 | 此错误表示对该商品请求的操作失败。 |
| billingNetworkError | 112 | 此错误表示设备与 Play 系统之间的网络连接存在问题。 |


## 自定义 StoreKit 代码 \{#custom-storekit-codes\}

| 错误 | 代码 | 描述 |
|-----|----|-----------|
| noProductIDsFound | 1000 | <p>此错误表示付费墙中的所有产品在商店中均不可用。</p><p>如果遇到此错误，请按照以下步骤解决：</p><p></p><p>1. 检查所有产品是否已添加到 Adapty 看板。</p><p>2. 确认您应用的 Bundle ID 与 Apple Connect 中的一致。</p><p>3. 验证应用商店中的产品标识符与您在看板中添加的标识符一致。请注意，标识符不应包含 Bundle ID，除非商店中本身已包含。</p><p>4. 确认您的 Apple 税务设置中应用付费状态为有效。确保税务信息为最新状态且证书有效。</p><p>5. 检查应用是否关联了银行账户，以便符合货币化条件。</p><p>6. 检查产品是否在所有地区可用，同时确保您的产品处于 **"Ready to Submit"** 状态。</p><p>7. 在 Android 上，验证每个一次性购买产品是否有有效的[向下兼容购买选项](android-products#backwards-compatible-purchase-option-for-one-time-products)。若没有，SDK 将记录带有 `NO_ELIGIBLE_OFFER` 的警告，且无法加载该产品。</p> |
| productRequestFailed | 1002 | <p>当前无法获取可用产品。可能原因：</p><p></p><p>- 尚未创建缓存，同时也没有网络连接。</p> |
| cantMakePayments | 1003 | 此设备不允许进行应用内购买。 |
| noPurchasesToRestore | 1004 | 此错误表示 Google Play 未找到可恢复的购买记录。 |
| cantReadReceipt | 1005 | <p>设备上没有有效的收据。这在沙盒测试期间可能出现。</p><p>无需采取任何操作，但从业务逻辑角度，您可以向用户提供折扣或稍后提醒他们。</p> |
| productPurchaseFailed | 1006 | 产品购买失败。请读取 `error.detail`（或启用详细日志以在控制台中查看）以获取实际原因。`error.detail` 包含购买返回的 StoreKit 2 错误文本，因此搜索 `SKError` 代码的代码无法找到它。SDK 会使用上表中自己的代码报告 `SKError`，而不是以 `1006` 形式报告。取消或待处理的购买也不会返回 `1006`：`makePurchase` 会将其作为结果返回。在极少数情况下，`error.detail` 中不包含 StoreKit 错误。如果无法确定具体原因，请尝试新建一个[沙盒用户](test-purchases-in-sandbox)；如果问题仍然存在，请联系 Apple 支持。 |
| refreshReceiptFailed | 1010 | 此错误表示未收到收据。仅适用于 StoreKit 1。 |
| receiveRestoredTransactionsFailed | 1011 | 购买恢复失败。 |
| billingPlanUnavailable | 1060 | 仅限 iOS，SDK 4.3.0+。该产品在此设备或此店面上不提供所请求的结算方案。[12 个月承诺](app-store-12-month-commitment)方案需要 iOS 26.4 或更高版本，以及使用 Xcode 26.5 或更高版本构建的应用。 |


## 自定义网络代码 \{#custom-network-codes\}

| 错误                | 代码 | 描述                                                  |
| :------------------- | :--- | :----------------------------------------------------------- |
| notActivated         | 2002 | 您需要通过 `activate` 方法正确配置 Adapty SDK。请参阅[安装并配置 Adapty SDK](sdk-installation-capacitor) 了解操作方法。 |
| badRequest           | 2003 | 请求无效。                                                 |
| serverError          | 2004 | 服务器错误。                                                |
| networkFailed        | 2005 | 网络请求失败。                                  |
| decodingFailed       | 2006 | 响应解码失败。          |
| encodingFailed       | 2009 | 请求编码失败。           |
| analyticsDisabled    | 3000 | 由于您已选择退出，我们无法处理分析事件。详情请参阅[分析集成](analytics-integration)。 |
| wrongParam           | 3001 | 某些参数不正确：不能为空时为空，或类型错误等。 |
| activateOnceError    | 3005 | 不能多次调用 `.activate` 方法。 |
| profileWasChanged    | 3006 | 操作期间用户画像已更改。           |
| unsupportedData      | 3007 | SDK 不支持该数据格式。 |
| persistingDataError  | 3100 | 保存数据时发生错误。                           |
| fetchTimeoutError    | 3101 | 付费墙未能在设定的时间限制内获取完成。为避免此情况，请[设置本地备用付费墙](fetch-paywalls-and-products)。 |
| operationInProgress  | 3201 | 仅限 iOS，SDK 4.3.0+。当上一次调用仍在显示[商店消息](capacitor-store-messages)时，`showStoreMessages` 会返回此错误。请等待其完成后再重试。 |
| resolverFailure      | 3202 | 仅限 iOS，SDK 4.3.0+。当不存在处于前台活跃状态的窗口场景时，`showStoreMessages` 会返回此错误。请在应用处于前台时再次调用该方法。 |
| operationInterrupted | 9000 | 此操作被系统中断。                |