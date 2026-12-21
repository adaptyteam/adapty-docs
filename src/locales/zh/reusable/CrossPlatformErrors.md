
## 系统 StoreKit 错误码 \{#system-storekit-codes\}

| 错误 | 错误码 | 描述 |
|-----|----|-----------|
| unknown | 0 | 发生了未知或意外错误。 |
| clientInvalid | 1 | 客户端无权执行所尝试的操作。 |
| paymentCancelled | 2 | <p>用户取消了支付请求。</p><p>无需特别处理，但从业务逻辑角度，你可以向用户提供折扣或稍后提醒。</p> |
| paymentInvalid | 3 | 支付参数中有一项未被商店识别。 |
| paymentNotAllowed | 4 | <p>用户无权授权付款，可能原因如下：</p><p></p><p>- 该用户所在国家不支持付款。</p><p>- 该用户是未成年人。</p> |
| storeProductNotAvailable | 5 | 请求的产品在 App Store 中不存在，请确认该产品在对应国家/地区可用。 |
| cloudServicePermissionDenied | 6 | 用户未允许访问云服务信息。 |
| cloudServiceNetworkConnectionFailed | 7 | 设备无法连接到网络。 |
| cloudServiceRevoked | 8 | 用户已撤销使用此云服务的权限。 |
| privacyAcknowledgementRequired | 9 | 用户尚未确认商店隐私政策。 |
| unauthorizedRequestData | 10 | 请求构建有误。 |
| invalidOfferIdentifier | 11 | <p>优惠标识符无效，可能原因如下：</p><p></p><p>- 你未在 App Store 中设置具有该标识符的优惠。</p><p>- 你已撤销该优惠。</p><p>- 优惠 ID 填写有误。</p> |
| invalidSignature | 12 | 支付折扣中的签名无效。请确认已填写 **Subscription key ID** 字段，并在 **Promotional offers** 卡片中上传了 **Subscription key (.p8)**。详情请参阅 [将应用内购买密钥添加到 Adapty](generate-in-app-purchase-key#add-the-key-to-adapty)。 |
| missingOfferParams | 13 | <p>Adapty 集成或优惠配置存在问题。</p><p>详情请参阅 [配置 App Store 集成](app-store-connection-configuration) 和 [优惠](offers)。</p> |
| invalidOfferPrice | 14 | 你在商店中设置的价格已不再有效。优惠价格必须始终低于原价。 |

## 自定义 Android 错误码 \{#custom-android-codes\}

| 错误 | 错误码 | 描述 |
|-----|----|-----------|
| adaptyNotInitialized | 20 | 需要通过 `activate` 方法正确配置 Adapty SDK。请参阅 [安装并配置 Adapty SDK](sdk-installation-capacitor)。 |
| productNotFound | 22 | 请求购买的产品在商店中不可用。 |
| currentSubscriptionToUpdateNotFoundInHistory | 24 | 未找到需要续订的原始订阅。 |
| billingServiceTimeout | 97 | 请求在 Google Play 响应之前已超时。可能是 Play Billing Library 调用所请求操作的执行延迟导致的。 |
| featureNotSupported | 98 | 当前设备上的 Play Store 不支持所请求的功能。 |
| billingServiceDisconnected | 99 | 这是一个严重错误，表示客户端应用与 Google Play Store 服务之间通过 `BillingClient` 建立的连接已断开。 |
| billingServiceUnavailable | 102 | 这是一个暂时性错误，表示 Google Play 计费服务当前不可用。大多数情况下，这意味着客户端设备与 Google Play 计费服务之间存在网络连接问题。 |
| billingUnavailable | 103 | <p>购买过程中发生用户计费错误，可能情况包括：</p><p></p><p>1\. 用户设备上的 Play Store 应用版本过旧。</p><p>2. 用户所在国家/地区不受支持。</p><p>3. 用户是企业用户，其企业管理员已禁止用户进行购买。</p><p>4. Google Play 无法扣款，例如用户的信用卡已过期。</p><p>5. 用户未登录 Play Store 应用。</p> |
| developerError | 105 | 这是一个严重错误，表示 API 使用方式不正确。 |
| billingError | 106 | 这是一个严重错误，表示 Google Play 内部出现问题。 |
| itemAlreadyOwned | 107 | 该消耗型商品已被购买。 |
| itemNotOwned | 108 | 对该商品请求的操作失败。 |
| billingNetworkError | 112 | 设备与 Play 系统之间的网络连接存在问题。 |


## 自定义 StoreKit 错误码 \{#custom-storekit-codes\}

| 错误 | 错误码 | 描述 |
|-----|----|-----------|
| noProductIDsFound | 1000 | <p>付费墙中所有产品均无法在商店中获取。</p><p>如遇此错误，请按以下步骤排查：</p><p></p><p>1. 检查所有产品是否已添加到 Adapty 看板。</p><p>2. 确认应用的 Bundle ID 与 Apple Connect 中的一致。</p><p>3. 核实应用商店中的产品标识符与看板中添加的一致。注意标识符不应包含 Bundle ID，除非商店中已包含。</p><p>4. 确认 Apple 税务设置中的应用付费状态为有效，税务信息是最新的，且证书有效。</p><p>5. 检查应用是否已绑定银行账户，以具备变现资格。</p><p>6. 检查产品是否在所有地区可用，并确保产品状态为 **"Ready to Submit"**。</p><p>7. 在 Android 上，请确认每个一次性购买产品都有有效的[向后兼容购买选项](android-products#backwards-compatible-purchase-option-for-one-time-products)。若未设置，SDK 将记录带有 `NO_ELIGIBLE_OFFER` 的警告，且无法加载该产品。</p> |
| productRequestFailed | 1002 | <p>当前无法获取可用产品，可能原因：</p><p></p><p>- 尚未创建缓存，同时也无网络连接。</p> |
| cantMakePayments | 1003 | 此设备不允许进行应用内购买。 |
| noPurchasesToRestore | 1004 | Google Play 未找到可恢复的购买记录。 |
| cantReadReceipt | 1005 | <p>设备上没有有效的收据。这在沙盒测试期间可能会出现。</p><p>无需特别处理，但从业务逻辑角度，你可以向用户提供折扣或稍后提醒。</p> |
| productPurchaseFailed | 1006 | 产品购买失败。请读取 `error.detail`（或开启详细日志在控制台中查看）以了解具体原因。`error.detail` 以文本形式包含购买返回的 StoreKit 2 错误，因此查找 `SKError` 代码的逻辑可能找不到它。SDK 会以上表中对应的错误码报告 `SKError`，而不是 `1006`。已取消或待处理的购买也不会返回 `1006`：`makePurchase` 会将其作为结果返回。在极少数情况下，`error.detail` 中不包含 StoreKit 错误。如果无法确定具体原因，请尝试新建[沙盒账号](test-purchases-in-sandbox)；若仍失败，请联系 Apple 支持。 |
| refreshReceiptFailed | 1010 | 未收到收据。仅适用于 StoreKit 1。 |
| receiveRestoredTransactionsFailed | 1011 | 购买恢复失败。 |
| billingPlanUnavailable | 1060 | 仅限 iOS，SDK 4.3.0+。此设备或该店面不提供请求的计费方案。[12 个月承诺](app-store-12-month-commitment)方案需要 iOS 26.4 或更高版本，以及使用 Xcode 26.5 或更高版本构建的应用。 |


## 自定义网络错误码 \{#custom-network-codes\}

| 错误                | 错误码 | 描述                                                  |
| :------------------- | :--- | :----------------------------------------------------------- |
| notActivated         | 2002 | 需要通过 `activate` 方法正确配置 Adapty SDK。请参阅 [安装并配置 Adapty SDK](sdk-installation-capacitor)。 |
| badRequest           | 2003 | 请求格式错误。                                                 |
| serverError          | 2004 | 服务器错误。                                                |
| networkFailed        | 2005 | 网络请求失败。                                  |
| decodingFailed       | 2006 | 响应解码失败。<br/> 在 SDK 4.6 及更高版本中，当 iOS [备用文件](capacitor-use-fallback-paywalls)不在应用包中时，`adapty.setFallback` 也会返回此错误码。 |
| encodingFailed       | 2009 | 请求编码失败。<br/> 在 SDK 4.6 及更高版本中，当 [`preferredLocales`](capacitor-get-pb-paywalls#fetch-the-view-configuration) 缺失或不是字符串数组时，iOS 上的 `createFlowView` 也会返回此错误码。 |
| analyticsDisabled    | 3000 | 由于你已选择退出，我们无法处理分析事件。详情请参阅 [Analytics 集成](analytics-integration)。 |
| wrongParam           | 3001 | 部分参数不正确：不能为空却为空，或类型错误等。<br/> 在 SDK 4.6 及更高版本中，当 [`customAssets`](capacitor-get-pb-paywalls#customize-assets) 中的本地文件不在应用包中时，iOS 上的 `createFlowView` 也会返回此错误码。 |
| activateOnceError    | 3005 | 不能多次调用 `.activate` 方法。 |
| profileWasChanged    | 3006 | 操作期间用户画像已发生变更。           |
| unsupportedData      | 3007 | SDK 不支持该数据格式。 |
| persistingDataError  | 3100 | 保存数据时出错。                           |
| fetchTimeoutError    | 3101 | 付费墙在规定时间内未能获取成功。为避免此情况，请[设置本地备用方案](fetch-paywalls-and-products)。 |
| operationInProgress  | 3201 | 仅限 iOS，SDK 4.3.0+。当上一次调用仍在显示[商店消息](capacitor-store-messages)时，`showStoreMessages` 会返回此错误码。请等待其完成后再重试。 |
| resolverFailure      | 3202 | 仅限 iOS，SDK 4.3.0+。当不存在处于前台激活状态的窗口场景时，`showStoreMessages` 会返回此错误码。请在应用处于前台时再次调用该方法。 |
| operationInterrupted | 9000 | 该操作被系统中断。                |