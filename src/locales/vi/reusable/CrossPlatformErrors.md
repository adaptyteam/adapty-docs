
## Mã StoreKit hệ thống \{#system-storekit-codes\}

| Lỗi | Mã | Mô tả |
|-----|----|-----------|
| unknown | 0 | Lỗi này cho biết đã xảy ra lỗi không xác định hoặc không mong muốn. |
| clientInvalid | 1 | Mã lỗi này cho biết client không được phép thực hiện hành động đang thử. |
| paymentCancelled | 2 | <p>Mã lỗi này cho biết người dùng đã hủy yêu cầu thanh toán.</p><p>Không cần thực hiện hành động nào, nhưng về mặt logic nghiệp vụ, bạn có thể cung cấp ưu đãi cho người dùng hoặc nhắc họ sau.</p> |
| paymentInvalid | 3 | Lỗi này cho biết một trong các tham số thanh toán không được cửa hàng nhận dạng. |
| paymentNotAllowed | 4 | <p>Mã lỗi này cho biết người dùng không được phép ủy quyền thanh toán. Các lý do có thể:</p><p></p><p>- Thanh toán không được hỗ trợ ở quốc gia của người dùng.</p><p>- Người dùng là trẻ vị thành niên.</p> |
| storeProductNotAvailable | 5 | Mã lỗi này cho biết sản phẩm được yêu cầu không có trên App Store. Hãy đảm bảo sản phẩm khả dụng ở quốc gia đang sử dụng. |
| cloudServicePermissionDenied | 6 | Mã lỗi này cho biết người dùng chưa cho phép truy cập thông tin dịch vụ Cloud. |
| cloudServiceNetworkConnectionFailed | 7 | Mã lỗi này cho biết thiết bị không thể kết nối với mạng. |
| cloudServiceRevoked | 8 | Mã lỗi này cho biết người dùng đã thu hồi quyền sử dụng dịch vụ cloud này. |
| privacyAcknowledgementRequired | 9 | Mã lỗi này cho biết người dùng chưa xác nhận chính sách quyền riêng tư của cửa hàng. |
| unauthorizedRequestData | 10 | Mã lỗi này cho biết yêu cầu được tạo không đúng cách. |
| invalidOfferIdentifier | 11 | <p>Mã định danh ưu đãi không hợp lệ. Các lý do có thể:</p><p></p><p>- Bạn chưa thiết lập ưu đãi với mã định danh đó trong App Store.</p><p>- Bạn đã thu hồi ưu đãi.</p><p>- Bạn nhập sai mã ID ưu đãi.</p> |
| invalidSignature | 12 | Mã lỗi này cho biết chữ ký trong payment discount không hợp lệ. Hãy đảm bảo bạn đã điền trường **Subscription key ID** và tải lên **Subscription key (.p8 file)** trong phần **App Store promotional offers**. Tham khảo [Thêm khóa In-App Purchase vào Adapty](generate-in-app-purchase-key#add-the-key-to-adapty) để biết chi tiết. |
| missingOfferParams | 13 | <p>Lỗi này cho biết có vấn đề với tích hợp Adapty hoặc với các ưu đãi.</p><p>Tham khảo [Cấu hình tích hợp App Store](app-store-connection-configuration) và [Ưu đãi](offers) để biết cách thiết lập.</p> |
| invalidOfferPrice | 14 | Mã lỗi này cho biết giá bạn đã chỉ định trong cửa hàng không còn hợp lệ. Các ưu đãi luôn phải thể hiện mức giá được giảm. |

## Mã Android tùy chỉnh \{#custom-android-codes\}

| Lỗi | Mã | Mô tả |
|-----|----|-----------|
| adaptyNotInitialized | 20 | Bạn cần cấu hình đúng Adapty SDK bằng phương thức `activate`. Tìm hiểu cách thực hiện tại [Cài đặt & cấu hình Adapty SDK](sdk-installation-capacitor). |
| productNotFound | 22 | Lỗi này cho biết sản phẩm được yêu cầu mua không có sẵn trong cửa hàng. |
| currentSubscriptionToUpdateNotFoundInHistory | 24 | Không tìm thấy gói đăng ký gốc cần được gia hạn. |
| billingServiceTimeout | 97 | Lỗi này cho biết yêu cầu đã đạt đến thời gian chờ tối đa trước khi Google Play có thể phản hồi. Nguyên nhân có thể là do sự chậm trễ trong việc thực thi hành động được yêu cầu bởi lệnh gọi Play Billing Library. |
| featureNotSupported | 98 | Tính năng được yêu cầu không được Play Store hỗ trợ trên thiết bị hiện tại. |
| billingServiceDisconnected | 99 | Lỗi nghiêm trọng này cho biết kết nối của ứng dụng client tới dịch vụ Google Play Store thông qua `BillingClient` đã bị ngắt. |
| billingServiceUnavailable | 102 | Lỗi tạm thời này cho biết dịch vụ Google Play Billing hiện không khả dụng. Trong hầu hết các trường hợp, điều này có nghĩa là có sự cố kết nối mạng ở đâu đó giữa thiết bị client và các dịch vụ Google Play Billing. |
| billingUnavailable | 103 | <p>Lỗi này cho biết đã xảy ra lỗi thanh toán của người dùng trong quá trình mua hàng. Các ví dụ về khi nào điều này có thể xảy ra bao gồm:</p><p></p><p>1\. Ứng dụng Play Store trên thiết bị của người dùng đã lỗi thời.</p><p>2. Người dùng ở quốc gia không được hỗ trợ.</p><p>3. Người dùng là người dùng doanh nghiệp và quản trị viên doanh nghiệp của họ đã vô hiệu hóa việc mua hàng.</p><p>4. Google Play không thể tính phí phương thức thanh toán của người dùng. Ví dụ: thẻ tín dụng của người dùng có thể đã hết hạn.</p><p>5. Người dùng chưa đăng nhập vào ứng dụng Play Store.</p> |
| developerError | 105 | Đây là lỗi nghiêm trọng cho biết bạn đang sử dụng API không đúng cách. |
| billingError | 106 | Đây là lỗi nghiêm trọng cho biết có vấn đề nội bộ với chính Google Play. |
| itemAlreadyOwned | 107 | Sản phẩm consumable đã được mua trước đó. |
| itemNotOwned | 108 | Lỗi này cho biết hành động được yêu cầu trên mục đã thất bại vì không sở hữu mục đó. |
| billingNetworkError | 112 | Lỗi này cho biết có vấn đề với kết nối mạng giữa thiết bị và hệ thống Play. |


## Mã StoreKit tùy chỉnh \{#custom-storekit-codes\}

| Lỗi | Mã | Mô tả |
|-----|----|-----------|
| noProductIDsFound | 1000 | <p>Lỗi này cho biết không có sản phẩm nào trong paywall khả dụng trong cửa hàng.</p><p>Nếu gặp lỗi này, hãy làm theo các bước dưới đây để khắc phục:</p><p></p><p>1. Kiểm tra xem tất cả sản phẩm đã được thêm vào Adapty Dashboard chưa.</p><p>2. Đảm bảo Bundle ID của ứng dụng khớp với Bundle ID từ Apple Connect.</p><p>3. Xác minh rằng mã định danh sản phẩm từ các cửa hàng ứng dụng khớp với những gì bạn đã thêm vào Dashboard. Lưu ý rằng các mã định danh không nên chứa Bundle ID, trừ khi nó đã được đưa vào trong cửa hàng.</p><p>4. Xác nhận rằng trạng thái thanh toán của ứng dụng đang hoạt động trong cài đặt thuế Apple của bạn. Đảm bảo thông tin thuế của bạn được cập nhật và chứng chỉ của bạn còn hiệu lực.</p><p>5. Kiểm tra xem tài khoản ngân hàng có được liên kết với ứng dụng không, để ứng dụng đủ điều kiện kiếm tiền.</p><p>6. Kiểm tra xem các sản phẩm có khả dụng ở tất cả các khu vực không. Ngoài ra, đảm bảo rằng sản phẩm của bạn ở trạng thái **"Ready to Submit"**.</p><p>7. Trên Android, xác minh rằng mỗi sản phẩm mua một lần có một [tùy chọn mua hàng tương thích ngược](android-products#backwards-compatible-purchase-option-for-one-time-products) đang hoạt động. Nếu không có, SDK ghi nhật ký cảnh báo với `NO_ELIGIBLE_OFFER` và không thể tải sản phẩm.</p> |
| productRequestFailed | 1002 | <p>Không thể tải các sản phẩm khả dụng lúc này. Lý do có thể:</p><p></p><p>- Chưa có cache nào được tạo và đồng thời không có kết nối internet.</p> |
| cantMakePayments | 1003 | In-App purchase không được phép trên thiết bị này. |
| noPurchasesToRestore | 1004 | Lỗi này cho biết Google Play không tìm thấy giao dịch mua hàng để khôi phục. |
| cantReadReceipt | 1005 | <p>Không có biên lai hợp lệ trên thiết bị. Điều này có thể là sự cố trong quá trình kiểm tra sandbox.</p><p>Không cần thực hiện hành động nào, nhưng về mặt logic nghiệp vụ, bạn có thể cung cấp ưu đãi cho người dùng hoặc nhắc họ sau.</p> |
| productPurchaseFailed | 1006 | Mua sản phẩm thất bại. Đọc `error.detail` (hoặc bật verbose logs để xem trong console) để biết lý do thực sự. `error.detail` chứa lỗi StoreKit 2 mà giao dịch mua hàng trả về, dưới dạng văn bản, nên code tìm kiếm mã `SKError` sẽ không tìm thấy nó. SDK báo cáo `SKError` với mã riêng của nó từ bảng trên, không phải là `1006`. Giao dịch mua bị hủy hoặc đang chờ cũng không phải `1006`: `makePurchase` trả về nó như một kết quả. Trong một số trường hợp hiếm gặp, `error.detail` không chứa lỗi StoreKit. Nếu bạn không thể xác định lý do cụ thể, hãy thử tạo [hồ sơ sandbox](test-purchases-in-sandbox) mới; nếu vẫn thất bại, hãy liên hệ hỗ trợ Apple. |
| refreshReceiptFailed | 1010 | Lỗi này cho biết không nhận được biên lai. Chỉ áp dụng cho StoreKit 1. |
| receiveRestoredTransactionsFailed | 1011 | Khôi phục giao dịch mua hàng thất bại. |
| billingPlanUnavailable | 1060 | Chỉ iOS, SDK 4.3.0+. Sản phẩm không cung cấp gói thanh toán được yêu cầu trên thiết bị này hoặc tại storefront này. Gói [cam kết 12 tháng](app-store-12-month-commitment) yêu cầu iOS 26.4 trở lên và ứng dụng được build bằng Xcode 26.5 trở lên. |


## Mã mạng tùy chỉnh \{#custom-network-codes\}

| Lỗi                | Mã | Mô tả                                                  |
| :------------------- | :--- | :----------------------------------------------------------- |
| notActivated         | 2002 | Bạn cần cấu hình đúng Adapty SDK bằng phương thức `activate`. Tìm hiểu cách thực hiện tại [Cài đặt & cấu hình Adapty SDK](sdk-installation-capacitor). |
| badRequest           | 2003 | Yêu cầu không hợp lệ.                                                 |
| serverError          | 2004 | Lỗi máy chủ.                                                |
| networkFailed        | 2005 | Yêu cầu mạng thất bại.                                  |
| decodingFailed       | 2006 | Lỗi này cho biết giải mã phản hồi thất bại. <br/> Trên SDK 4.6 trở lên, `adapty.setFallback` cũng thất bại với mã này khi [tệp fallback](capacitor-use-fallback-paywalls) iOS không có trong app bundle. |
| encodingFailed       | 2009 | Lỗi này cho biết mã hóa yêu cầu thất bại. <br/> Trên SDK 4.6 trở lên, `createFlowView` cũng thất bại với mã này khi [`preferredLocales`](capacitor-get-pb-paywalls#fetch-the-view-configuration) bị thiếu hoặc không phải là mảng chuỗi. |
| analyticsDisabled    | 3000 | Chúng tôi không thể xử lý các sự kiện analytics vì bạn đã tắt tính năng này. Tham khảo chủ đề [Tích hợp Analytics](analytics-integration) để biết chi tiết. |
| wrongParam           | 3001 | Lỗi này cho biết một số tham số của bạn không đúng: để trống khi không được phép để trống hoặc sai kiểu dữ liệu, v.v. <br/> Trên SDK 4.6 trở lên, `createFlowView` cũng thất bại với mã này trên iOS khi tệp cục bộ trong [`customAssets`](capacitor-get-pb-paywalls#customize-assets) không có trong app bundle. |
| activateOnceError    | 3005 | Không thể gọi phương thức `.activate` nhiều hơn một lần. |
| profileWasChanged    | 3006 | Hồ sơ người dùng đã thay đổi trong quá trình thực hiện thao tác.           |
| unsupportedData      | 3007 | Lỗi này cho biết định dạng dữ liệu không được SDK hỗ trợ. |
| persistingDataError  | 3100 | Đã xảy ra lỗi khi lưu dữ liệu.                           |
| fetchTimeoutError    | 3101 | Lỗi này có nghĩa là paywall không thể được tải trong giới hạn thời gian đã đặt. Để tránh tình huống này, hãy [thiết lập fallback cục bộ](fetch-paywalls-and-products). |
| operationInProgress  | 3201 | Chỉ iOS, SDK 4.3.0+. Được trả về bởi `showStoreMessages` khi một lệnh gọi trước đó vẫn đang hiển thị [store messages](capacitor-store-messages). Hãy đợi lệnh đó hoàn tất rồi thử lại. |
| resolverFailure      | 3202 | Chỉ iOS, SDK 4.3.0+. Được trả về bởi `showStoreMessages` khi không có window scene nào đang hoạt động ở foreground. Hãy gọi lại phương thức khi ứng dụng đang ở foreground. |
| operationInterrupted | 9000 | Thao tác này đã bị hệ thống gián đoạn.                |