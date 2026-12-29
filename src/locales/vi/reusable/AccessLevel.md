
| Parameter | Type | Required | Nullable | Description |
| :---------------------------- | :------------ | -------- | -------- | :----------------------------------------------------------- |
| access_level_id | String | Yes | No | ID của Mức độ truy cập có trả phí được thiết lập trong Adapty Dashboard. |
| store | String | Yes | No | Nếu một giao dịch mua cấp quyền truy cập, `store` xác định cửa hàng đã xử lý thanh toán. Ví dụ bao gồm `app_store`, `play_store`, `stripe`, và **Store ID** của [cửa hàng tùy chỉnh](custom-store) của bạn. Nếu bạn cấp quyền truy cập thông qua Adapty Dashboard hoặc endpoint [Grant access level](api-adapty/operations/grantAccessLevel), `store` sẽ là `adapty`. |
| store_product_id | String | Yes | No | ID của sản phẩm trong cửa hàng ứng dụng (như App Store, Google Play, Stripe) đã mở khóa mức độ truy cập này. |
| store_base_plan_id | String | Yes | Yes | [Base plan ID](https://support.google.com/googleplay/android-developer/answer/12154973) trong Google Play hoặc [price ID](https://docs.stripe.com/products-prices/how-products-and-prices-work#use-products-and-prices) trong Stripe. |
| store_transaction_id | String | Yes | No | ID giao dịch trong cửa hàng ứng dụng (App Store, Google Play, Stripe, v.v.). |
| store_original_transaction_id | String | Yes | No | Đối với gói đăng ký, ID giao dịch gốc liên kết lần mua đầu tiên và tất cả các lần gia hạn. Đối với sản phẩm mua một lần bạn báo cáo bằng Set transaction, `store_original_transaction_id` và `store_transaction_id` là giống nhau. |
| offer | Object | Yes | No | Đối tượng [Offer](server-side-api-objects#offer). Có thể là `null` nếu khách hàng không có mức độ truy cập nào. |
| environment | String | No | No | Môi trường cho giao dịch đã cấp quyền truy cập. Các tùy chọn: `Sandbox`, `Production`. |
| starts_at | ISO 8601 date | Yes | Yes | Ngày giờ khi mức độ truy cập bắt đầu có hiệu lực. Có thể là trong tương lai. |
| purchased_at | ISO 8601 date | Yes | No | Ngày giờ của lần mua gần nhất cho mức độ truy cập. |
| originally_purchased_at | ISO 8601 date | Yes | No | Đối với các gói đăng ký, đây là ngày và giờ của lần mua đầu tiên (gốc) trong chuỗi, gắn với `store_original_transaction_id`. |
| expires_at | ISO 8601 date | Yes | Yes | Ngày giờ khi mức độ truy cập hết hạn. Có thể là trong quá khứ, hoặc `null` đối với quyền truy cập trọn đời. |
| renewal_cancelled_at | ISO 8601 date | Yes | Yes | Ngày giờ khi tính năng tự động gia hạn bị tắt cho một gói đăng ký. Gói đăng ký vẫn có thể còn hoạt động; chỉ là sẽ không tự động gia hạn nữa. Được đặt thành `null` nếu người dùng kích hoạt lại gói đăng ký. |
| billing_issue_detected_at | ISO 8601 date | Yes | Yes | Ngày giờ khi phát hiện sự cố thanh toán (như lỗi charge thẻ). Gói đăng ký vẫn có thể còn hoạt động. Trường này sẽ được xóa nếu thanh toán thành công sau đó. |
| is_in_grace_period | Boolean | Yes | No | Cho biết gói đăng ký có đang trong [thời gian ân hạn](https://developer.apple.com/news/?id=09122019c) hay không (chỉ áp dụng cho các gói đăng ký tự động gia hạn). |
| cancellation_reason | String | Yes | Yes | Lý do hủy, với các tùy chọn như: `voluntarily_cancelled`, `billing_error`, `price_increase`, `product_was_not_available`, `refund`, `upgraded`, `unknown`. |
