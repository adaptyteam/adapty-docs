
## システム StoreKit コード \{#system-storekit-codes\}

| エラー | コード | 説明 |
|-----|----|-----------|
| unknown | 0 | 不明または予期しないエラーが発生したことを示します。 |
| clientInvalid | 1 | クライアントが試みた操作を実行する権限がないことを示します。 |
| paymentCancelled | 2 | <p>ユーザーが支払いリクエストをキャンセルしたことを示します。</p><p>対応は不要ですが、ビジネスロジックの観点から、ユーザーに割引を提示したり、後で通知したりすることができます。</p> |
| paymentInvalid | 3 | 支払いパラメーターの1つがストアに認識されなかったことを示します。 |
| paymentNotAllowed | 4 | <p>ユーザーが支払いの承認を許可されていないことを示します。考えられる理由：</p><p></p><p>- ユーザーの国で支払いがサポートされていない。</p><p>- ユーザーが未成年者である。</p> |
| storeProductNotAvailable | 5 | 要求されたプロダクトが App Store に存在しないことを示します。対象国でプロダクトが利用可能かどうかを確認してください。 |
| cloudServicePermissionDenied | 6 | ユーザーがクラウドサービス情報へのアクセスを許可していないことを示します。 |
| cloudServiceNetworkConnectionFailed | 7 | デバイスがネットワークに接続できなかったことを示します。 |
| cloudServiceRevoked | 8 | ユーザーがこのクラウドサービスの使用許可を取り消したことを示します。 |
| privacyAcknowledgementRequired | 9 | ユーザーがまだストアのプライバシーポリシーに同意していないことを示します。 |
| unauthorizedRequestData | 10 | リクエストの構成が正しくないことを示します。 |
| invalidOfferIdentifier | 11 | <p>オファーの識別子が無効です。考えられる理由：</p><p></p><p>- その識別子のオファーが App Store に設定されていない。</p><p>- オファーが取り消されている。</p><p>- オファー ID の入力を誤っている。</p> |
| invalidSignature | 12 | 支払い割引の署名が無効であることを示します。**Subscription key ID** フィールドに入力し、**Promotional offers** カードで **Subscription key (.p8)** をアップロードしたか確認してください。詳細は [Add the In-App Purchase key to Adapty](generate-in-app-purchase-key#add-the-key-to-adapty) を参照してください。 |
| missingOfferParams | 13 | <p>Adapty の連携またはオファーに問題があることを示します。</p><p>設定方法については [Configure App Store integration](app-store-connection-configuration) および [Offers](offers) を参照してください。</p> |
| invalidOfferPrice | 14 | ストアで指定した価格が無効になったことを示します。オファーは常に割引価格である必要があります。 |

## Android カスタムコード \{#custom-android-codes\}

| エラー | コード | 説明 |
|-----|----|-----------|
| adaptyNotInitialized | 20 | `activate` メソッドで Adapty SDK を適切に設定する必要があります。設定方法は [Install & configure Adapty SDK](sdk-installation-capacitor) を参照してください。 |
| productNotFound | 22 | 購入を要求されたプロダクトがストアで利用できないことを示します。 |
| currentSubscriptionToUpdateNotFoundInHistory | 24 | 更新が必要な元のサブスクリプションが見つかりません。 |
| billingServiceTimeout | 97 | Google Play が応答する前にリクエストが最大タイムアウトに達したことを示します。たとえば、Play Billing Library の呼び出しで要求されたアクションの実行に遅延が生じた場合などに発生します。 |
| featureNotSupported | 98 | 要求された機能が現在のデバイスの Play Store でサポートされていません。 |
| billingServiceDisconnected | 99 | クライアントアプリと Google Play ストアサービス間の `BillingClient` を介した接続が切断されたことを示す致命的なエラーです。 |
| billingServiceUnavailable | 102 | Google Play Billing サービスが現在利用できないことを示す一時的なエラーです。ほとんどの場合、クライアントデバイスと Google Play Billing サービス間のどこかでネットワーク接続の問題が発生していることを意味します。 |
| billingUnavailable | 103 | <p>購入プロセス中にユーザーの課金エラーが発生したことを示します。発生する例：</p><p></p><p>1\. ユーザーのデバイスの Play Store アプリが古い。</p><p>2. ユーザーがサポートされていない国にいる。</p><p>3. ユーザーがエンタープライズユーザーで、エンタープライズ管理者が購入を無効にしている。</p><p>4. Google Play がユーザーの支払い方法に課金できない（例：クレジットカードの有効期限切れ）。</p><p>5. ユーザーが Play Store アプリにログインしていない。</p> |
| developerError | 105 | API の使用方法が正しくないことを示す致命的なエラーです。 |
| billingError | 106 | Google Play 自体の内部問題を示す致命的なエラーです。 |
| itemAlreadyOwned | 107 | 消耗型アイテムがすでに購入済みです。 |
| itemNotOwned | 108 | アイテムへの要求されたアクションが失敗したことを示します。 |
| billingNetworkError | 112 | デバイスと Play システム間のネットワーク接続に問題があったことを示します。 |


## StoreKit カスタムコード \{#custom-storekit-codes\}

| エラー | コード | 説明 |
|-----|----|-----------|
| noProductIDsFound | 1000 | <p>ペイウォール内のプロダクトがいずれもストアで利用できないことを示します。</p><p>このエラーが発生した場合は、以下の手順で解決してください：</p><p></p><p>1. すべてのプロダクトが Adapty ダッシュボードに追加されているか確認する。</p><p>2. アプリの Bundle ID が Apple Connect のものと一致しているか確認する。</p><p>3. アプリストアのプロダクト識別子がダッシュボードに追加したものと一致しているか確認する。ストアにすでに含まれている場合を除き、識別子に Bundle ID を含めないこと。</p><p>4. Apple の税務設定でアプリの有料ステータスがアクティブであること、税務情報が最新で証明書が有効であることを確認する。</p><p>5. アプリに銀行口座が紐付けられており、収益化の対象となっているか確認する。</p><p>6. プロダクトがすべてのリージョンで利用可能か確認する。また、プロダクトが **"Ready to Submit"** 状態であることを確認する。</p><p>7. Android では、各買い切り購入プロダクトにアクティブな [下位互換性のある購入オプション](android-products#backwards-compatible-purchase-option-for-one-time-products) があるか確認する。ない場合、SDK は `NO_ELIGIBLE_OFFER` の警告をログに記録し、プロダクトを読み込めない。</p> |
| productRequestFailed | 1002 | <p>現時点で利用可能なプロダクトを取得できません。考えられる理由：</p><p></p><p>- キャッシュがまだ作成されておらず、同時にインターネット接続もない。</p> |
| cantMakePayments | 1003 | このデバイスではアプリ内課金が許可されていません。 |
| noPurchasesToRestore | 1004 | Google Play が復元する購入を見つけられなかったことを示します。 |
| cantReadReceipt | 1005 | <p>デバイスに有効なレシートがありません。サンドボックステスト中に発生することがあります。</p><p>対応は不要ですが、ビジネスロジックの観点から、ユーザーに割引を提示したり、後で通知したりすることができます。</p> |
| productPurchaseFailed | 1006 | プロダクトの購入に失敗しました。実際の理由は `error.detail` を確認してください（またはコンソールで確認するために詳細ログを有効にしてください）。`error.detail` には購入が返した StoreKit 2 のエラーがテキストとして含まれているため、`SKError` コードを検索するコードでは見つかりません。SDK は上記のテーブルにある独自のコードで `SKError` を報告するため、`1006` としては報告されません。キャンセルまたは保留中の購入も `1006` ではなく、`makePurchase` が結果として返します。まれに `error.detail` に StoreKit エラーが含まれない場合があります。特定の理由を特定できない場合は、新しい[サンドボックスプロファイル](test-purchases-in-sandbox)を試してみてください。それでも失敗する場合は Apple サポートに問い合わせてください。 |
| refreshReceiptFailed | 1010 | レシートが受信されなかったことを示します。StoreKit 1 のみに適用されます。 |
| receiveRestoredTransactionsFailed | 1011 | 購入の復元に失敗しました。 |
| billingPlanUnavailable | 1060 | iOS のみ、SDK 4.3.0以降。このデバイスまたはストアフロントで、プロダクトが要求された課金プランを提供していません。[12か月コミットメント](app-store-12-month-commitment)プランには iOS 26.4 以降と Xcode 26.5 以降でビルドされたアプリが必要です。 |


## ネットワークカスタムコード \{#custom-network-codes\}

| エラー | コード | 説明 |
| :------------------- | :--- | :----------------------------------------------------------- |
| notActivated         | 2002 | `activate` メソッドで Adapty SDK を適切に設定する必要があります。設定方法は [Install & configure Adapty SDK](sdk-installation-capacitor) を参照してください。 |
| badRequest           | 2003 | リクエストが不正です。                                                 |
| serverError          | 2004 | サーバーエラーです。                                                |
| networkFailed        | 2005 | ネットワークリクエストに失敗しました。                                  |
| decodingFailed       | 2006 | レスポンスのデコードに失敗したことを示します。 <br/> SDK 4.6 以降では、iOS の[フォールバックファイル](capacitor-use-fallback-paywalls)がアプリバンドル内にない場合、`adapty.setFallback` もこのコードで失敗します。 |
| encodingFailed       | 2009 | リクエストのエンコードに失敗したことを示します。 <br/> SDK 4.6 以降では、[`preferredLocales`](capacitor-get-pb-paywalls#fetch-the-view-configuration) がないか文字列の配列でない場合、`createFlowView` も iOS でこのコードで失敗します。 |
| analyticsDisabled    | 3000 | アナリティクスをオプトアウトしているため、アナリティクスイベントを処理できません。詳細は [Analytics integration](analytics-integration) を参照してください。 |
| wrongParam           | 3001 | パラメーターの一部が正しくないことを示します（空白にできない箇所が空白、型が不正など）。 <br/> SDK 4.6 以降では、[`customAssets`](capacitor-get-pb-paywalls#customize-assets) 内のローカルファイルがアプリバンドルにない場合、`createFlowView` も iOS でこのコードで失敗します。 |
| activateOnceError    | 3005 | `.activate` メソッドを複数回呼び出すことはできません。 |
| profileWasChanged    | 3006 | 操作中にユーザープロファイルが変更されました。           |
| unsupportedData      | 3007 | データ形式が SDK でサポートされていないことを示します。 |
| persistingDataError  | 3100 | データの保存中にエラーが発生しました。                           |
| fetchTimeoutError    | 3101 | 設定された制限時間内にペイウォールを取得できなかったことを示します。この状況を避けるために、[ローカルフォールバックを設定](fetch-paywalls-and-products)してください。 |
| operationInProgress  | 3201 | iOS のみ、SDK 4.3.0以降。前の呼び出しがまだ[ストアメッセージ](capacitor-store-messages)を表示中のときに `showStoreMessages` が返します。完了を待ってから再試行してください。 |
| resolverFailure      | 3202 | iOS のみ、SDK 4.3.0以降。フォアグラウンドでアクティブなウィンドウシーンが存在しない場合に `showStoreMessages` が返します。アプリがフォアグラウンドにあるときにメソッドを再度呼び出してください。 |
| operationInterrupted | 9000 | この操作はシステムによって中断されました。                |