
## System StoreKit Kodları \{#system-storekit-codes\}

| Hata | Kod | Açıklama |
|-----|----|-----------|
| unknown | 0 | Bu hata, bilinmeyen veya beklenmedik bir hatanın oluştuğunu gösterir. |
| clientInvalid | 1 | Bu hata kodu, istemcinin gerçekleştirmeye çalıştığı eylemi yapmasına izin verilmediğini gösterir. |
| paymentCancelled | 2 | <p>Bu hata kodu, kullanıcının bir ödeme isteğini iptal ettiğini gösterir.</p><p>Herhangi bir işlem yapmanıza gerek yoktur; ancak iş mantığı açısından kullanıcıya indirim sunabilir veya daha sonra hatırlatabilirsiniz.</p> |
| paymentInvalid | 3 | Bu hata, ödeme parametrelerinden birinin mağaza tarafından tanınmadığını gösterir. |
| paymentNotAllowed | 4 | <p>Bu hata kodu, kullanıcının ödeme yapma yetkisine sahip olmadığını gösterir. Olası nedenler:</p><p></p><p>- Kullanıcının bulunduğu ülkede ödemeler desteklenmiyor.</p><p>- Kullanıcı reşit değil.</p> |
| storeProductNotAvailable | 5 | Bu hata kodu, istenen ürünün App Store'da bulunmadığını gösterir. Ürünün kullanılan ülke için mevcut olduğundan emin olun. |
| cloudServicePermissionDenied | 6 | Bu hata kodu, kullanıcının Cloud servis bilgilerine erişime izin vermediğini gösterir. |
| cloudServiceNetworkConnectionFailed | 7 | Bu hata kodu, cihazın ağa bağlanamadığını gösterir. |
| cloudServiceRevoked | 8 | Bu hata kodu, kullanıcının bu cloud servisini kullanma iznini iptal ettiğini gösterir. |
| privacyAcknowledgementRequired | 9 | Bu hata kodu, kullanıcının henüz mağaza gizlilik politikasını onaylamadığını gösterir. |
| unauthorizedRequestData | 10 | Bu hata kodu, isteğin hatalı oluşturulduğunu gösterir. |
| invalidOfferIdentifier | 11 | <p>Teklif tanımlayıcısı geçerli değil. Olası nedenler:</p><p></p><p>- App Store'da bu tanımlayıcıya sahip bir teklif oluşturmadınız.</p><p>- Teklifi iptal ettiniz.</p><p>- Teklif ID'sini yanlış yazdınız.</p> |
| invalidSignature | 12 | Bu hata kodu, ödeme indirimindeki imzanın geçerli olmadığını gösterir. **Subscription key ID** alanını doldurduğunuzdan ve **App Store promotional offers** bölümüne **Subscription key (.p8 file)** yüklediğinizden emin olun. Ayrıntılar için [Add the In-App Purchase key to Adapty](generate-in-app-purchase-key#add-the-key-to-adapty) sayfasına bakın. |
| missingOfferParams | 13 | <p>Bu hata, Adapty entegrasyonunda veya tekliflerde sorun olduğunu gösterir.</p><p>Nasıl yapılandırılacağı hakkında ayrıntılar için [Configure App Store integration](app-store-connection-configuration) ve [Offers](offers) sayfalarına bakın.</p> |
| invalidOfferPrice | 14 | Bu hata kodu, mağazada belirttiğiniz fiyatın artık geçerli olmadığını gösterir. Teklifler her zaman indirimli bir fiyatı temsil etmelidir. |

## Özel Android Kodları \{#custom-android-codes\}

| Hata | Kod | Açıklama |
|-----|----|-----------|
| adaptyNotInitialized | 20 | Adapty SDK'yı `activate` metoduyla düzgün şekilde yapılandırmanız gerekiyor. Nasıl yapılacağını öğrenmek için [Install & configure Adapty SDK](sdk-installation-capacitor) sayfasına bakın. |
| productNotFound | 22 | Bu hata, satın alma için istenen ürünün mağazada mevcut olmadığını gösterir. |
| currentSubscriptionToUpdateNotFoundInHistory | 24 | Yenilenmesi gereken orijinal abonelik bulunamadı. |
| billingServiceTimeout | 97 | Bu hata, isteğin Google Play yanıt vermeden önce maksimum zaman aşımına ulaştığını gösterir. Bu durum, örneğin Play Billing Library çağrısının istediği eylemin gerçekleştirilmesindeki gecikmeden kaynaklanabilir. |
| featureNotSupported | 98 | İstenen özellik, mevcut cihazda Play Store tarafından desteklenmiyor. |
| billingServiceDisconnected | 99 | Bu kritik hata, istemci uygulamanın `BillingClient` aracılığıyla Google Play Store hizmetiyle olan bağlantısının kesildiğini gösterir. |
| billingServiceUnavailable | 102 | Bu geçici hata, Google Play Billing hizmetinin şu anda kullanılamadığını gösterir. Çoğu durumda bu, istemci cihaz ile Google Play Billing hizmetleri arasında bir ağ bağlantısı sorunu olduğu anlamına gelir. |
| billingUnavailable | 103 | <p>Bu hata, satın alma işlemi sırasında kullanıcıyla ilgili bir faturalandırma hatasının oluştuğunu gösterir. Bu hatanın oluşabileceği durumlar şunlardır:</p><p></p><p>1\. Kullanıcının cihazındaki Play Store uygulaması güncel değil.</p><p>2. Kullanıcı desteklenmeyen bir ülkede bulunuyor.</p><p>3. Kullanıcı bir kurumsal kullanıcıdır ve kurumsal yöneticisi satın alma yapılmasını devre dışı bırakmıştır.</p><p>4. Google Play, kullanıcının ödeme yönteminden ücret alamıyor. Örneğin, kullanıcının kredi kartının süresi dolmuş olabilir.</p><p>5. Kullanıcı Play Store uygulamasında oturum açmamış.</p> |
| developerError | 105 | Bu, bir API'yi hatalı kullandığınızı gösteren kritik bir hatadır. |
| billingError | 106 | Bu, Google Play'in kendisinde bir iç sorun olduğunu gösteren kritik bir hatadır. |
| itemAlreadyOwned | 107 | Consumable ürün zaten satın alınmış. |
| itemNotOwned | 108 | Bu hata, öğe üzerinde istenen eylemin başarısız olduğunu gösterir. |
| billingNetworkError | 112 | Bu hata, cihaz ile Play sistemleri arasındaki ağ bağlantısında bir sorun olduğunu gösterir. |


## Özel StoreKit Kodları \{#custom-storekit-codes\}

| Hata | Kod | Açıklama |
|-----|----|-----------|
| noProductIDsFound | 1000 | <p>Bu hata, paywall'daki ürünlerin hiçbirinin mağazada mevcut olmadığını gösterir.</p><p>Bu hatayla karşılaşıyorsanız çözmek için aşağıdaki adımları izleyin:</p><p></p><p>1. Tüm ürünlerin Adapty Kontrol Paneli'ne eklenip eklenmediğini kontrol edin.</p><p>2. Uygulamanızın Bundle ID'sinin Apple Connect'tekiyle eşleştiğinden emin olun.</p><p>3. Uygulama mağazalarındaki ürün tanımlayıcılarının Kontrol Paneli'ne eklediğinizlerle eşleştiğini doğrulayın. Tanımlayıcıların, mağazada zaten dahil edilmediği sürece Bundle ID içermemesi gerektiğini unutmayın.</p><p>4. Apple vergi ayarlarınızda uygulamanın ücretli durumunun aktif olduğunu onaylayın. Vergi bilgilerinizin güncel ve sertifikalarınızın geçerli olduğundan emin olun.</p><p>5. Uygulamaya bir banka hesabı bağlı olup olmadığını kontrol edin; bu sayede para kazanmaya uygun hale gelir.</p><p>6. Ürünlerin tüm bölgelerde mevcut olup olmadığını kontrol edin. Ayrıca ürünlerinizin **"Ready to Submit"** durumunda olduğundan emin olun.</p><p>7. Android'de, her tek seferlik ürünün aktif bir [geriye dönük uyumlu satın alma seçeneğine](android-products#backwards-compatible-purchase-option-for-one-time-products) sahip olduğunu doğrulayın. Bu seçenek olmadan SDK, `NO_ELIGIBLE_OFFER` uyarısı kaydeder ve ürünü yükleyemez.</p> |
| productRequestFailed | 1002 | <p>Şu anda mevcut ürünler alınamıyor. Olası neden:</p><p></p><p>- Henüz önbellek oluşturulmamış ve aynı zamanda internet bağlantısı yok.</p> |
| cantMakePayments | 1003 | Bu cihazda Uygulama İçi satın almalara izin verilmiyor. |
| noPurchasesToRestore | 1004 | Bu hata, Google Play'in geri yüklenecek satın alma bulamadığını gösterir. |
| cantReadReceipt | 1005 | <p>Cihazda geçerli bir makbuz bulunmuyor. Bu durum sandbox testleri sırasında sorun oluşturabilir.</p><p>Herhangi bir işlem yapmanıza gerek yoktur; ancak iş mantığı açısından kullanıcıya indirim sunabilir veya daha sonra hatırlatabilirsiniz.</p> |
| productPurchaseFailed | 1006 | Ürün satın alma işlemi başarısız oldu. Gerçek nedeni görmek için `error.detail`'i okuyun (veya konsolda görmek için ayrıntılı logları etkinleştirin). `error.detail`, satın almanın döndürdüğü StoreKit 2 hatasını metin olarak içerir; bu nedenle `SKError` kodu arayan kod bunu bulamaz. SDK, yukarıdaki tablodan kendi koduyla bir `SKError` bildirir, `1006` olarak değil. İptal edilen veya beklemedeki bir satın alma da `1006` değildir: `makePurchase` bunu sonuç olarak döndürür. Nadir durumlarda `error.detail` hiçbir StoreKit hatası içermez. Belirli bir neden tespit edemiyorsanız yeni bir [sandbox profili](test-purchases-in-sandbox) deneyin; sorun devam ederse Apple desteğine başvurun. |
| refreshReceiptFailed | 1010 | Bu hata, makbuzun alınamadığını gösterir. Yalnızca StoreKit 1 için geçerlidir. |
| receiveRestoredTransactionsFailed | 1011 | Satın alma geri yükleme işlemi başarısız oldu. |
| billingPlanUnavailable | 1060 | Yalnızca iOS, SDK 4.3.0+. Ürün, bu cihazda veya bu storefront'ta istenen faturalandırma planını sunmuyor. [12 aylık taahhüt](app-store-12-month-commitment) planı, iOS 26.4 veya üzerini ve Xcode 26.5 veya üzeriyle derlenmiş bir uygulama gerektirir. |


## Özel Ağ Kodları \{#custom-network-codes\}

| Hata                | Kod | Açıklama                                                  |
| :------------------- | :--- | :----------------------------------------------------------- |
| notActivated         | 2002 | Adapty SDK'yı `activate` metoduyla düzgün şekilde yapılandırmanız gerekiyor. Nasıl yapılacağını öğrenmek için [Install & configure Adapty SDK](sdk-installation-capacitor) sayfasına bakın. |
| badRequest           | 2003 | Hatalı istek.                                                 |
| serverError          | 2004 | Sunucu hatası.                                                |
| networkFailed        | 2005 | Ağ isteği başarısız oldu.                                  |
| decodingFailed       | 2006 | Bu hata, yanıt kod çözme işleminin başarısız olduğunu gösterir. <br/> SDK 4.6 ve sonrasında, iOS [yedek dosyası](capacitor-use-fallback-paywalls) uygulama paketinde değilse `adapty.setFallback` da bu kodla başarısız olur. |
| encodingFailed       | 2009 | Bu hata, istek kodlama işleminin başarısız olduğunu gösterir. <br/> SDK 4.6 ve sonrasında, [`preferredLocales`](capacitor-get-pb-paywalls#fetch-the-view-configuration) eksik veya bir dize dizisi değilse `createFlowView` de bu kodla başarısız olur. |
| analyticsDisabled    | 3000 | Analitik olayları işleyemiyoruz çünkü bunu devre dışı bıraktınız. Ayrıntılar için [Analytics integration](analytics-integration) konusuna bakın. |
| wrongParam           | 3001 | Bu hata, bazı parametrelerinizin doğru olmadığını gösterir: boş bırakılamayacak bir alan boş veya yanlış tür vb. <br/> SDK 4.6 ve sonrasında, [`customAssets`](capacitor-get-pb-paywalls#customize-assets) içindeki yerel bir dosya uygulama paketinde değilse `createFlowView` de iOS'ta bu kodla başarısız olur. |
| activateOnceError    | 3005 | `.activate` metodunu birden fazla kez çağırmak mümkün değil. |
| profileWasChanged    | 3006 | İşlem sırasında kullanıcı profili değiştirildi.           |
| unsupportedData      | 3007 | Bu hata, veri formatının SDK tarafından desteklenmediğini gösterir. |
| persistingDataError  | 3100 | Veri kaydedilirken bir hata oluştu.                           |
| fetchTimeoutError    | 3101 | Bu hata, paywall'ın belirlenen süre içinde alınamadığı anlamına gelir. Bu durumu önlemek için [yerel yedekler ayarlayın](fetch-paywalls-and-products). |
| operationInProgress  | 3201 | Yalnızca iOS, SDK 4.3.0+. Önceki bir çağrı hâlâ [mağaza mesajlarını](capacitor-store-messages) gösterirken `showStoreMessages` tarafından döndürülür. Tamamlanmasını bekleyin, ardından tekrar deneyin. |
| resolverFailure      | 3202 | Yalnızca iOS, SDK 4.3.0+. Ön planda aktif pencere sahnesi mevcut olmadığında `showStoreMessages` tarafından döndürülür. Uygulama ön plandayken metodu tekrar çağırın. |
| operationInterrupted | 9000 | Bu işlem sistem tarafından kesintiye uğratıldı.                |