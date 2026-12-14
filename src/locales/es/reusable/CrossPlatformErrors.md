
##  Códigos de sistema de StoreKit \{#system-storekit-codes\}

| Error | Código | Descripción |
|-----|----|-----------|
| unknown | 0 | Este error indica que ocurrió un error desconocido o inesperado. |
| clientInvalid | 1 | Este código de error indica que el cliente no tiene permiso para realizar la acción intentada. |
| paymentCancelled | 2 | <p>Este código de error indica que el usuario canceló una solicitud de pago.</p><p>No se requiere ninguna acción, aunque desde el punto de vista de la lógica de negocio, puedes ofrecer un descuento al usuario o recordárselo más adelante.</p> |
| paymentInvalid | 3 | Este error indica que uno de los parámetros de pago no fue reconocido por el store. |
| paymentNotAllowed | 4 | <p>Este código de error indica que el usuario no tiene permiso para autorizar pagos. Posibles motivos:</p><p></p><p>- Los pagos no están disponibles en el país del usuario.</p><p>- El usuario es menor de edad.</p> |
| storeProductNotAvailable | 5 | Este código de error indica que el producto solicitado no está disponible en el App Store. Asegúrate de que el producto esté disponible para el país utilizado. |
| cloudServicePermissionDenied | 6 | Este código de error indica que el usuario no ha permitido el acceso a la información del servicio en la nube. |
| cloudServiceNetworkConnectionFailed | 7 | Este código de error indica que el dispositivo no pudo conectarse a la red. |
| cloudServiceRevoked | 8 | Este código de error indica que el usuario ha revocado el permiso para usar este servicio en la nube. |
| privacyAcknowledgementRequired | 9 | Este código de error indica que el usuario aún no ha aceptado la política de privacidad del store. |
| unauthorizedRequestData | 10 | Este código de error indica que la solicitud está construida incorrectamente. |
| invalidOfferIdentifier | 11 | <p>El identificador de la oferta no es válido. Posibles motivos:</p><p></p><p>- No has configurado una oferta con ese identificador en el App Store.</p><p>- Has revocado la oferta.</p><p>- Has escrito mal el ID de la oferta.</p> |
| invalidSignature | 12 | Este código de error indica que la firma en un descuento de pago no es válida. Asegúrate de haber completado el campo **Subscription key ID** y de haber subido la **Subscription key (.p8 file)** en la sección **App Store promotional offers**. Consulta [Añadir la clave de compra in-app a Adapty](generate-in-app-purchase-key#add-the-key-to-adapty) para más detalles. |
| missingOfferParams | 13 | <p>Este error indica problemas con la integración de Adapty o con las ofertas.</p><p>Consulta [Configurar la integración con App Store](app-store-connection-configuration) y [Ofertas](offers) para saber cómo configurarlas.</p> |
| invalidOfferPrice | 14 | Este código de error indica que el precio que especificaste en el store ya no es válido. Las ofertas siempre deben representar un precio con descuento. |

## Códigos personalizados de Android \{#custom-android-codes\}

| Error | Código | Descripción |
|-----|----|-----------|
| adaptyNotInitialized | 20 | Necesitas configurar correctamente el SDK de Adapty mediante el método `activate`. Aprende cómo hacerlo en [Instalar y configurar el SDK de Adapty](sdk-installation-capacitor). |
| productNotFound | 22 | Este error indica que el producto solicitado para la compra no está disponible en el store. |
| currentSubscriptionToUpdateNotFoundInHistory | 24 | No se encontró la suscripción original que necesita renovarse. |
| billingServiceTimeout | 97 | Este error indica que la solicitud alcanzó el tiempo máximo de espera antes de que Google Play pudiera responder. Esto puede deberse, por ejemplo, a un retraso en la ejecución de la acción solicitada por la llamada a la Play Billing Library. |
| featureNotSupported | 98 | La función solicitada no es compatible con el Play Store en el dispositivo actual. |
| billingServiceDisconnected | 99 | Este error fatal indica que la conexión de la app cliente con el servicio de Google Play Store a través de `BillingClient` se ha interrumpido. |
| billingServiceUnavailable | 102 | Este error transitorio indica que el servicio de facturación de Google Play no está disponible actualmente. En la mayoría de los casos, significa que hay un problema de conexión de red entre el dispositivo cliente y los servicios de Google Play Billing. |
| billingUnavailable | 103 | <p>Este error indica que se produjo un error de facturación del usuario durante el proceso de compra. Algunos ejemplos de cuándo puede ocurrir:</p><p></p><p>1\. La app del Play Store en el dispositivo del usuario está desactualizada.</p><p>2. El usuario se encuentra en un país no compatible.</p><p>3. El usuario es un empleado de empresa y su administrador ha desactivado las compras para los usuarios.</p><p>4. Google Play no puede cobrar el método de pago del usuario. Por ejemplo, la tarjeta de crédito del usuario puede haber caducado.</p><p>5. El usuario no ha iniciado sesión en la app del Play Store.</p> |
| developerError | 105 | Este es un error fatal que indica que estás usando una API de forma incorrecta. |
| billingError | 106 | Este es un error fatal que indica un problema interno con Google Play. |
| itemAlreadyOwned | 107 | El producto consumible ya ha sido comprado. |
| itemNotOwned | 108 | Este error indica que la acción solicitada sobre el artículo falló sin |
| billingNetworkError | 112 | Este error indica que hubo un problema con la conexión de red entre el dispositivo y los sistemas de Play. |


## Códigos personalizados de StoreKit \{#custom-storekit-codes\}

| Error | Código | Descripción |
|-----|----|-----------|
| noProductIDsFound | 1000 | <p>Este error indica que ninguno de los productos del paywall está disponible en el store.</p><p>Si encuentras este error, sigue los pasos a continuación para resolverlo:</p><p></p><p>1. Comprueba si todos los productos se han añadido al Adapty Dashboard.</p><p>2. Asegúrate de que el Bundle ID de tu app coincide con el de Apple Connect.</p><p>3. Verifica que los identificadores de producto de los stores coincidan con los que has añadido al Dashboard. Ten en cuenta que los identificadores no deben contener el Bundle ID, a menos que ya esté incluido en el store.</p><p>4. Confirma que el estado de pago de la app está activo en la configuración fiscal de Apple. Asegúrate de que tu información fiscal esté actualizada y de que tus certificados sean válidos.</p><p>5. Comprueba si hay una cuenta bancaria vinculada a la app para que pueda ser elegible para la monetización.</p><p>6. Comprueba si los productos están disponibles en todas las regiones. Además, asegúrate de que tus productos se encuentren en estado **"Ready to Submit"**.</p><p>7. En Android, verifica que cada compra única tenga una [opción de compra compatible con versiones anteriores](android-products#backwards-compatible-purchase-option-for-one-time-products) activa. Sin ella, el SDK registra una advertencia con `NO_ELIGIBLE_OFFER` y no puede cargar el producto.</p> |
| productRequestFailed | 1002 | <p>No se pueden obtener los productos disponibles en este momento. Posible motivo:</p><p></p><p>- Aún no se ha creado ninguna caché y no hay conexión a internet al mismo tiempo.</p> |
| cantMakePayments | 1003 | Las compras in-app no están permitidas en este dispositivo. |
| noPurchasesToRestore | 1004 | Este error indica que Google Play no encontró la compra para restaurar. |
| cantReadReceipt | 1005 | <p>No hay ningún recibo válido disponible en el dispositivo. Esto puede ser un problema durante las pruebas en sandbox.</p><p>No se requiere ninguna acción, aunque desde el punto de vista de la lógica de negocio, puedes ofrecer un descuento al usuario o recordárselo más adelante.</p> |
| productPurchaseFailed | 1006 | La compra del producto falló. Lee `error.detail` (o activa los registros detallados para verlo en la consola) para conocer el motivo real. `error.detail` contiene el error de StoreKit 2 que devolvió la compra, como texto, por lo que el código que busca un código `SKError` no lo encontrará. El SDK reporta un `SKError` con su propio código de la tabla anterior, no como `1006`. Una compra cancelada o pendiente tampoco es `1006`: `makePurchase` la devuelve como resultado. En casos excepcionales, `error.detail` no contiene ningún error de StoreKit. Si no puedes identificar un motivo concreto, prueba con un nuevo [perfil de sandbox](test-purchases-in-sandbox); si sigue fallando, contacta con el soporte de Apple. |
| refreshReceiptFailed | 1010 | Este error indica que no se recibió el recibo. Solo aplica a StoreKit 1. |
| receiveRestoredTransactionsFailed | 1011 | La restauración de compras falló. |
| billingPlanUnavailable | 1060 | Solo iOS, SDK 4.3.0+. El producto no ofrece el plan de facturación solicitado en este dispositivo o en esta región de la tienda. Un plan de [compromiso de 12 meses](app-store-12-month-commitment) requiere iOS 26.4 o posterior y una app compilada con Xcode 26.5 o posterior. |


## Códigos personalizados de red \{#custom-network-codes\}

| Error                | Código | Descripción                                                  |
| :------------------- | :--- | :----------------------------------------------------------- |
| notActivated         | 2002 | Necesitas configurar correctamente el SDK de Adapty mediante el método `activate`. Aprende cómo hacerlo en [Instalar y configurar el SDK de Adapty](sdk-installation-capacitor). |
| badRequest           | 2003 | Solicitud incorrecta.                                        |
| serverError          | 2004 | Error de servidor.                                           |
| networkFailed        | 2005 | La solicitud de red falló.                                   |
| decodingFailed       | 2006 | Este error indica que falló la decodificación de la respuesta. |
| encodingFailed       | 2009 | Este error indica que falló la codificación de la solicitud. |
| analyticsDisabled    | 3000 | No podemos gestionar eventos de análisis porque los has desactivado. Consulta el tema [Integración de análisis](analytics-integration) para más detalles. |
| wrongParam           | 3001 | Este error indica que alguno de tus parámetros no es correcto: está en blanco cuando no puede estarlo, o es del tipo incorrecto, etc. |
| activateOnceError    | 3005 | No es posible llamar al método `.activate` más de una vez. |
| profileWasChanged    | 3006 | El perfil de usuario cambió durante la operación.            |
| unsupportedData      | 3007 | Este error indica que el formato de los datos no es compatible con el SDK. |
| persistingDataError  | 3100 | Se produjo un error al guardar los datos.                    |
| fetchTimeoutError    | 3101 | Este error significa que el paywall no se pudo obtener dentro del límite establecido. Para evitar esta situación, [configura fallbacks locales](fetch-paywalls-and-products). |
| operationInProgress  | 3201 | Solo iOS, SDK 4.3.0+. Lo devuelve `showStoreMessages` cuando una llamada anterior sigue mostrando [mensajes del store](capacitor-store-messages). Espera a que finalice y vuelve a intentarlo. |
| resolverFailure      | 3202 | Solo iOS, SDK 4.3.0+. Lo devuelve `showStoreMessages` cuando no existe ninguna escena de ventana activa en primer plano. Llama al método de nuevo cuando la app esté en primer plano. |
| operationInterrupted | 9000 | El sistema interrumpió esta operación.                       |