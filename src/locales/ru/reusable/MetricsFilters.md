| Name                     | Type                         | Required           | Description                                                  |
| ------------------------ | ---------------------------- | ------------------ | ------------------------------------------------------------ |
| date                     | array of String values(data) | :heavy_plus_sign:  | Введите дату или период, за который нужно получить данные графика. |
| compare_date             | array of String values(data) | :heavy_minus_sign: | При сравнении двух дат или периодов введите более раннюю здесь, а более позднюю — в параметре `date`. |
| store                    | array of String values       | :heavy_minus_sign: | Фильтр по стору, в котором была совершена покупка. Возможные значения: **app_store**, **play_store**, **stripe** и любой пользовательский ID стора. При использовании пользовательского стора введите его ID, указанный в дашборде Adapty. |
| country                  | array of String values       | :heavy_minus_sign: | Фильтр по двухбуквенному коду страны, в которой была совершена покупка, в соответствии со стандартом ISO 3166-1. |
| store_product_id         | array of String values       | :heavy_minus_sign: | Уникальный идентификатор продукта из стора. Этот ID можно найти в разделе [**Products**](https://app.adapty.io/products) дашборда Adapty. |
| duration                 | array of String              | :heavy_minus_sign: | Укажите длительность подписки. Возможные значения: <ul><li>Weekly</li><li>Monthly</li><li>2 months</li><li>3 months</li><li>6 months</li><li>Annual</li><li>Lifetime</li><li>Uncategorized</li></ul> |
| attribution_source       | array of String values       | :heavy_minus_sign: | Источник интеграции для атрибуции. Возможные значения:<ul><li>adjust</li><li>airbridge</li><li>apple_search_ads</li><li>appsflyer</li><li>branch</li><li>custom</li></ul> |
| attribution_status       | array of String values       | :heavy_minus_sign: | Указывает, является ли атрибуция органической или неорганической. Возможные значения: <ul><li>organic</li><li>non-organic</li><li>unknown</li></ul> |
| attribution_channel      | array of String values       | :heavy_minus_sign: | Маркетинговый канал, через который была совершена транзакция. |
| attribution_campaign     | array of String values       | :heavy_minus_sign: | Маркетинговая кампания, которая привела к транзакции.        |
| attribution_adgroup      | array of String values       | :heavy_minus_sign: | Рекламная группа атрибуции, которая привела к транзакции.    |
| attribution_adset        | array of String values       | :heavy_minus_sign: | Рекламный набор атрибуции, который привёл к транзакции.      |
| attribution_creative     | array of String values       | :heavy_minus_sign: | Конкретные визуальные или текстовые элементы объявления или кампании, отслеживаемые для оценки эффективности (например, клики, конверсии). |
| offer_category       | array of String values       | :heavy_minus_sign: | Укажите категории офферов, по которым нужно получить данные. Возможные значения:<ul><li>no_offer</li><li>introductory</li><li>promotional</li><li>offer_code</li><li>win_back</li><li>retention</li></ul> |
| offer_type           | array of String values       | :heavy_minus_sign: | Укажите типы офферов, по которым нужно получить данные. Возможные значения:<ul><li>free_trial</li><li>pay_as_you_go</li><li>pay_up_front</li></ul> |
| offer_id             | array of String values       | :heavy_minus_sign: | Укажите конкретные офферы, по которым нужно получить данные. |
