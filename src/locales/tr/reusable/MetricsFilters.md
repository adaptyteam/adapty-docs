| Name                     | Type                         | Required           | Description                                                  |
| ------------------------ | ---------------------------- | ------------------ | ------------------------------------------------------------ |
| date                     | array of String values(data) | :heavy_plus_sign:  | Grafik verilerini almak istediğiniz tarih veya dönemi girin. |
| compare_date             | array of String values(data) | :heavy_minus_sign: | İki tarih veya dönemi karşılaştırıyorsanız, önceki olanı buraya, sonrakini `date` parametresine girin. |
| store                    | array of String values       | :heavy_minus_sign: | Satın alma işleminin yapıldığı uygulama mağazasına göre filtreleyin. Olası değerler: **app_store**, **play_store**, **stripe** ve özel mağaza kimlikleri. Özel bir mağaza kullanıyorsanız, Adapty Kontrol Paneli'nde ayarladığınız kimliği girin. |
| country                  | array of String values       | :heavy_minus_sign: | Satın alma işleminin gerçekleştiği ülkeyi ISO 3166-1 standardındaki 2 harfli ülke koduna göre filtreleyin. |
| store_product_id         | array of String values       | :heavy_minus_sign: | Uygulama mağazasındaki bir ürünün benzersiz tanımlayıcısı. Bu kimliği Adapty Kontrol Paneli'nin [**Products**](https://app.adapty.io/products) bölümünde görebilirsiniz. |
| duration                 | array of String              | :heavy_minus_sign: | Abonelik süresini belirtin. Olası değerler: <ul><li>Weekly</li><li>Monthly</li><li>2 months</li><li>3 months</li><li>6 months</li><li>Annual</li><li>Lifetime</li><li>Uncategorized</li></ul> |
| attribution_source       | array of String values       | :heavy_minus_sign: | Attribution için kaynak entegrasyon. Olası değerler:<ul><li>adjust</li><li>airbridge</li><li>apple_search_ads</li><li>appsflyer</li><li>branch</li><li>custom</li></ul> |
| attribution_status       | array of String values       | :heavy_minus_sign: | Attribution'ın organik mi yoksa organik olmayan mı olduğunu belirtir. Olası değerler: <ul><li>organic</li><li>non-organic</li><li>unknown</li></ul> |
| attribution_channel      | array of String values       | :heavy_minus_sign: | İşleme yol açan pazarlama kanalı.               |
| attribution_campaign     | array of String values       | :heavy_minus_sign: | İşlemi getiren pazarlama kampanyası.             |
| attribution_adgroup      | array of String values       | :heavy_minus_sign: | İşlemi getiren attribution reklam grubu.           |
| attribution_adset        | array of String values       | :heavy_minus_sign: | İşleme yol açan attribution reklam seti.              |
| attribution_creative     | array of String values       | :heavy_minus_sign: | Etkinliği ölçmek için izlenen bir reklam veya kampanyadaki belirli görsel ya da metin öğeleri (ör. tıklama, dönüşüm). |
| offer_category       | array of String values       | :heavy_minus_sign: | Veri almak istediğiniz teklif kategorilerini belirtin. Olası değerler:<ul><li>no_offer</li><li>introductory</li><li>promotional</li><li>offer_code</li><li>win_back</li><li>retention</li></ul> |
| offer_type           | array of String values       | :heavy_minus_sign: | Veri almak istediğiniz teklif türlerini belirtin. Olası değerler:<ul><li>free_trial</li><li>pay_as_you_go</li><li>pay_up_front</li></ul> |
| offer_id             | array of String values       | :heavy_minus_sign: | Veri almak istediğiniz belirli teklifleri belirtin.   |
