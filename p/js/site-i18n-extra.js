/*
 * Additional static language pack for the shared site i18n runtime.
 * Generated from the reviewed source catalog; no translation service is used at runtime.
 */
(function registerAdditionalSiteLanguages(global) {
  "use strict";

  const generatedCatalog = {
  "设备位置": {
    "zh-Hant": "裝置位置",
    "en": "Device location",
    "ja": "デバイスの位置情報",
    "ko": "기기 위치",
    "es": "Ubicación del dispositivo"
  },
  "霜蓝 AI 仅在你当前的问题需要当前位置时使用前台定位，例如查询当地天气、附近兽聚或获取当前位置。首次使用需授权；可在「数据与隐私」关闭 AI 位置访问，或在设备系统设置或浏览器网站设置撤回授权。拒绝后仍可手动输入城市，服务不会使用 IP 定位替代。我们不会持续追踪或建立位置历史。": {
    "zh-Hant": "霜藍 AI 僅在你目前的問題需要得知所在位置時使用前景定位，例如查詢當地天氣、附近的獸聚或目前位置。首次使用時需要授權。你可以在「資料與隱私」關閉 AI 位置存取權，或在裝置的系統設定或瀏覽器的網站設定撤銷授權。拒絕後仍可手動輸入城市，服務不會改用 IP 定位。我們不會持續追蹤或建立位置紀錄。",
    "en": "Sunland AI uses foreground location only when your current question requires it, for example to check local weather, find nearby furry events or show your location. You must grant permission the first time. You can turn off AI location access in Data and Privacy or revoke permission in your device or browser site settings. If you decline, you can still enter a city manually. We do not use IP geolocation as a fallback, track you continuously or keep a location history.",
    "ja": "霜藍 AI は、現地の天気、近くのファーリーイベント、現在地など、今の質問に位置情報が必要な場合に限り、フォアグラウンドで位置情報を取得します。初回は許可が必要です。「データとプライバシー」で AI の位置情報へのアクセスをオフにするか、端末の設定やブラウザのサイト設定で許可を取り消せます。拒否しても都市名を手入力できます。IP アドレスによる代替測位や継続的な追跡、位置履歴の作成は行いません。",
    "ko": "Sunland AI는 현지 날씨, 근처 퍼리 행사 또는 현재 위치를 묻는 등 이번 질문에 위치가 필요할 때만 포그라운드에서 위치를 확인합니다. 처음 사용할 때 권한을 허용해야 합니다. 데이터 및 개인정보 보호에서 AI의 위치 접근을 끄거나 기기 설정 또는 브라우저의 사이트 설정에서 권한을 취소할 수 있습니다. 거부해도 도시를 직접 입력할 수 있습니다. IP로 위치를 대신 추정하거나 지속적으로 추적하거나 위치 기록을 만들지 않습니다.",
    "es": "Sunland AI solo accede a tu ubicación en primer plano cuando lo requiere tu pregunta, por ejemplo para consultar el tiempo local, buscar eventos furry cercanos o mostrar dónde estás. La primera vez debes dar permiso. Puedes desactivar el acceso de la IA a la ubicación en Datos y privacidad o revocar el permiso en los ajustes del dispositivo o del sitio en el navegador. Si lo rechazas, puedes escribir la ciudad. No recurrimos a la geolocalización por IP ni hacemos un seguimiento continuo ni creamos un historial de ubicaciones."
  },
  "App 使用设备系统定位及其逆地理编码服务；系统服务可能为解析地点接收坐标。网页端使用浏览器定位；需要识别城市、区县时，会把本次坐标发给免费的": {
    "zh-Hant": "App 使用裝置系統的定位與反向地理編碼服務，系統服務可能接收座標以辨識地點。網頁版使用瀏覽器定位，需要辨識城市或區縣時，會將本次座標傳給免費的",
    "en": "The app uses your operating system’s location and reverse geocoding services. They may receive coordinates to identify a place. The website uses browser location. To identify a city, district or county, it sends the current coordinates to the free",
    "ja": "アプリは端末の測位サービスと逆ジオコーディングを利用します。場所を特定するためにシステムサービスが座標を受け取ることがあります。ウェブ版はブラウザの位置情報を使い、都市や市区町村を特定する際に、その時点の座標を無料の",
    "ko": "앱은 기기 운영체제의 위치 서비스와 역지오코딩을 사용합니다. 시스템 서비스는 장소를 식별하기 위해 좌표를 받을 수 있습니다. 웹에서는 브라우저의 위치 기능을 사용하며 도시나 시군구를 식별할 때 현재 좌표를 무료",
    "es": "La aplicación usa los servicios de ubicación y geocodificación inversa del sistema, que pueden recibir coordenadas para identificar un lugar. La web usa la ubicación del navegador. Para identificar la ciudad, el distrito o el municipio, envía las coordenadas actuales al servicio gratuito de"
  },
  "客户端逆地理编码服务，该服务也可能看到连接 IP。它仅用于把坐标转换为地名，不用于 IP 定位回退。网页目前不提供门牌级逆地理编码。": {
    "zh-Hant": "用戶端反向地理編碼服務。該服務也可能看到連線 IP。它僅用於將座標轉換為地名，不用於 IP 定位備援。網頁版目前不提供門牌級反向地理編碼。",
    "en": "client-side reverse geocoding service, which may also see your connection’s IP address. We use this service only to turn coordinates into place names. We do not use it for IP geolocation. The website does not currently support reverse geocoding to a street number.",
    "ja": "クライアント向け逆ジオコーディングサービスに送信します。このサービスでは接続元の IP アドレスも確認できる場合があります。利用目的は座標を地名に変換することだけで、IP アドレスによる代替測位には使いません。現在、ウェブ版は番地までの逆ジオコーディングに対応していません。",
    "ko": "클라이언트 역지오코딩 서비스로 보냅니다. 이 서비스는 연결 IP도 볼 수 있습니다. 좌표를 지명으로 변환하는 데에만 사용하며 IP 기반 대체 위치 확인에는 사용하지 않습니다. 웹에서는 현재 건물 번호 단위의 역지오코딩을 지원하지 않습니다.",
    "es": "de geocodificación inversa para clientes. Este servicio también puede ver la IP de la conexión. Solo lo usamos para convertir coordenadas en nombres de lugares, sin recurrir a la geolocalización por IP. La web aún no ofrece geocodificación inversa a nivel de número de calle."
  },
  "本轮所需的地名等信息提交给霜蓝 AI 网关，并可能发送给 DeepSeek。坐标仅在直线距离计算需要时临时提交网关；明确查询详细地址时，App 可在本机临时显示系统识别的地址。定位工具的原始结果不写入聊天库、同步记录、分析或错误日志；回复中使用的城市、区县等会随普通聊天保存。FCC 与公开网页搜索只使用必要的城市、区县或公开目的地。": {
    "zh-Hant": "本輪所需的地名等資訊會提交給霜藍 AI 閘道，也可能傳送給 DeepSeek。只有計算直線距離時，座標才會暫時提交給閘道。你明確查詢詳細地址時，App 可在本機暫時顯示系統辨識的地址。定位工具的原始結果不會寫入聊天資料庫、同步紀錄、分析或錯誤日誌。回覆中使用的城市、區縣等資訊會隨一般聊天儲存。FCC 與公開網頁搜尋僅使用必要的城市、區縣或公開目的地。",
    "en": "Place names and other details needed for this turn go to the Sunland AI gateway and may be sent to DeepSeek. Coordinates are sent temporarily to the gateway only to calculate straight-line distances. If you explicitly ask for a full address, the app may briefly display the address identified by the system on your device. Raw location tool results are excluded from the chat database, sync records, analytics and error logs. Cities, districts and counties mentioned in replies are saved with normal chats. FCC and public web searches use only the necessary city, district, county or public destination.",
    "ja": "今回の回答に必要な地名などは霜藍 AI ゲートウェイに送信され、DeepSeek にも送られることがあります。座標をゲートウェイに一時的に送るのは直線距離の計算に必要な場合だけです。詳細な住所を明示的に尋ねた場合、アプリはシステムが特定した住所を端末上に一時表示できます。位置情報ツールの生データは、チャットデータベース、同期記録、分析、エラーログに記録されません。回答に含まれる都市や市区町村は通常のチャットとともに保存されます。FCC と公開ウェブ検索では、必要な都市、市区町村、公開されている目的地だけを使用します。",
    "ko": "이번 답변에 필요한 지명 등의 정보는 Sunland AI 게이트웨이에 전달되며 DeepSeek에도 전송될 수 있습니다. 좌표는 직선거리를 계산할 때만 게이트웨이에 일시적으로 전송됩니다. 상세 주소를 명시적으로 요청하면 앱이 시스템에서 식별한 주소를 기기에 잠시 표시할 수 있습니다. 위치 도구의 원본 결과는 채팅 데이터베이스, 동기화 기록, 분석 또는 오류 로그에 기록되지 않습니다. 답변에 포함된 도시나 시군구는 일반 채팅과 함께 저장됩니다. FCC와 공개 웹 검색에는 필요한 도시, 시군구 또는 공개된 목적지만 사용합니다.",
    "es": "Los nombres de lugares y otros datos necesarios para esta respuesta se envían a la pasarela de Sunland AI y pueden enviarse a DeepSeek. Las coordenadas solo se envían temporalmente a la pasarela para calcular distancias en línea recta. Si pides expresamente una dirección completa, la aplicación puede mostrar brevemente en el dispositivo la dirección identificada por el sistema. Los resultados sin procesar de la herramienta de ubicación no se guardan en la base de datos del chat, los registros de sincronización, los análisis ni los registros de errores. Las ciudades, los distritos y los municipios que aparecen en las respuestas se guardan con el chat normal. FCC y las búsquedas en la web pública solo usan la ciudad, el distrito, el municipio o el destino público necesarios."
  },
  "未读": {"zh-Hant":"未讀","en":"Unread","ja":"未読","ko":"읽지 않음","es":"Sin leer"},
  "已读": {"zh-Hant":"已讀","en":"Read","ja":"既読","ko":"읽음","es":"Leído"},
  "全部标为已读": {"zh-Hant":"全部標為已讀","en":"Mark all as read","ja":"すべて既読にする","ko":"모두 읽음으로 표시","es":"Marcar todo como leído"},
  "查看详情": {"zh-Hant":"查看詳情","en":"View details","ja":"詳細を見る","ko":"자세히 보기","es":"Ver detalles"},
  "稍后查看": {"zh-Hant":"稍後查看","en":"View later","ja":"あとで見る","ko":"나중에 보기","es":"Ver más tarde"},
  "我已知晓": {"zh-Hant":"我已知悉","en":"Acknowledge","ja":"確認しました","ko":"확인했어요","es":"Entendido"},
  "返回对话": {"zh-Hant":"返回對話","en":"Back to chat","ja":"会話に戻る","ko":"대화로 돌아가기","es":"Volver al chat"},
  "关闭公告提醒": {"zh-Hant":"關閉公告提醒","en":"Dismiss announcement","ja":"お知らせを閉じる","ko":"공지 알림 닫기","es":"Cerrar aviso"},
  "公告状态同步失败，请重试。": {"zh-Hant":"公告狀態同步失敗，請重試。","en":"Announcement status could not sync. Try again.","ja":"お知らせの状態を同期できませんでした。再試行してください。","ko":"공지 상태를 동기화할 수 없습니다. 다시 시도해 주세요.","es":"No se pudo sincronizar el estado del aviso. Inténtalo de nuevo."},
  "早上好": {"zh-Hant":"早安","en":"Good morning","ja":"おはようございます","ko":"좋은 아침이에요","es":"Buenos días"},
  "中午好": {"zh-Hant":"午安","en":"Good afternoon","ja":"こんにちは","ko":"좋은 점심이에요","es":"Buenas tardes"},
  "下午好": {"zh-Hant":"午安","en":"Good afternoon","ja":"こんにちは","ko":"좋은 오후예요","es":"Buenas tardes"},
  "晚上好": {"zh-Hant":"晚安","en":"Good evening","ja":"こんばんは","ko":"좋은 저녁이에요","es":"Buenas noches"},
  "今天想和霜蓝做点什么？": {"zh-Hant":"今天想和霜藍做點什麼？","en":"What would you like to do with Sunland today?","ja":"今日は霜藍と何をしましょうか？","ko":"오늘 Sunland와 무엇을 하고 싶나요?","es":"¿Qué te gustaría hacer hoy con Sunland?"},
  "快捷功能": {"zh-Hant":"快捷功能","en":"Shortcuts","ja":"ショートカット","ko":"바로가기","es":"Atajos"},
  "查询兽聚": {"zh-Hant":"查詢獸聚","en":"Find furry events","ja":"ファーリーイベントを探す","ko":"퍼리 행사 찾기","es":"Buscar eventos furry"},
  "最近有哪些兽聚？": {"zh-Hant":"最近有哪些獸聚？","en":"What furry events are coming up?","ja":"近日のファーリーイベントは？","ko":"곧 열리는 퍼리 행사는?","es":"¿Qué eventos furry habrá pronto?"},
  "创作灵感": {"zh-Hant":"創作靈感","en":"Creative ideas","ja":"創作のヒント","ko":"창작 아이디어","es":"Ideas creativas"},
  "帮我完善 OC 设定": {"zh-Hant":"幫我完善 OC 設定","en":"Help me develop my OC","ja":"OC の設定を一緒に考えて","ko":"내 OC 설정을 다듬어 줘","es":"Ayúdame a desarrollar mi personaje"},
  "帮我组织回复": {"zh-Hant":"幫我組織回覆","en":"Help me draft a reply","ja":"返信を一緒に考える","ko":"답변 초안을 만들어 줘","es":"Ayúdame a redactar una respuesta"},
  "日常聊天": {"zh-Hant":"日常聊天","en":"Casual chat","ja":"雑談","ko":"일상 대화","es":"Charla informal"},
  "今天来聊点什么": {"zh-Hant":"今天來聊點什麼","en":"Let’s chat about something today","ja":"今日は何かお話ししよう","ko":"오늘은 무슨 얘기를 할까?","es":"Hablemos de algo hoy"},
  "更多功能": {"zh-Hant":"更多功能","en":"More tools","ja":"その他の機能","ko":"더 많은 기능","es":"Más herramientas"},
  "探索写作与翻译": {"zh-Hant":"探索寫作與翻譯","en":"Explore writing and translation","ja":"文章と翻訳の機能を見る","ko":"글쓰기와 번역 둘러보기","es":"Explora la escritura y la traducción"},
  "核实一条信息": {"zh-Hant":"核實一則資訊","en":"Check a claim","ja":"情報を検証する","ko":"정보 사실 확인하기","es":"Verifica una afirmación"},
  "写点东西": {"zh-Hant":"寫點東西","en":"Help me write","ja":"文章を書く","ko":"글쓰기 도움","es":"Ayúdame a escribir"},
  "翻译": {"zh-Hant":"翻譯","en":"Translate","ja":"翻訳","ko":"번역","es":"Traducir"},
  "请帮我起草一段文字：": {"zh-Hant":"請幫我起草一段文字：","en":"Help me draft a short text: ","ja":"文章の下書きを手伝ってください：","ko":"글의 초안을 작성해 줘: ","es":"Ayúdame a redactar un texto breve: "},
  "请帮我翻译以下文字：": {"zh-Hant":"請幫我翻譯以下文字：","en":"Help me translate this text: ","ja":"次の文章を翻訳してください：","ko":"다음 글을 번역해 줘: ","es":"Ayúdame a traducir este texto: "},
  "请先完成或清空当前输入，再选择功能": {"zh-Hant":"請先完成或清空目前輸入，再選擇功能","en":"Finish or clear your draft before choosing a shortcut.","ja":"下書きを完成させるか消去してから機能を選んでください。","ko":"바로가기를 선택하기 전에 초안을 마치거나 지워 주세요.","es":"Termina o borra el borrador antes de elegir un atajo."},
  "检查后继续": {"zh-Hant":"檢查後繼續","en":"Continue after checking","ja":"確認後に続行","ko":"확인 후 계속","es":"Continuar tras comprobar"},
  "请先核实上次短信和登录结果。继续后可再次请求验证码，服务端仍会限制重复发送。确定已核实吗？": {"zh-Hant":"請先核實上次簡訊和登入結果。繼續後可再次要求驗證碼，伺服器仍會限制重複傳送。確定已核實嗎？","en":"Check the previous SMS and sign-in result first. Continuing allows another code request; server-side restrictions still apply. Have you checked?","ja":"前回のSMSとログイン結果を確認してください。続行すると再度コードを要求できますが、サーバーの制限は引き続き適用されます。確認しましたか？","ko":"이전 SMS와 로그인 결과를 먼저 확인하세요. 계속하면 인증번호를 다시 요청할 수 있으며 서버 제한은 유지됩니다. 확인했나요?","es":"Comprueba primero el SMS anterior y el resultado del acceso. Al continuar podrás solicitar otro código; las restricciones del servidor siguen vigentes. ¿Lo has comprobado?"},
  "暂未开放手机号新用户注册": {"zh-Hant":"暫未開放手機號碼新用戶註冊","en":"New phone registrations are not available yet","ja":"電話番号による新規登録はまだ利用できません","ko":"전화번호 신규 가입은 아직 지원되지 않습니다","es":"El registro con teléfono aún no está disponible"},
  "本次短信验收额度已用完": {"zh-Hant":"本次簡訊驗收額度已用完","en":"The SMS acceptance limit has been reached","ja":"SMS検証の上限に達しました","ko":"SMS 검증 한도에 도달했습니다","es":"Se alcanzó el límite de pruebas SMS"},
  "当前号码不在短信验收范围": {"zh-Hant":"目前號碼不在簡訊驗收範圍","en":"This number is not authorized for SMS acceptance","ja":"この番号はSMS検証の対象外です","ko":"이 번호는 SMS 검증 대상이 아닙니다","es":"Este número no está autorizado para pruebas SMS"},
  "手机号发布配置暂不可用": {"zh-Hant":"手機號碼發佈設定暫不可用","en":"Phone sign-in configuration is unavailable","ja":"電話番号認証の設定を利用できません","ko":"전화번호 인증 설정을 사용할 수 없습니다","es":"La configuración de acceso por teléfono no está disponible"},
  "请检查手机号和6位验证码": {"zh-Hant":"請檢查手機號碼和6位驗證碼","en":"Check the phone number and 6-digit code.","ja":"電話番号と6桁のコードを確認してください。","ko":"전화번호와 6자리 인증번호를 확인하세요.","es":"Revisa el teléfono y el código de 6 dígitos."},
  "正在处理…": {"zh-Hant":"正在處理…","en":"Working…","ja":"処理中…","ko":"처리 중…","es":"Procesando…"},
  "登录状态已变化，请重新进行安全验证": {"zh-Hant":"登入狀態已變更，請重新進行安全驗證","en":"Your session changed. Verify your identity again.","ja":"ログイン状態が変わりました。もう一度本人確認してください。","ko":"로그인 상태가 변경되었습니다. 다시 인증하세요.","es":"La sesión ha cambiado. Verifica tu identidad de nuevo."},
  "登录已失效，请重新登录": {"zh-Hant":"登入已失效，請重新登入","en":"Your session expired. Sign in again.","ja":"ログインの有効期限が切れました。再ログインしてください。","ko":"로그인이 만료되었습니다. 다시 로그인하세요.","es":"Tu sesión ha caducado. Accede de nuevo."},
  "账号正在注销或已注销，无法登录": {"zh-Hant":"帳號正在註銷或已註銷，無法登入","en":"This account is being deleted or has been retired.","ja":"削除処理中または削除済みのアカウントです。","ko":"탈퇴 중이거나 탈퇴한 계정입니다.","es":"La cuenta está en proceso de eliminación o ya está retirada."},
  "当前账号无法登录": {"zh-Hant":"目前帳號無法登入","en":"This account cannot sign in.","ja":"このアカウントはログインできません。","ko":"현재 계정으로 로그인할 수 없습니다.","es":"Esta cuenta no puede acceder."},
  "手机号认证暂未启用": {"zh-Hant":"手機號碼認證暫未啟用","en":"Phone authentication is not enabled yet.","ja":"電話番号認証はまだ有効になっていません。","ko":"전화번호 인증이 아직 활성화되지 않았습니다.","es":"La autenticación por teléfono aún no está habilitada."},
  "人机验证未完成，请重试": {"zh-Hant":"人機驗證未完成，請重試","en":"Complete the security challenge and try again.","ja":"認証を完了してから再試行してください。","ko":"보안 인증을 완료하고 다시 시도하세요.","es":"Completa el desafío de seguridad y vuelve a intentarlo."},
  "安全验证已失效，请重新验证": {"zh-Hant":"安全驗證已失效，請重新驗證","en":"Security verification expired. Verify again.","ja":"本人確認の有効期限が切れました。再認証してください。","ko":"본인 확인이 만료되었습니다. 다시 인증하세요.","es":"La verificación ha caducado. Verifica de nuevo."},
  "请先完成安全验证": {"zh-Hant":"請先完成安全驗證","en":"Complete security verification first.","ja":"先に本人確認を完了してください。","ko":"먼저 본인 확인을 완료하세요.","es":"Completa primero la verificación de seguridad."},
  "该手机号暂时无法绑定，请使用其他号码": {"zh-Hant":"此手機號碼暫時無法綁定，請使用其他號碼","en":"This phone cannot be linked. Try another number.","ja":"この番号は連携できません。別の番号を使用してください。","ko":"이 번호를 연결할 수 없습니다. 다른 번호를 사용하세요.","es":"No se puede vincular este número. Utiliza otro."},
  "请刷新手机号状态后重试": {"zh-Hant":"請重新整理手機號碼狀態後重試","en":"Refresh phone status and try again.","ja":"電話番号の状態を更新して再試行してください。","ko":"번호 상태를 새로고침한 후 다시 시도하세요.","es":"Actualiza el estado del teléfono e inténtalo de nuevo."},
  "请先验证其他可用登录方式": {"zh-Hant":"請先驗證其他可用登入方式","en":"Verify another available sign-in method first.","ja":"先に他のログイン方法で認証してください。","ko":"먼저 다른 로그인 수단을 인증하세요.","es":"Verifica primero otro método de acceso disponible."},
  "操作状态已变化，请刷新后重新验证": {"zh-Hant":"操作狀態已變更，請重新整理後重新驗證","en":"The operation state changed. Refresh and verify again.","ja":"操作状態が変わりました。更新して再認証してください。","ko":"작업 상태가 변경되었습니다. 새로고침 후 다시 인증하세요.","es":"El estado ha cambiado. Actualiza y verifica de nuevo."},
  "验证码错误或已过期，请重新获取": {"zh-Hant":"驗證碼錯誤或已過期，請重新取得","en":"The code is incorrect or expired. Request a new one.","ja":"コードが違うか期限切れです。再取得してください。","ko":"인증번호가 잘못되었거나 만료되었습니다. 새로 요청하세요.","es":"El código es incorrecto o ha caducado. Solicita otro."},
  "验证码已过期，请重新获取": {"zh-Hant":"驗證碼已過期，請重新取得","en":"The code expired. Request a new one.","ja":"コードの有効期限が切れました。再取得してください。","ko":"인증번호가 만료되었습니다. 새로 요청하세요.","es":"El código ha caducado. Solicita otro."},
  "验证码已使用，请重新获取": {"zh-Hant":"驗證碼已使用，請重新取得","en":"The code was already used. Request a new one.","ja":"このコードは使用済みです。再取得してください。","ko":"이미 사용한 인증번호입니다. 새로 요청하세요.","es":"El código ya se ha utilizado. Solicita otro."},
  "验证码由阿里云短信认证服务发送，短信签名可能显示为第三方服务商名称，请注意查收。": {"zh-Hant":"驗證碼由阿里雲簡訊認證服務傳送，簡訊簽名可能顯示為第三方服務商名稱，請留意查收。","en":"Alibaba Cloud sends this verification code. The text message may display a third-party sender name.","ja":"認証コードは Alibaba Cloud の SMS 認証サービスから送信されます。送信者名に別のサービス提供元が表示される場合があります。","ko":"인증번호는 알리바바 클라우드 문자 인증 서비스에서 전송합니다. 문자에 제3자 서비스 업체 이름이 표시될 수 있습니다.","es":"Alibaba Cloud envía este código de verificación. El SMS puede mostrar el nombre de un proveedor externo."},
  "短信服务已达费用上限，请稍后再试": {"zh-Hant":"簡訊服務已達費用上限，請稍後再試","en":"The SMS spending limit has been reached. Try again later.","ja":"SMS の利用上限に達しました。しばらくしてからお試しください。","ko":"문자 이용 한도에 도달했습니다. 잠시 후 다시 시도하세요.","es":"Se alcanzó el límite de gasto de SMS. Inténtalo más tarde."},
  "短信服务暂时不可用，请稍后再试": {"zh-Hant":"簡訊服務暫時無法使用，請稍後重試","en":"SMS is temporarily unavailable. Try again later.","ja":"SMSは一時的に利用できません。後ほどお試しください。","ko":"SMS 서비스를 일시적으로 사용할 수 없습니다. 나중에 시도하세요.","es":"Los SMS no están disponibles temporalmente. Inténtalo más tarde."},
  "请求超时，请重新获取验证码或刷新状态": {"zh-Hant":"請求逾時，請重新取得驗證碼或重新整理狀態","en":"Request timed out. Request a new code or refresh status.","ja":"タイムアウトしました。コードの再取得か状態の更新を行ってください。","ko":"요청 시간이 초과되었습니다. 인증번호를 다시 받거나 상태를 새로고침하세요.","es":"La solicitud agotó el tiempo. Solicita otro código o actualiza el estado."},
  "网络连接失败，请检查网络后重试": {"zh-Hant":"網路連線失敗，請檢查網路後重試","en":"Connection failed. Check your network and try again.","ja":"接続できません。ネットワークを確認して再試行してください。","ko":"연결하지 못했습니다. 네트워크를 확인한 후 다시 시도하세요.","es":"Error de conexión. Revisa la red e inténtalo de nuevo."},
  "认证服务暂时不可用，请稍后再试": {"zh-Hant":"認證服務暫時無法使用，請稍後重試","en":"Authentication is temporarily unavailable. Try again later.","ja":"認証サービスを利用できません。後ほどお試しください。","ko":"인증 서비스를 일시적으로 사용할 수 없습니다. 나중에 시도하세요.","es":"La autenticación no está disponible temporalmente. Inténtalo más tarde."},
  "欢迎使用 Sunland AI": {"zh-Hant":"歡迎使用 Sunland AI","en":"Welcome to Sunland AI","ja":"Sunland AI へようこそ","ko":"Sunland AI에 오신 것을 환영합니다","es":"Te damos la bienvenida a Sunland AI"},
  "邮箱或手机号": {"zh-Hant":"郵箱或手機號碼","en":"Email or phone number","ja":"メールアドレスまたは電話番号","ko":"이메일 또는 전화번호","es":"Correo o teléfono"},
  "输入邮箱或中国大陆手机号": {"zh-Hant":"輸入郵箱或中國大陸手機號碼","en":"Enter an email or mainland China mobile number","ja":"メールアドレスまたは中国本土の携帯番号を入力","ko":"이메일 또는 중국 본토 휴대전화 번호 입력","es":"Introduce un correo o un móvil de China continental"},
  "返回修改": {"zh-Hant":"返回修改","en":"Back","ja":"戻って修正","ko":"돌아가서 수정","es":"Volver"},
  "下一步": {"zh-Hant":"下一步","en":"Next","ja":"次へ","ko":"다음","es":"Siguiente"},
  "完成注册": {"zh-Hant":"完成註冊","en":"Complete registration","ja":"登録を完了","ko":"가입 완료","es":"Completar registro"},
  "发送邮箱验证码": {"zh-Hant":"傳送郵箱驗證碼","en":"Send email code","ja":"メール認証コードを送信","ko":"이메일 인증번호 받기","es":"Enviar código por correo"},
  "使用邮箱或手机号继续": {"zh-Hant":"使用郵箱或手機號碼繼續","en":"Continue with email or phone","ja":"メールまたは電話番号で続行","ko":"이메일 또는 전화번호로 계속","es":"Continúa con correo o teléfono"},
  "请验证邮箱以完成注册，已有邮箱账号不会自动合并": {"zh-Hant":"請驗證郵箱以完成註冊，已有郵箱帳號不會自動合併","en":"Verify your email to finish registering. Existing email accounts are not merged.","ja":"登録を完了するにはメールを認証してください。既存のメールアカウントとは統合されません。","ko":"가입을 완료하려면 이메일을 인증하세요. 기존 이메일 계정은 병합되지 않습니다.","es":"Verifica tu correo para completar el registro. Las cuentas de correo existentes no se fusionan."},
  "手机号用户": {"zh-Hant":"手機號碼用戶","en":"Phone user","ja":"電話番号ユーザー","ko":"전화번호 사용자","es":"Usuario con teléfono"},
  "手机号登录 · 未绑定邮箱": {"zh-Hant":"手機號碼登入 · 未綁定郵箱","en":"Phone sign-in · No email linked","ja":"電話番号でログイン · メール未登録","ko":"전화번호 로그인 · 이메일 미연결","es":"Acceso con teléfono · Sin correo vinculado"},
  "霜蓝用户": {"zh-Hant":"霜藍用戶","en":"Sunland user","ja":"霜藍ユーザー","ko":"Sunland 사용자","es":"Usuario de Sunland"},
  "如无法使用已绑定手机号验证身份，可申请人工核验后注销，请发送邮件至：": {"zh-Hant":"如無法使用已綁定的手機號碼驗證身分，可申請人工核驗後註銷，請寄信至：","en":"If you cannot verify with your linked phone, request deletion after a manual identity check by emailing:","ja":"登録済みの電話番号で本人確認できない場合は、本人確認と削除申請のため以下にご連絡ください：","ko":"연결된 전화번호로 인증할 수 없으면 수동 확인 후 삭제를 요청할 수 있습니다. 이메일:","es":"Si no puedes verificar tu identidad con el teléfono vinculado, solicita la eliminación tras una comprobación manual escribiendo a:"},
  "当前账号未绑定邮箱，暂不支持自助删除。人工核验身份后可申请注销，请发送邮件至：": {"zh-Hant":"目前帳號未綁定郵箱，暫不支援自助刪除。人工核驗身分後可申請註銷，請寄信至：","en":"This account has no email, so self-service deletion isn't available yet. You can request deletion after a manual identity check. Email:","ja":"このアカウントにはメールが登録されていないため、現在はご自身で削除できません。本人確認後に削除を申請できます。連絡先：","ko":"이 계정에는 이메일이 연결되어 있지 않아 아직 직접 삭제할 수 없습니다. 본인 확인 후 삭제를 요청할 수 있습니다. 이메일:","es":"Esta cuenta no tiene correo, así que aún no puedes eliminarla tú mismo. Puedes solicitarlo tras una verificación manual de identidad. Escribe a:"},
  "暂时无法确认账号验证方式，请刷新后重试。未绑定邮箱的账号可在人工核验身份后申请注销，请发送邮件至：": {"zh-Hant":"暫時無法確認帳號驗證方式，請重新整理後再試。未綁定郵箱的帳號可在人工核驗身分後申請註銷，請寄信至：","en":"We can't confirm how to verify this account right now. Refresh and try again. Accounts without email can request deletion after a manual identity check. Email:","ja":"現在、本人確認の方法を確認できません。再読み込みしてお試しください。メール未登録のアカウントは本人確認後に削除を申請できます。連絡先：","ko":"지금은 계정 인증 방법을 확인할 수 없습니다. 새로고침 후 다시 시도하세요. 이메일이 없는 계정은 본인 확인 후 삭제를 요청할 수 있습니다. 이메일:","es":"No podemos confirmar ahora cómo verificar esta cuenta. Actualiza e inténtalo de nuevo. Las cuentas sin correo pueden solicitar la eliminación tras una verificación manual. Escribe a:"},
  "直接注册": {"zh-Hant":"直接註冊","en":"Register now","ja":"このまま登録","ko":"바로 가입","es":"Registrarse ahora"},
  "邮箱（可选）": {"zh-Hant":"郵箱（選填）","en":"Email (optional)","ja":"メールアドレス（任意）","ko":"이메일 (선택)","es":"Correo (opcional)"},
  "新手机号可直接注册；绑定邮箱为可选项，已有邮箱账号不会自动合并": {"zh-Hant":"新手機號碼可直接註冊；綁定郵箱為選填，已有郵箱帳號不會自動合併","en":"This new number can register right away. Adding an email is optional; existing email accounts are not merged.","ja":"新しい電話番号はそのまま登録できます。メールの追加は任意で、既存のメールアカウントとは統合されません。","ko":"새 전화번호로 바로 가입할 수 있습니다. 이메일 추가는 선택이며 기존 이메일 계정과 병합되지 않습니다.","es":"Este número nuevo puede registrarse ya. Añadir un correo es opcional; las cuentas de correo existentes no se combinan."},
  "请先发送邮箱验证码，或清空邮箱后直接注册": {"zh-Hant":"請先傳送郵箱驗證碼，或清空郵箱後直接註冊","en":"Send the email code first, or clear the email to register without it.","ja":"先にメール認証コードを送信するか、メール欄を空にしてそのまま登録してください。","ko":"먼저 이메일 인증번호를 보내거나 이메일을 지우고 바로 가입하세요.","es":"Envía primero el código al correo o borra el correo para registrarte sin él."},
  "请输入验证码继续": {"zh-Hant":"請輸入驗證碼繼續","en":"Enter the code to continue","ja":"認証コードを入力して続行","ko":"인증번호를 입력해 계속하세요","es":"Introduce el código para continuar"},
  "请输入有效邮箱或中国大陆手机号": {"zh-Hant":"請輸入有效郵箱或中國大陸手機號碼","en":"Enter a valid email or mainland China mobile number","ja":"有効なメールアドレスまたは中国本土の携帯番号を入力してください","ko":"유효한 이메일 또는 중국 본토 휴대전화 번호를 입력하세요","es":"Introduce un correo válido o un móvil de China continental"},
  "请输入有效邮箱": {"zh-Hant":"請輸入有效郵箱","en":"Enter a valid email","ja":"有効なメールアドレスを入力してください","ko":"유효한 이메일을 입력하세요","es":"Introduce un correo válido"},
  "邮箱验证码已发送": {"zh-Hant":"郵箱驗證碼已傳送","en":"Email code sent","ja":"メール認証コードを送信しました","ko":"이메일 인증번호를 보냈습니다","es":"Código enviado por correo"},
  "请先完成邮箱验证码验证": {"zh-Hant":"請先完成郵箱驗證碼驗證","en":"Verify the email code first","ja":"先にメール認証コードを確認してください","ko":"먼저 이메일 인증번호를 확인하세요","es":"Verifica primero el código del correo"},
  "该邮箱已注册，请使用原邮箱账号登录": {"zh-Hant":"此郵箱已註冊，請使用原郵箱帳號登入","en":"This email is already registered. Sign in with that email account.","ja":"このメールは登録済みです。そのメールアカウントでログインしてください。","ko":"이미 등록된 이메일입니다. 해당 이메일 계정으로 로그인하세요.","es":"Este correo ya está registrado. Accede con esa cuenta de correo."},
  "手机号注册": {"zh-Hant":"手機號碼註冊","en":"Register with phone","ja":"電話番号で登録","ko":"전화번호로 가입","es":"Registro con teléfono"},
  "注册邮箱": {"zh-Hant":"註冊郵箱","en":"Registration email","ja":"登録メールアドレス","ko":"가입 이메일","es":"Correo de registro"},
  "邮箱验证码": {"zh-Hant":"郵箱驗證碼","en":"Email code","ja":"メール認証コード","ko":"이메일 인증번호","es":"Código de correo"},
  "注册需同时验证手机号和邮箱，已有账号不会合并": {"zh-Hant":"註冊需同時驗證手機號碼和郵箱，已有帳號不會合併","en":"Verify both your phone and email to register. Existing accounts are not merged.","ja":"登録には電話番号とメールの両方の認証が必要です。既存アカウントは統合されません。","ko":"가입하려면 전화번호와 이메일을 모두 인증해야 합니다. 기존 계정은 병합되지 않습니다.","es":"Verifica el teléfono y el correo para registrarte. Las cuentas existentes no se fusionan."},
  "使用已注册手机号登录": {"zh-Hant":"使用已註冊手機號碼登入","en":"Sign in with a registered phone number","ja":"登録済みの電話番号でログイン","ko":"등록된 전화번호로 로그인","es":"Accede con un teléfono registrado"},
  "验证码请求已受理，请留意短信和邮箱": {"zh-Hant":"驗證碼請求已受理，請留意簡訊和郵箱","en":"Code request accepted. Check your SMS and email.","ja":"認証コードのリクエストを受け付けました。SMSとメールをご確認ください。","ko":"인증번호 요청이 접수되었습니다. SMS와 이메일을 확인하세요.","es":"Solicitud aceptada. Revisa tus SMS y tu correo."},
  "请使用发送验证码时填写的邮箱": {"zh-Hant":"請使用傳送驗證碼時填寫的郵箱","en":"Use the email provided when requesting the codes.","ja":"コードのリクエスト時に入力したメールを使用してください。","ko":"인증번호 요청 시 입력한 이메일을 사용하세요.","es":"Usa el correo indicado al solicitar los códigos."},
  "验证未完成，请检查登录状态后再操作": {"zh-Hant":"驗證未完成，請檢查登入狀態後再操作","en":"Verification was not completed. Check your sign-in status before continuing.","ja":"認証を完了できませんでした。続行する前にログイン状態をご確認ください。","ko":"인증이 완료되지 않았습니다. 계속하기 전에 로그인 상태를 확인하세요.","es":"No se completó la verificación. Comprueba tu sesión antes de continuar."},
  "该手机号已注册，请登录": {"zh-Hant":"此手機號碼已註冊，請登入","en":"This phone number is already registered. Sign in.","ja":"この電話番号は登録済みです。ログインしてください。","ko":"이미 등록된 전화번호입니다. 로그인하세요.","es":"Este número ya está registrado. Inicia sesión."},
  "该邮箱已注册，请使用其他邮箱": {"zh-Hant":"此郵箱已註冊，請使用其他郵箱","en":"This email is already registered. Use another email.","ja":"このメールは登録済みです。別のメールを使用してください。","ko":"이미 등록된 이메일입니다. 다른 이메일을 사용하세요.","es":"Este correo ya está registrado. Usa otro."},
  "账号已绑定邮箱，请刷新绑定状态": {"zh-Hant":"帳號已綁定郵箱，請重新整理綁定狀態","en":"This account already has a linked email. Refresh to check its status.","ja":"メールはすでに連携されています。再読み込みして状態を確認してください。","ko":"계정에 이미 이메일이 연결되어 있습니다. 새로고침해서 상태를 확인하세요.","es":"La cuenta ya tiene un correo vinculado. Actualiza para consultar el estado."},
  "该手机号已绑定其他账号，请使用其他号码": {"zh-Hant":"此手機號碼已綁定其他帳號，請使用其他號碼","en":"This phone is linked to a different account. Use a different number.","ja":"この電話番号は別のアカウントに連携されています。別の番号を使用してください。","ko":"다른 계정에 연결된 전화번호입니다. 다른 번호를 사용하세요.","es":"Este teléfono está vinculado a otra cuenta. Usa otro número."},
  "中国大陆手机号": {"zh-Hant":"中國大陸手機號碼","en":"Mainland China mobile number","ja":"中国本土の携帯電話番号","ko":"중국 본토 휴대전화 번호","es":"Móvil de China continental"},
  "短信验证码": {"zh-Hant":"簡訊驗證碼","en":"SMS code","ja":"SMS認証コード","ko":"SMS 인증번호","es":"Código SMS"},
  "登录或注册": {"zh-Hant":"登入或註冊","en":"Sign in or register","ja":"ログイン・新規登録","ko":"로그인 또는 가입","es":"Acceder o registrarse"},
  "首次验证手机号将自动注册，不会合并邮箱账号": {"zh-Hant":"首次驗證手機號碼將自動註冊，不會合併郵箱帳號","en":"First verification creates an account. Email accounts are not merged.","ja":"初回認証で登録されます。メールアカウントとは統合されません。","ko":"첫 인증 시 가입됩니다. 이메일 계정과 병합되지 않습니다.","es":"La primera verificación crea una cuenta sin fusionar cuentas de correo."},
  "秒后重新发送": {"zh-Hant":"秒後重新傳送","en":"s until resend","ja":"秒後に再送信","ko":"초 후 재전송","es":"s para reenviar"},
  "请输入6位验证码": {"zh-Hant":"請輸入6位驗證碼","en":"Enter the 6-digit code","ja":"6桁の認証コードを入力してください","ko":"6자리 인증번호를 입력하세요","es":"Introduce el código de 6 dígitos"},
  "邮箱登录": {"zh-Hant":"郵箱登入","en":"Email","ja":"メール","ko":"이메일","es":"Correo"},
  "手机号登录": {"zh-Hant":"手機號碼登入","en":"Phone","ja":"電話番号","ko":"전화번호","es":"Teléfono"},
  "登录方式": {"zh-Hant":"登入方式","en":"Sign-in method","ja":"ログイン方法","ko":"로그인 방법","es":"Método de acceso"},
  "安全验证": {"zh-Hant":"安全驗證","en":"Security verification","ja":"本人確認","ko":"본인 확인","es":"Verificación de seguridad"},
  "QQ交流群": {"zh-Hant":"QQ交流群","en":"QQ community group","ja":"QQ交流グループ","ko":"QQ 커뮤니티 채팅방","es":"Grupo de QQ"},
  "下载附件": {"zh-Hant":"下載附件","en":"Download attachment","ja":"添付をダウンロード","ko":"첨부 다운로드","es":"Descargar adjunto"},
  "检查到账状态": {
    "zh-Hant": "檢查到帳狀態",
    "en": "Check payment status",
    "ja": "支払い状況を確認",
    "ko": "결제 상태 확인",
    "es": "Comprobar el pago"
  },
  "Pro 到账申诉": {
    "zh-Hant": "Pro 到帳申訴",
    "en": "Pro activation support",
    "ja": "Pro 有効化サポート",
    "ko": "Pro 활성화 지원",
    "es": "Soporte de activación Pro"
  },
  "信息鉴真 · Sunland": {
    "zh-Hant": "資訊鑑真 · Sunland",
    "en": "Information Verification · Sunland",
    "ja": "情報検証 · Sunland",
    "ko": "정보 검증 · Sunland",
    "es": "Verificación de información · Sunland"
  },
  "页面加载中": {
    "zh-Hant": "頁面載入中",
    "ko": "페이지 로딩",
    "es": "Carga de página"
  },
  "语言切换": {
    "zh-Hant": "語言切換",
    "ko": "언어 선택",
    "es": "Selector de idioma"
  },
  "加载中": {
    "zh-Hant": "載入中",
    "ko": "제품정보",
    "es": "Cargando"
  },
  "加载中...": {
    "zh-Hant": "載入中...",
    "ko": "로드 중 ...",
    "es": "Cargando..."
  },
  "加载中…": {
    "zh-Hant": "載入中…",
    "ko": "로드 중 ...",
    "es": "Cargando..."
  },
  "页面加载失败，请刷新重试": {
    "zh-Hant": "頁面載入失敗，請重新整理後再試。",
    "ko": "페이지를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.",
    "es": "No se pudo cargar la página. Actualiza e inténtalo de nuevo."
  },
  "← 返回主页": {
    "zh-Hant": "← 返回主頁",
    "ko": "← 집으로 돌아 가기",
    "es": "← Volver a casa"
  },
  "← 返回首页": {
    "zh-Hant": "← 返回首頁",
    "ko": "← 집으로 돌아 가기",
    "es": "← Volver a casa"
  },
  "返回主页": {
    "zh-Hant": "返回主頁",
    "ko": "집으로 돌아가기",
    "es": "Volver a casa"
  },
  "返回首页": {
    "zh-Hant": "返回首頁",
    "ko": "집으로 돌아가기",
    "es": "Volver a casa"
  },
  "返回现实": {
    "zh-Hant": "返回現實",
    "ko": "현실로 돌아가기",
    "es": "Volver a la realidad"
  },
  "© 2024–2026 霜蓝 · All Rights Reserved.": {
    "zh-Hant": "© 2024–2026 霜藍 · All Rights Reserved.",
    "ko": "© 2024–2026 서리 · 판권 소유.",
    "es": "© 2024–2026 Frost · Todos los derechos reservados."
  },
  "Copyright © 2024-2026 霜蓝, All Rights Reserved.": {
    "zh-Hant": "Copyright © 2024-2026 霜藍, All Rights Reserved.",
    "ko": "저작권 © 2024-2026 서리. 모든 권리",
    "es": "Copyright © 2024-2026 Frost. Todos los derechos reservados."
  },
  "关闭": {
    "zh-Hant": "關閉",
    "ko": "이름 *",
    "es": "Cerca"
  },
  "取消": {
    "zh-Hant": "取消",
    "ko": "이름 *",
    "es": "Cancelar"
  },
  "确认": {
    "zh-Hant": "確認",
    "ko": "이름 *",
    "es": "Confirmación"
  },
  "删除": {
    "zh-Hant": "刪除",
    "ko": "이름 *",
    "es": "Suprimir"
  },
  "复制": {
    "zh-Hant": "複製",
    "ko": "관련 기사",
    "es": "Copiado"
  },
  "已复制 ✓": {
    "zh-Hant": "已複製 ✓",
    "ko": "복사 ✓",
    "es": "Copiado ✓"
  },
  "复制失败": {
    "zh-Hant": "複製失敗",
    "ko": "복사 실패",
    "es": "Copia fallado"
  },
  "未知": {
    "zh-Hant": "未知",
    "ko": "이름 *",
    "es": "Desconocido"
  },
  "无": {
    "zh-Hant": "無",
    "ko": "이름 *",
    "es": "Ninguno"
  },
  "未登录": {
    "zh-Hant": "未登入",
    "ko": "로그인",
    "es": "No está firmado"
  },
  "请先登录": {
    "zh-Hant": "請先登入",
    "ko": "처음 로그인",
    "es": "Por favor, firme primero"
  },
  "退出登录": {
    "zh-Hant": "退出登入",
    "ko": "이름 *",
    "es": "Suscríbase"
  },
  "设置": {
    "zh-Hant": "設定",
    "ko": "계정 설정",
    "es": "Ajustes"
  },
  "霜蓝的个人主页": {
    "zh-Hant": "霜藍的個人主頁",
    "ko": "Frost의 개인 웹사이트",
    "es": "Sitio web personal de Frost"
  },
  "如果你愿意支持我的创作": {
    "zh-Hant": "如果你願意支援我的創作",
    "ko": "내 일을 지원하고 싶다면",
    "es": "Si quieres apoyar mi trabajo"
  },
  "请先登录后继续": {
    "zh-Hant": "請先登入後繼續",
    "ko": "자주 묻는 질문",
    "es": "Inicie sesión para continuar"
  },
  "使用 GitHub 登录": {
    "zh-Hant": "使用 GitHub 登入",
    "ko": "GitHub에서 계속하기",
    "es": "Continuar con GitHub"
  },
  "使用 Google 登录": {
    "zh-Hant": "使用 Google 登入",
    "ko": "계속 Google",
    "es": "Continuar con Google"
  },
  "关闭对话框": {
    "zh-Hant": "關閉對話方塊",
    "ko": "닫기 대화 상자",
    "es": "Cerrar diálogo"
  },
  "霜蓝的头像": {
    "zh-Hant": "霜藍的頭像",
    "ko": "서리의 avatar",
    "es": "Frost avatar"
  },
  "站内导航": {
    "zh-Hant": "站內導航",
    "ko": "사이트 탐색",
    "es": "Navegación del sitio"
  },
  "AI 助手": {
    "zh-Hant": "AI 助手",
    "ko": "AI 보조",
    "es": "AI Assistant"
  },
  "对话 / 编程 / 创作": {
    "zh-Hant": "對話 / 程式設計 / 創作",
    "ko": "채팅 / 코드 / 만들기",
    "es": "Chat / Código / Crear"
  },
  "关注我们 - 霜蓝": {
    "zh-Hant": "關注我們 - 霜藍",
    "ko": "팔로우하기",
    "es": "Sígueme - Frost"
  },
  "关注我们": {
    "zh-Hant": "關注我們",
    "ko": "내 계정",
    "es": "Sígueme"
  },
  "全网搜索霜蓝，获取更多动态：": {
    "zh-Hant": "全網搜尋霜藍，獲取更多動態：",
    "ko": "더 많은 업데이트를 위해이 플랫폼의 서리 검색 :",
    "es": "Buscar Frost a través de estas plataformas para más actualizaciones:"
  },
  "B站": {
    "zh-Hant": "B站",
    "ko": "콜롬비아",
    "es": "Bilibili"
  },
  "抖音": {
    "zh-Hant": "抖音",
    "ko": "사이트맵",
    "es": "Douyin"
  },
  "快手": {
    "zh-Hant": "快手",
    "ko": "쿠나이",
    "es": "Kuaishou"
  },
  "小红书": {
    "zh-Hant": "小紅書",
    "ko": "스낵 바",
    "es": "Xiaohongshu"
  },
  "IT之家": {
    "zh-Hant": "IT之家",
    "ko": "IT홈",
    "es": "ITHome"
  },
  "联系我们 - 霜蓝": {
    "zh-Hant": "聯絡我們 - 霜藍",
    "ko": "연락처 - Frost",
    "es": "Contacto - Frost"
  },
  "联系我们": {
    "zh-Hant": "聯絡我們",
    "ko": "제품정보",
    "es": "Contacto"
  },
  "Primary Contact": {
    "zh-Hant": "Primary Contact",
    "ko": "연락처",
    "es": "Contacto primario"
  },
  "复制邮箱": {
    "zh-Hant": "複製郵箱",
    "ko": "비밀번호",
    "es": "Copiar Correo electrónico"
  },
  "点击图标访问我的社交平台": {
    "zh-Hant": "點選圖示訪問我的社交平臺",
    "ko": "소셜 프로필을 방문하려면 아이콘을 선택하십시오.",
    "es": "Seleccione un icono para visitar mis perfiles sociales"
  },
  "兽设介绍 - 霜蓝": {
    "zh-Hant": "獸設介紹 - 霜藍",
    "ko": "캐릭터 디자인 - Frost",
    "es": "Diseño de personajes - Frost"
  },
  "霜蓝 - 兽设介绍": {
    "zh-Hant": "霜藍 - 獸設介紹",
    "ko": "Frost - 캐릭터 디자인",
    "es": "Frost - Diseño de personajes"
  },
  "霜蓝是一位以冰蓝色为主题的原创形象，象征着冷静与智慧。": {
    "zh-Hant": "霜藍是一位以冰藍色為主題的原創形象，象徵著冷靜與智慧。",
    "ko": "서리는 평온과 지혜를 나타내는 독창적 인 icy-blue 문자입니다.",
    "es": "Frost es un personaje icy-blue original que representa la calma y la sabiduría."
  },
  "以下为霜蓝的双视图展示：": {
    "zh-Hant": "以下為霜藍的雙檢視展示：",
    "ko": "Frost의 정면과 뒤 전망:",
    "es": "Vistas frontales y traseras de Frost:"
  },
  "霜蓝双视图": {
    "zh-Hant": "霜藍雙檢視",
    "ko": "Frost의 정면과 뒤 전망",
    "es": "Vistas frontales y traseras de Frost"
  },
  "霜蓝双视图 - 有头发版": {
    "zh-Hant": "霜藍雙檢視 - 有頭髮版",
    "ko": "앞뒤로 서리의 전망 - 머리카락과",
    "es": "Vistas frontales y traseras de Frost - con pelo"
  },
  "版权信息 - 霜蓝": {
    "zh-Hant": "版權資訊 - 霜藍",
    "ko": "저작권 - 서리",
    "es": "Copyright - Frost"
  },
  "版权信息": {
    "zh-Hant": "版權資訊",
    "ko": "·",
    "es": "Derechos"
  },
  "本站所有素材（包括头像、兽设图、配色方案等）均为原创，仅供展示用途，未经许可不得转载或商用。": {
    "zh-Hant": "本站所有素材（包括頭像、獸設圖、配色方案等）均為原創，僅供展示用途，未經許可不得轉載或商用。",
    "ko": "이 사이트에 모든 자료, 아바타 포함, 문자 작품, 색상 계획, 원본 및 디스플레이 전용. 허가없이 복제 또는 상업 사용 금지.",
    "es": "Todos los materiales en este sitio, incluyendo el avatar, la obra de carácter y los esquemas de color, son originales y sólo para mostrar. Queda prohibida la reproducción o el uso comercial sin permiso."
  },
  "版权证书": {
    "zh-Hant": "版權證書",
    "ko": "저작권증",
    "es": "Certificado de copyright"
  },
  "评论留言 - 霜蓝": {
    "zh-Hant": "評論留言 - 霜藍",
    "ko": "댓글 - Frost",
    "es": "Comentarios - Frost"
  },
  "评论留言": {
    "zh-Hant": "評論留言",
    "ko": "이름 *",
    "es": "Comentarios"
  },
  "实时粉丝数 - 霜蓝": {
    "zh-Hant": "實時粉絲數 - 霜藍",
    "ko": "라이브 추종자 조사 - Frost",
    "es": "Live Follower Count - Frost"
  },
  "实时粉丝数": {
    "zh-Hant": "實時粉絲數",
    "ko": "라이브 추종자",
    "es": "Live Follower Count"
  },
  "感谢大家的支持与陪伴！": {
    "zh-Hant": "感謝大家的支援與陪伴！",
    "ko": "감사합니다!",
    "es": "¡Gracias por todo su apoyo!"
  },
  "数据更新时间：": {
    "zh-Hant": "資料更新時間：",
    "ko": "마지막 업데이트:",
    "es": "Última actualización:"
  },
  "小游戏": {
    "zh-Hant": "小遊戲",
    "ko": "미니 게임",
    "es": "Mini Juego"
  },
  "游戏结束": {
    "zh-Hant": "遊戲結束",
    "ko": "게임 오버",
    "es": "Cambio de juego"
  },
  "再来一局": {
    "zh-Hant": "再來一局",
    "ko": "다시",
    "es": "Juega de nuevo"
  },
  "点击屏幕开始": {
    "zh-Hant": "點選螢幕開始",
    "ko": "시작하기",
    "es": "Pulsa para empezar"
  },
  "最高": {
    "zh-Hant": "最高",
    "ko": "인기 있는",
    "es": "Mejor"
  },
  "游戏画面": {
    "zh-Hant": "遊戲畫面",
    "ko": "게임 캔버스",
    "es": "Juego de lienzos"
  },
  "Project 2028 · 留学规划": {
    "zh-Hant": "Project 2028 · 留學規劃",
    "ko": "프로젝트 2028 · 유학 계획",
    "es": "Proyecto 2028 · Plan de estudio en el extranjero"
  },
  "个人留学战略记录": {
    "zh-Hant": "個人留學戰略記錄",
    "ko": "개인 학습 Abroad 전략",
    "es": "Estrategia de estudio personal en el extranjero"
  },
  "不是赌一次机会，而是构建胜率。": {
    "zh-Hant": "不是賭一次機會，而是構建勝率。",
    "ko": "한 기회에 베팅하지 마십시오.",
    "es": "No apostes por una oportunidad: compilar las probabilidades."
  },
  "石の上にも三年": {
    "zh-Hant": "石の上にも三年",
    "ko": "Perseverance 지불 떨어져",
    "es": "Perseverancia paga"
  },
  "坚持三年，寒石亦暖。": {
    "zh-Hant": "堅持三年，寒石亦暖。",
    "ko": "충분히 지속되고 찬 돌은 온난한 성장합니다.",
    "es": "Persiste lo suficiente, e incluso la piedra fría crece caliente."
  },
  "这不是一份冲刺计划，而是一套能力构建实验。": {
    "zh-Hant": "這不是一份衝刺計劃，而是一套能力構建實驗。",
    "ko": "이것은 스프린트 계획이 아니라 건물 기능에 실험이 아닙니다.",
    "es": "Este no es un plan sprint, sino un experimento en la capacidad de construcción."
  },
  "每一次考试，都是一次系统验证。": {
    "zh-Hant": "每一次考試，都是一次系統驗證。",
    "ko": "모든 시험은 시스템의 검증입니다.",
    "es": "Cada examen es una validación del sistema."
  },
  "目标不是押注一次成功，而是不断提高成功概率。": {
    "zh-Hant": "目標不是押注一次成功，而是不斷提高成功機率。",
    "ko": "목표는 하나의 성공에 베팅하지 않지만 성공의 확률을 향상시키기 위해.",
    "es": "El objetivo no es apostar por un éxito, sino seguir mejorando la probabilidad del éxito."
  },
  "阶段时间轴": {
    "zh-Hant": "階段時間軸",
    "ko": "- 연혁",
    "es": "Timeline"
  },
  "日语学习启动 · N5 完成": {
    "zh-Hant": "日語學習啟動 · N5 完成",
    "ko": "일본어 공부 시작 · N5 완료",
    "es": "El estudio japonés comienza · N5 completado"
  },
  "✓ 已完成": {
    "zh-Hant": "✓ 已完成",
    "ko": "✓ 완료",
    "es": "✓ Completed"
  },
  "第二次学考完成": {
    "zh-Hant": "第二次學考完成",
    "ko": "두 번째 학술 시험 완료",
    "es": "Segundo examen académico completado"
  },
  "托福强化训练 · 能力扩展": {
    "zh-Hant": "託福強化訓練 · 能力擴充套件",
    "ko": "TOEFL 집중 교육 · 기술 확장",
    "es": "Formación intensiva TOEFL · Ampliación de habilidades"
  },
  "第一次 EJU": {
    "zh-Hant": "第一次 EJU",
    "ko": "한국어",
    "es": "First EJU"
  },
  "第一次 EJU（试水）": {
    "zh-Hant": "第一次 EJU（試水）",
    "ko": "첫 번째 EJU(시험 응시)",
    "es": "Primer EJU (prueba)"
  },
  "第一次真实检验当前能力结构。": {
    "zh-Hant": "第一次真實檢驗當前能力結構。",
    "ko": "현재의 기술 구조의 첫번째 진짜 시험.",
    "es": "La primera prueba real de la estructura de habilidad actual."
  },
  "赴日语校 · 第三次学考": {
    "zh-Hant": "赴日語校 · 第三次學考",
    "ko": "일본에 이동 · 세 번째 학업 시험",
    "es": "Mover a Japón · Tercer examen académico"
  },
  "第二次 EJU · 高中毕业": {
    "zh-Hant": "第二次 EJU · 高中畢業",
    "ko": "초등학교 졸업",
    "es": "Segundo EJU · graduación de la secundaria"
  },
  "第三次 EJU · 冲高分": {
    "zh-Hant": "第三次 EJU · 衝高分",
    "ko": "세 번째 EJU · 더 높은 점수에 대한 감사",
    "es": "Tercer EJU · Objetivo para una puntuación más alta"
  },
  "决定申请区间与最终策略走向。": {
    "zh-Hant": "決定申請區間與最終策略走向。",
    "ko": "응용 범위 및 최종 전략을 결정합니다.",
    "es": "Determinar el rango de aplicación y la estrategia final."
  },
  "模型加载中": {
    "zh-Hant": "模型載入中",
    "ko": "모델을 불러오는 중",
    "es": "Cargando modelos"
  },
  "正在加载模型…": {
    "zh-Hant": "正在載入模型…",
    "ko": "모델을 불러오는 중…",
    "es": "Cargando modelos…"
  },
  "模型列表加载失败，点击重试": {
    "zh-Hant": "模型列表載入失敗，點擊重試",
    "ko": "모델 목록을 불러오지 못했습니다. 눌러서 다시 시도하세요.",
    "es": "No se pudieron cargar los modelos. Toca para reintentar."
  },
  "当前模型不可用，请重新选择": {
    "zh-Hant": "目前模型不可用，請重新選擇",
    "ko": "현재 모델을 사용할 수 없습니다. 다시 선택하세요.",
    "es": "El modelo actual no está disponible. Elige otro."
  },
  "暂无可用模型": {
    "zh-Hant": "暫無可用模型",
    "ko": "사용 가능한 모델이 없습니다",
    "es": "No hay modelos disponibles"
  },
  "校内考": {
    "zh-Hant": "校內考",
    "ko": "대학 내부 시험",
    "es": "Examen interno de la universidad"
  },
  "目标录取": {
    "zh-Hant": "目標錄取",
    "ko": "대상 입학",
    "es": "Entrada objetivo"
  },
  "阶段性目标达成。": {
    "zh-Hant": "階段性目標達成。",
    "ko": "Milestone이 달성되었습니다.",
    "es": "Milestone lo logró."
  },
  "这不是誓言，而是当前最优假设。": {
    "zh-Hant": "這不是誓言，而是當前最優假設。",
    "ko": "약속하지 않습니다. 일 hypothesis.",
    "es": "No es una promesa. Una hipótesis de trabajo."
  },
  "2028年4月 本科入学 · 多轮迭代规划": {
    "zh-Hant": "2028年4月 本科入學 · 多輪迭代規劃",
    "ko": "4 월 2028 학부 입학 · 이수 계획",
    "es": "Inscripción de pregrado en abril 2028 · Planificación iterativa"
  },
  "Hidden Layer · 霜蓝协议": {
    "zh-Hant": "Hidden Layer · 霜藍協議",
    "ko": "숨겨진 층 · Frost 의정서",
    "es": "Capa oculta · Protocolo de Frost"
  },
  "霜蓝协议 · Hidden Layer": {
    "zh-Hant": "霜藍協議 · Hidden Layer",
    "ko": "Frost 의정서 · 숨겨진 층",
    "es": "Protocolo de Frost · Capa oculta"
  },
  "> 你已穿过主界面。": {
    "zh-Hant": "> 你已穿過主介面。",
    "ko": "> 당신은 메인 인터페이스를 넘어.",
    "es": "Usted ha cruzado más allá de la interfaz principal."
  },
  "> 这里不是展示区。": {
    "zh-Hant": "> 這裡不是展示區。",
    "ko": "> 이것은 진열장 층이 아닙니다.",
    "es": "Esta no es la capa de escaparate."
  },
  "> 这里是正在思考的部分。": {
    "zh-Hant": "> 這裡是正在思考的部分。",
    "ko": "> 아직도 생각되는 부분입니다.",
    "es": "Esta es la parte que todavía está pensando."
  },
  "> 项目状态：进行中": {
    "zh-Hant": "> 專案狀態：進行中",
    "ko": "> 프로젝트 상태: 진행 중",
    "es": "Estado del proyecto: En progreso"
  },
  "> 当前维度：未公开层": {
    "zh-Hant": "> 當前維度：未公開層",
    "ko": "> 현재 차원: Undisclosed 층",
    "es": "√ Dimensión actual: capa no revelada"
  },
  "有些东西不会出现在首页。": {
    "zh-Hant": "有些東西不會出現在首頁。",
    "ko": "어떤 것들이 집에 나타나지 않습니다.",
    "es": "Algunas cosas nunca aparecen en la página principal."
  },
  "但它们一直在运行。": {
    "zh-Hant": "但它們一直在執行。",
    "ko": "그러나 그들은 항상 실행된다.",
    "es": "Pero siempre corren."
  },
  "霜蓝@hidden-layer:~$": {
    "zh-Hant": "霜藍@hidden-layer:~$",
    "ko": "frost@hidden-layer:~$",
    "es": "frost@hidden-layer:~$"
  },
  "+ 新对话": {
    "zh-Hant": "+ 新對話",
    "ko": "+ 새로운 채팅",
    "es": "+ Nueva charla"
  },
  "新对话": {
    "zh-Hant": "新對話",
    "ko": "새로운 채팅",
    "es": "Nueva charla"
  },
  "搜索历史对话": {
    "zh-Hant": "搜尋歷史對話",
    "ko": "채팅 기록",
    "es": "Historia del chat de búsqueda"
  },
  "今日剩余 20 次": {
    "zh-Hant": "今日剩餘 20 次",
    "ko": "오늘 왼쪽 20 메시지",
    "es": "Quedan 20 mensajes hoy"
  },
  "下载客户端": {
    "zh-Hant": "下載用戶端",
    "ko": "앱 다운로드",
    "es": "Descargar la aplicación"
  },
  "升级 Pro": {
    "zh-Hant": "升級 Pro",
    "ko": "Pro로 업그레이드",
    "es": "Actualización a Pro"
  },
  "想聊点什么？": {
    "zh-Hant": "想聊點什麼？",
    "ko": "무엇을 말하는가?",
    "es": "¿De qué te gustaría hablar?"
  },
  "有问题，尽管问": {
    "zh-Hant": "有問題，儘管問",
    "ko": "자주 묻는 질문",
    "es": "Pídeme algo"
  },
  "上传文件": {
    "zh-Hant": "上傳檔案",
    "ko": "파일 업로드",
    "es": "Cargar archivo"
  },
  "每次只能上传 1 张图片": {
    "zh-Hant": "每次只能上傳 1 張圖片",
    "ko": "이미지는 한 번에 1장만 업로드할 수 있습니다",
    "es": "Solo puedes cargar una imagen cada vez"
  },
  "仅支持 JPG、PNG、GIF 和 WEBP 图片": {
    "zh-Hant": "僅支援 JPG、PNG、GIF 和 WEBP 圖片",
    "ko": "JPG, PNG, GIF 및 WEBP 이미지만 지원됩니다",
    "es": "Solo se admiten imágenes JPG, PNG, GIF y WEBP"
  },
  "请描述并分析这张图片。": {
    "zh-Hant": "請描述並分析這張圖片。",
    "ko": "이 이미지를 설명하고 분석해 주세요.",
    "es": "Describe y analiza esta imagen."
  },
  "[本轮包含图片；原图未写入对话历史]": {
    "zh-Hant": "[本輪包含圖片；原圖未寫入對話記錄]",
    "ko": "[이번 대화에 이미지가 포함되었으며 원본은 대화 기록에 저장되지 않았습니다]",
    "es": "[Este turno incluyó una imagen; el original no se guardó en el historial]"
  },
  "深度思考": {
    "zh-Hant": "深度思考",
    "ko": "깊은 생각",
    "es": "Pensamiento profundo"
  },
  "正在更新…": {
    "zh-Hant": "正在更新…",
    "ko": "업데이트",
    "es": "Actualizando..."
  },
  "请在 Safari 中打开": {
    "zh-Hant": "請在 Safari 中開啟",
    "ko": "Safari에서 열기",
    "es": "Abrir en Safari"
  },
  "点击右上角「···」或分享按钮": {
    "zh-Hant": "點選右上角「···」或分享按鈕",
    "ko": "탭 “···” 또는 상단에 공유 버튼",
    "es": "Toque “···” o el botón Compartir en la parte superior derecha"
  },
  "选择 “在 Safari 中打开”": {
    "zh-Hant": "選擇 “在 Safari 中開啟”",
    "ko": "\" Safari에서 열기\"를 선택하십시오.",
    "es": "Elija “Abrir en Safari”"
  },
  "无法自动跳转（iOS限制）": {
    "zh-Hant": "無法自動跳轉（iOS限制）",
    "ko": "자동 리디렉션은 iOS 제한으로 사용할 수 없습니다.",
    "es": "La redirección automática no está disponible debido a las restricciones iOS"
  },
  "添加到主屏幕": {
    "zh-Hant": "新增到主螢幕",
    "ko": "홈 화면에 추가",
    "es": "Añadir a la pantalla de inicio"
  },
  "点击下方分享按钮 → 选择 “添加到主屏幕”": {
    "zh-Hant": "點選下方分享按鈕 → 選擇 “新增到主螢幕”",
    "ko": "탭 아래 공유 → \"Add to Home Screen\"",
    "es": "Pulsa Compartir abajo → elegir “Añadir a la pantalla de inicio”"
  },
  "不再提示": {
    "zh-Hant": "不再提示",
    "ko": "다시보기",
    "es": "No vuelvas a aparecer."
  },
  "登录已过期，请重新登录": {
    "zh-Hant": "登入已過期，請重新登入",
    "ko": "세션이 만료되었습니다. 다시 로그인하십시오.",
    "es": "Su sesión ha expirado. Por favor, ingrese de nuevo."
  },
  "开通处理中，付款成功后约 1-2 分钟自动生效，可稍后刷新页面": {
    "zh-Hant": "開通處理中，付款成功後約 1-2 分鐘自動生效，可稍後重新整理頁面",
    "ko": "정품인증 그것은 지불 후에 효력을 1–2 분 가지고 가야 합니다; 나중에 새로 고침.",
    "es": "La activación está procesando. Debe tomar efecto 1–2 minutos después del pago; refresque más tarde."
  },
  "支付成功": {
    "zh-Hant": "支付成功",
    "ko": "결제 성공적인",
    "es": "Pago exitoso"
  },
  "请复制错误信息发送给开发者": {
    "zh-Hant": "請複製錯誤資訊傳送給開發者",
    "ko": "오류 정보를 복사하고 개발자에게 보냅니다.",
    "es": "Copiar los detalles del error y enviarlos al desarrollador"
  },
  "没找到相关对话": {
    "zh-Hant": "沒找到相關對話",
    "ko": "일치하는 채팅이 없습니다.",
    "es": "No hay chats encontrados"
  },
  "删除对话": {
    "zh-Hant": "刪除對話",
    "ko": "채팅 삭제",
    "es": "Eliminar el chat"
  },
  "Pro · 无限使用": {
    "zh-Hant": "Pro · 無限使用",
    "ko": "· 무제한",
    "es": "Pro · Unlimited"
  },
  "霜蓝 AI 模型暂不支持深度思考": {
    "zh-Hant": "霜藍 AI 模型暫不支援深度思考",
    "ko": "Sunland AI 모델은 아직 심층 사고를 지원하지 않습니다",
    "es": "El modelo de Sunland AI aún no admite el razonamiento profundo"
  },
  "霜蓝 AI 模型暂不支持文件上传": {
    "zh-Hant": "霜藍 AI 模型暫不支援檔案上傳",
    "ko": "Sunland AI 모델은 아직 파일 업로드를 지원하지 않습니다",
    "es": "El modelo de Sunland AI aún no admite la carga de archivos"
  },
  "当前对话已绑定 Sunland AI。请新建对话以切换模型。": {
    "zh-Hant": "當前對話已繫結 Sunland AI。請新建對話以切換模型。",
    "ko": "이 채팅은 Sunland AI에 잠겨 있습니다. 새 채팅을 시작합니다.",
    "es": "Esta charla está cerrada a Sunland AI. Comience un nuevo chat para cambiar modelos."
  },
  "当前对话已绑定 DeepSeek。请新建对话以切换模型。": {
    "zh-Hant": "當前對話已繫結 DeepSeek。請新建對話以切換模型。",
    "ko": "이 채팅은 DeepSeek에 잠겨 있습니다. 새 채팅을 시작합니다.",
    "es": "Esta charla está cerrada a DeepSeek. Comience un nuevo chat para cambiar modelos."
  },
  "深度思考是 Pro 功能": {
    "zh-Hant": "深度思考是 Pro 功能",
    "ko": "Deep Think는 Pro 기능입니다.",
    "es": "El pensamiento profundo es una característica Pro"
  },
  "升级后可开启深度思考模式，并解锁无限次对话。": {
    "zh-Hant": "升級後可開啟深度思考模式，並解鎖無限次對話。",
    "ko": "깊은 생각과 무제한 채팅을 가능하게하는 업그레이드.",
    "es": "Actualizar para permitir el pensamiento profundo y los chats ilimitados."
  },
  "稍后再说": {
    "zh-Hant": "稍後再說",
    "ko": "아마 나중에",
    "es": "Quizás más tarde."
  },
  "DeepSeek V4 Pro 为 Pro 专属": {
    "zh-Hant": "DeepSeek V4 Pro 為 Pro 專屬",
    "ko": "DeepSeek V4 Pro는 Pro 독점입니다.",
    "es": "DeepSeek V4 Pro es exclusivo de Pro"
  },
  "当前模型为 DeepSeek V4 Pro 该模型仅对 Pro 用户开放": {
    "zh-Hant": "當前模型為 DeepSeek V4 Pro 該模型僅對 Pro 使用者開放",
    "ko": "현재 모델은 DeepSeek V4 Pro입니다. Pro 사용자에서만 사용할 수 있습니다.",
    "es": "El modelo actual es DeepSeek V4 Pro. Está disponible sólo para los usuarios de Pro."
  },
  "继续使用 Flash": {
    "zh-Hant": "繼續使用 Flash",
    "ko": "플래시로 계속",
    "es": "Continuar con Flash"
  },
  "今日次数已用完": {
    "zh-Hant": "今日次數已用完",
    "ko": "오늘의 무료 메시지는 Δ을 사용",
    "es": "Los mensajes gratis de hoy se utilizan"
  },
  "每天限免 20 次，明天自动重置。 支付 15 元可永久解锁无限使用。": {
    "zh-Hant": "每天限免 20 次，明天自動重置。 支付 15 元可永久解鎖無限使用。",
    "ko": "하루 20 무료 메시지를 수신, 내일 재설정. 영구적으로 무제한 사용으로 한 번 유료 ¥ 15.",
    "es": "Recibirás 20 mensajes gratis por día, reiniciarás mañana. Paga ¥15 una vez para desbloquear el uso ilimitado permanentemente."
  },
  "支付 15 元（永久）": {
    "zh-Hant": "支付 15 元（永久）",
    "ko": "유료 ¥15 (자본)",
    "es": "Pagar 15 yenes (permanente)"
  },
  "激活成功": {
    "zh-Hant": "啟用成功",
    "ko": "이름 *",
    "es": "Activado"
  },
  "已解锁 Pro · 无限使用": {
    "zh-Hant": "已解鎖 Pro · 無限使用",
    "ko": "Pro Unlocked · 무제한 사용",
    "es": "Pro desbloqueado · Uso ilimitado"
  },
  "输入激活码": {
    "zh-Hant": "輸入啟用碼",
    "ko": "활성화 코드를 입력",
    "es": "Introduzca el código de activación"
  },
  "激活": {
    "zh-Hant": "啟用",
    "ko": "이름 *",
    "es": "Activar"
  },
  "激活中...": {
    "zh-Hant": "啟用中...",
    "ko": "활동 ...",
    "es": "Activando..."
  },
  "你已经激活过了": {
    "zh-Hant": "你已經啟用過了",
    "ko": "계정이 이미 활성화되어 있습니다.",
    "es": "Su cuenta ya está activada"
  },
  "请输入激活码": {
    "zh-Hant": "請輸入啟用碼",
    "ko": "활성화 코드를 입력",
    "es": "Introduzca un código de activación"
  },
  "验证中...": {
    "zh-Hant": "驗證中...",
    "ko": "인증...",
    "es": "Verificante..."
  },
  "激活码查询失败": {
    "zh-Hant": "啟用碼查詢失敗",
    "ko": "활성화 코드를 확인 할 수 없습니다",
    "es": "Incapaz de comprobar el código de activación"
  },
  "激活码不存在": {
    "zh-Hant": "啟用碼不存在",
    "ko": "인증 코드 찾을 수 없음",
    "es": "Código de activación no encontrado"
  },
  "已被他人使用": {
    "zh-Hant": "已被他人使用",
    "ko": "이 코드는 이미 사용되었습니다.",
    "es": "Este código ya se ha utilizado"
  },
  "激活失败，请稍后再试": {
    "zh-Hant": "啟用失敗，請稍後再試",
    "ko": "활성화 실패. 나중에 다시 시도하십시오.",
    "es": "La activación falló. Por favor, intente de nuevo más tarde."
  },
  "已激活 ∞": {
    "zh-Hant": "已啟用 ∞",
    "ko": "활성화 ∞",
    "es": "Activado ∞"
  },
  "请先登录后再开通 Pro": {
    "zh-Hant": "請先登入後再開通 Pro",
    "ko": "Pro로 업그레이드하기 전에 로그인",
    "es": "Inicie sesión antes de actualizar a Pro"
  },
  "停止当前对话生成": {
    "zh-Hant": "停止當前對話生成",
    "ko": "관련 기사",
    "es": "Deja de generar"
  },
  "发送消息": {
    "zh-Hant": "傳送訊息",
    "ko": "메시지 보내기",
    "es": "Enviar mensaje"
  },
  "确定删除这个对话吗？删除后无法恢复。": {
    "zh-Hant": "確定刪除這個對話嗎？刪除後無法恢復。",
    "ko": "이 채팅을 삭제? 이것은 undone일 수 없습니다.",
    "es": "Eliminar este chat? Esto no puede ser deshecho."
  },
  "暂时无法删除这个对话，请稍后再试。": {
    "zh-Hant": "暫時無法刪除這個對話，請稍後再試。",
    "ko": "지금 이 채팅을 삭제할 수 없습니다. 나중에 다시 시도하십시오.",
    "es": "Incapaz de borrar este chat ahora mismo. Por favor, intente de nuevo más tarde."
  },
  "对话已删除。": {
    "zh-Hant": "對話已刪除。",
    "ko": "채팅 삭제.",
    "es": "Chat eliminado."
  },
  "用户上传的图片": {
    "zh-Hant": "使用者上傳的圖片",
    "ko": "사용자의 이미지",
    "es": "Imagen descargada por el usuario"
  },
  "抱歉，这条内容包含敏感或不文明用语，我无法继续回答。请修改后再发送。": {
    "zh-Hant": "抱歉，這條內容包含敏感或不文明用語，我無法繼續回答。請修改後再傳送。",
    "ko": "죄송합니다. 이 메시지는 민감한 언어 또는 학비를 포함합니다. 다시 시도하십시오.",
    "es": "Lo siento, este mensaje contiene lenguaje sensible o abusivo. Por favor, revisen y vuelvan a intentarlo."
  },
  "内容未通过审核，请修改后再发送": {
    "zh-Hant": "內容未透過稽核，請修改後再傳送",
    "ko": "이 메시지는 안전 검사를 통과하지 않았다. 다시 시도하십시오.",
    "es": "Este mensaje no pasó el control de seguridad. Por favor, revisen y vuelvan a intentarlo."
  },
  "霜蓝 AI 暂时出了点问题，请稍后重试": {
    "zh-Hant": "霜藍 AI 暫時出了點問題，請稍後重試",
    "ko": "Sunland AI에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    "es": "Sunland AI ha encontrado un problema temporal. Inténtalo de nuevo más tarde."
  },
  "响应较慢，请稍等…": {
    "zh-Hant": "響應較慢，請稍等…",
    "ko": "응답은 평소보다 오래 걸릴 것입니다 ...",
    "es": "La respuesta está tomando más tiempo de lo habitual..."
  },
  "正在思考": {
    "zh-Hant": "正在思考",
    "ko": "생각하는 중",
    "es": "Pensando"
  },
  "思考过程": {
    "zh-Hant": "思考過程",
    "ko": "사고 과정",
    "es": "Proceso de razonamiento"
  },
  "登录状态已失效，请重新登录": {
    "zh-Hant": "登入狀態已失效，請重新登入",
    "ko": "세션은 더 이상 유효하지 않습니다. 다시 로그인하십시오.",
    "es": "Su sesión ya no es válida. Por favor, ingrese de nuevo."
  },
  "登录状态好像出了点问题，请重新登录后再试一下。": {
    "zh-Hant": "登入狀態好像出了點問題，請重新登入後再試一下。",
    "ko": "세션에 문제가 될 것 같다. 다시 로그인하십시오.",
    "es": "Parece que hay un problema con su sesión. Por favor, ingrese de nuevo."
  },
  "今天的使用次数已达上限，请稍后再试": {
    "zh-Hant": "今天的使用次數已達上限，請稍後再試",
    "ko": "오늘 사용 제한에 도달했습니다. 나중에 다시 시도하십시오.",
    "es": "Has alcanzado el límite de uso de hoy. Por favor, intente de nuevo más tarde."
  },
  "思考过程": {
    "zh-Hant": "思考過程",
    "ko": "Re",
    "es": "Motivo"
  },
  "请求异常，请稍后重试": {
    "zh-Hant": "請求異常，請稍後重試",
    "ko": "요청 실패. 나중에 다시 시도하십시오.",
    "es": "La solicitud falló. Por favor, intente de nuevo más tarde."
  },
  "关闭历史对话": {
    "zh-Hant": "關閉歷史對話",
    "ko": "대화 기록 닫기",
    "es": "Cerrar el historial de chats"
  },
  "此对话正在生成回复，稍后可查看同步结果。": {
    "zh-Hant": "此對話正在產生回覆，稍後可查看同步結果。",
    "ko": "이 대화에서 답변을 생성 중입니다. 잠시 후 동기화된 답변을 확인하세요.",
    "es": "Se está generando una respuesta en este chat. Vuelve más tarde para ver la respuesta sincronizada."
  },
  "对话已在其他位置更新，正在同步最新记录。": {
    "zh-Hant": "對話已在其他位置更新，正在同步最新記錄。",
    "ko": "다른 곳에서 대화가 업데이트되었습니다. 최신 기록을 동기화하고 있습니다.",
    "es": "El chat se actualizó en otro lugar. Sincronizando el historial más reciente."
  },
  "这次请求已提交，正在同步结果。": {
    "zh-Hant": "這次請求已送出，正在同步結果。",
    "ko": "이미 제출된 요청입니다. 결과를 동기화하고 있습니다.",
    "es": "Esta solicitud ya se envió. Sincronizando el resultado."
  },
  "暂时无法确认重新生成结果，已保留原回答并同步记录。": {
    "zh-Hant": "暫時無法確認重新產生的結果，已保留原回覆並同步記錄。",
    "ko": "다시 생성한 답변을 확인하지 못했습니다. 기존 답변을 유지하고 기록을 동기화하고 있습니다.",
    "es": "No se pudo confirmar la nueva respuesta. Se conserva la original mientras se sincroniza el historial."
  },
  "发送过快": {
    "zh-Hant": "傳送過快",
    "ko": "너무 빨리 전송",
    "es": "Estás mandando demasiado rápido."
  },
  "正在删除这个对话，请稍候。": {
    "zh-Hant": "正在刪除這個對話，請稍候。",
    "ko": "이 채팅을 삭제 ...",
    "es": "Eliminando esta charla..."
  },
  "好像还没有输入内容呢，可以跟我说点什么。": {
    "zh-Hant": "好像還沒有輸入內容呢，可以跟我說點什麼。",
    "ko": "그것은 메시지가 비어있을 것 같습니다.",
    "es": "Parece que el mensaje está vacío, dime algo."
  },
  "操作太快了，慢一点": {
    "zh-Hant": "操作太快了，慢一點",
    "ko": "조금 너무 빠르면 느려지다.",
    "es": "Un poco demasiado rápido, por favor desacelere"
  },
  "文件读取失败": {
    "zh-Hant": "檔案讀取失敗",
    "ko": "파일을 읽을 수 없습니다",
    "es": "Incapaz de leer el archivo"
  },
  "消息处理失败，请稍后重试": {
    "zh-Hant": "訊息處理失敗，請稍後重試",
    "ko": "메시지를 처리 할 수 없습니다. 나중에 다시 시도하십시오.",
    "es": "Incapaz de procesar el mensaje. Por favor, intente de nuevo más tarde."
  },
  "深度思考已开启": {
    "zh-Hant": "深度思考已開啟",
    "ko": "Deep",
    "es": "Pensamiento profundo habilitado"
  },
  "深度思考已关闭": {
    "zh-Hant": "深度思考已關閉",
    "ko": "깊은 생각 장애인",
    "es": "Pensamiento profundo discapacitados"
  },
  "登录霜蓝 AI": {
    "zh-Hant": "登入霜藍 AI",
    "ko": "Sunland AI에 로그인",
    "es": "Iniciar sesión en Sunland AI"
  },
  "输入邮箱获取验证码，无需注册": {
    "zh-Hant": "輸入郵箱獲取驗證碼，無需註冊",
    "ko": "인증 코드를 받기 위한 이메일 입력-등록 필요 없음",
    "es": "Introduzca su correo electrónico para recibir un código de verificación—no se requiere registro"
  },
  "邮箱": {
    "zh-Hant": "郵箱",
    "ko": "이름 *",
    "es": "Correo electrónico"
  },
  "输入邮箱": {
    "zh-Hant": "輸入郵箱",
    "ko": "자주 묻는 질문",
    "es": "Introduzca el correo electrónico"
  },
  "验证码": {
    "zh-Hant": "驗證碼",
    "ko": "인증 코드",
    "es": "Código de verificación"
  },
  "输入验证码": {
    "zh-Hant": "輸入驗證碼",
    "ko": "인증 코드",
    "es": "Introduzca código de verificación"
  },
  "发送验证码": {
    "zh-Hant": "傳送驗證碼",
    "ko": "비밀번호",
    "es": "Enviar código"
  },
  "我已阅读并同意": {
    "zh-Hant": "我已閱讀並同意",
    "ko": "나는 읽고 동의합니다",
    "es": "He leído y acepto"
  },
  "《用户协议》": {
    "zh-Hant": "《使用者協議》",
    "ko": "서비스 약관",
    "es": "Términos de servicio"
  },
  "和": {
    "zh-Hant": "和",
    "ko": "·",
    "es": "y"
  },
  "《隐私政策》": {
    "zh-Hant": "《隱私政策》",
    "ko": "개인 정보 보호 정책",
    "es": "Política de privacidad"
  },
  "登录": {
    "zh-Hant": "登入",
    "ko": "이름 *",
    "es": "Iniciar sesión"
  },
  "验证脚本加载异常，请刷新重试": {
    "zh-Hant": "驗證指令碼載入異常，請重新整理重試",
    "ko": "검증 스크립트가 제대로 로드되지 않았습니다. 새로 고침",
    "es": "El script de verificación no se cargó correctamente. Refresca y vuelve a intentarlo."
  },
  "验证脚本加载失败，请检查网络或稍后重试": {
    "zh-Hant": "驗證指令碼載入失敗，請檢查網路或稍後重試",
    "ko": "검증 스크립트를로드 할 수 없습니다. 연결 확인 또는 다시 시도.",
    "es": "Incapaz de cargar el script de verificación. Comprueba tu conexión o vuelve a intentarlo más tarde."
  },
  "人机验证加载失败": {
    "zh-Hant": "人機驗證載入失敗",
    "ko": "인간의 검증은 로드에 실패",
    "es": "La verificación humana no pudo cargar"
  },
  "验证失败": {
    "zh-Hant": "驗證失敗",
    "ko": "검증 실패",
    "es": "La verificación falló"
  },
  "请输入邮箱": {
    "zh-Hant": "請輸入郵箱",
    "ko": "자주 묻는 질문",
    "es": "Introduzca su correo electrónico"
  },
  "邮箱格式错误": {
    "zh-Hant": "郵箱格式錯誤",
    "ko": "자주 묻는 질문",
    "es": "Introduzca una dirección de correo electrónico válida"
  },
  "人机验证加载中...": {
    "zh-Hant": "人機驗證載入中...",
    "ko": "인간의 검증을로드 ...",
    "es": "Cargando la verificación humana..."
  },
  "发送中...": {
    "zh-Hant": "傳送中...",
    "ko": "이름 *",
    "es": "Enviando..."
  },
  "服务器异常": {
    "zh-Hant": "伺服器異常",
    "ko": "Server 오류",
    "es": "Error del servidor"
  },
  "验证码已发送（有效期约5分钟）": {
    "zh-Hant": "驗證碼已傳送（有效期約5分鐘）",
    "ko": "검증 코드 전송 (약 5 분 동안 유효)",
    "es": "Código de verificación enviado (válido por unos 5 minutos)"
  },
  "验证码请求已受理，请留意短信（有效期约5分钟）": {
    "zh-Hant": "驗證碼請求已受理，請留意簡訊（有效期約5分鐘）",
    "ko": "인증번호 요청이 접수되었습니다. 문자 메시지를 확인해 주세요 (약 5분간 유효).",
    "es": "Solicitud de código aceptada. Revisa tus mensajes (válido unos 5 minutos)."
  },
  "网络连接失败（API不可达）": {
    "zh-Hant": "網路連線失敗（API不可達）",
    "ko": "네트워크 연결 실패 (API unavailable)",
    "es": "La conexión de red falló (API no disponible)"
  },
  "发送验证码失败": {
    "zh-Hant": "傳送驗證碼失敗",
    "ko": "인증 코드를 보낼 수 없습니다",
    "es": "Incapaz de enviar el código de verificación"
  },
  "请先同意用户协议": {
    "zh-Hant": "請先同意使用者協議",
    "ko": "서비스 약관에 동의합니다",
    "es": "Acordar primero los Términos de Servicio"
  },
  "验证码格式错误": {
    "zh-Hant": "驗證碼格式錯誤",
    "ko": "인증 코드 입력",
    "es": "Introduzca un código de verificación válido"
  },
  "服务器返回异常": {
    "zh-Hant": "伺服器返回異常",
    "ko": "서버 응답",
    "es": "Respuesta del servidor no prevista"
  },
  "接口未返回JSON": {
    "zh-Hant": "介面未返回JSON",
    "ko": "API는 JSON을 반환하지 않았습니다.",
    "es": "La API no devolvió JSON"
  },
  "验证码错误或已过期": {
    "zh-Hant": "驗證碼錯誤或已過期",
    "ko": "인증 코드는 잘못된 또는 만료됩니다.",
    "es": "El código de verificación es incorrecto o expirado"
  },
  "请求过于频繁，请稍后再试": {
    "zh-Hant": "請求過於頻繁，請稍後再試",
    "ko": "너무 많은 요청. 나중에 다시 시도하십시오.",
    "es": "Demasiados pedidos. Por favor, intente de nuevo más tarde."
  },
  "服务器开小差了": {
    "zh-Hant": "伺服器開小差了",
    "ko": "서버는 일시적으로 사용할 수 없습니다",
    "es": "El servidor no está disponible temporalmente"
  },
  "正在检查账号状态...": {
    "zh-Hant": "正在檢查帳號狀態...",
    "ko": "계정 상태를 확인하는 중...",
    "es": "Comprobando el estado de la cuenta..."
  },
  "暂时无法确认账号状态，请稍后再试": {
    "zh-Hant": "暫時無法確認帳號狀態，請稍後再試",
    "ko": "계정 상태를 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
    "es": "No se puede comprobar el estado de la cuenta. Inténtalo de nuevo más tarde."
  },
  "账号已被封禁": {
    "zh-Hant": "帳號已被封禁",
    "ko": "이 계정은 차단되었습니다",
    "es": "Esta cuenta ha sido bloqueada"
  },
  "封禁原因：": {
    "zh-Hant": "封禁原因：",
    "ko": "차단 사유: ",
    "es": "Motivo del bloqueo: "
  },
  "警告：当前账号已被封禁，无法继续使用。": {
    "zh-Hant": "警告：目前帳號已被封禁，無法繼續使用。",
    "ko": "경고: 이 계정은 차단되어 더 이상 사용할 수 없습니다.",
    "es": "Advertencia: Esta cuenta ha sido bloqueada y no puede seguir utilizando el servicio."
  },
  "暂未提供封禁原因。": {
    "zh-Hant": "尚未提供封禁原因。",
    "ko": "차단 사유가 제공되지 않았습니다.",
    "es": "No se proporcionó ningún motivo del bloqueo."
  },
  "如需申诉，请发送邮件至": {
    "zh-Hant": "如需申訴，請寄送電子郵件至",
    "ko": "이의 제기는 다음 이메일로 보내 주세요:",
    "es": "Para apelar, envía un correo a"
  },
  "如有疑问，请联系管理员。": {
    "zh-Hant": "如有疑問，請聯絡管理員。",
    "ko": "문의 사항이 있으면 관리자에게 연락해 주세요.",
    "es": "Si tienes alguna pregunta, ponte en contacto con el administrador."
  },
  "登录成功": {
    "zh-Hant": "登入成功",
    "ko": "이름 *",
    "es": "Firmada"
  },
  "网络异常（可能被拦截或断网）": {
    "zh-Hant": "網路異常（可能被攔截或斷網）",
    "ko": "네트워크 오류 (요청은 차단되거나 오프라인)",
    "es": "Error de red (la solicitud puede ser bloqueada o offline)"
  },
  "人机验证失效，请重新验证": {
    "zh-Hant": "人機驗證失效，請重新驗證",
    "ko": "인간 검증이 만료되었습니다. 자주 묻는 질문",
    "es": "La verificación humana caducó. Por favor, verifique de nuevo."
  },
  "请求超时，请重试": {
    "zh-Hant": "請求超時，請重試",
    "ko": "자주 묻는 질문 다시 시도하십시오.",
    "es": "Solicito tiempo. Por favor, inténtalo de nuevo."
  },
  "登录异常": {
    "zh-Hant": "登入異常",
    "ko": "로그인 오류",
    "es": "Error de registro"
  },
  "设置 - 霜蓝 AI": {
    "zh-Hant": "設定 - 霜藍 AI",
    "ko": "설정 - Sunland AI",
    "es": "Ajustes - Sunland AI"
  },
  "普通用户": {
    "zh-Hant": "普通使用者",
    "ko": "표준 사용자",
    "es": "Usuario estándar"
  },
  "点击头像上传新头像": {
    "zh-Hant": "點選頭像上傳新頭像",
    "ko": "avatar를 선택하여 새로운 이미지를 업로드",
    "es": "Seleccione el avatar para subir una nueva imagen"
  },
  "昵称": {
    "zh-Hant": "暱稱",
    "ko": "표시 이름",
    "es": "Nombre de visualización"
  },
  "账号": {
    "zh-Hant": "賬號",
    "ko": "계좌정보",
    "es": "Cuenta"
  },
  "用户 ID": {
    "zh-Hant": "使用者 ID",
    "ko": "사용자 ID",
    "es": "ID de usuario"
  },
  "你的唯一标识": {
    "zh-Hant": "你的唯一標識",
    "ko": "당신의 고유 식별자",
    "es": "Su identificador único"
  },
  "今日使用": {
    "zh-Hant": "今日使用",
    "ko": "오늘의 사용",
    "es": "Uso de hoy"
  },
  "剩余次数": {
    "zh-Hant": "剩餘次數",
    "ko": "자주 묻는 질문",
    "es": "Mensajes restantes"
  },
  "每天重置 20 次免费额度": {
    "zh-Hant": "每天重置 20 次免費額度",
    "ko": "매일 20 무료 메시지 재설정",
    "es": "20 mensajes gratis resetea diariamente"
  },
  "会员": {
    "zh-Hant": "會員",
    "ko": "이름 *",
    "es": "Miembros"
  },
  "霜蓝 Pro": {
    "zh-Hant": "霜藍 Pro",
    "ko": "Frost 프로",
    "es": "Frost Pro"
  },
  "一次付费，永久解锁": {
    "zh-Hant": "一次付費，永久解鎖",
    "ko": "한 번 지불, 영구 액세스",
    "es": "Pago único, acceso permanente"
  },
  "无限次对话": {
    "zh-Hant": "無限次對話",
    "ko": "무제한 채팅",
    "es": "chats ilimitados"
  },
  "深度思考模式": {
    "zh-Hant": "深度思考模式",
    "ko": "깊은 생각 모드",
    "es": "Modo de pensamiento profundo"
  },
  "优先响应速度": {
    "zh-Hant": "優先響應速度",
    "ko": "우선 응답 속도",
    "es": "Velocidad de respuesta prioritaria"
  },
  "永久有效": {
    "zh-Hant": "永久有效",
    "ko": "이름 *",
    "es": "Permanente"
  },
  "立即升级 · ¥15 永久": {
    "zh-Hant": "立即升級 · ¥15 永久",
    "ko": "지금 업그레이드 · 15 엔 영구",
    "es": "Actualización ahora · ¥15 permanente"
  },
  "下载霜蓝AI客户端": {
    "zh-Hant": "下載霜藍AI用戶端",
    "ko": "Sunland AI 클라이언트 다운로드",
    "es": "Descargar el cliente de Sunland AI"
  },
  "霜蓝 AI 数据管理": {
    "zh-Hant": "霜藍 AI 資料管理",
    "ko": "Sunland AI 데이터 관리",
    "es": "Gestión de datos de Sunland AI"
  },
  "姓名记忆": {
    "zh-Hant": "姓名記憶",
    "ko": "이름 기억",
    "es": "Nombre de memoria"
  },
  "只让 Sunland AI 忘记你的名字": {
    "zh-Hant": "只讓 Sunland AI 忘記你的名字",
    "ko": "Sunland AI를 만드세요",
    "es": "Sólo haz que Sunland AI olvide tu nombre"
  },
  "清除姓名": {
    "zh-Hant": "清除姓名",
    "ko": "이름 *",
    "es": "Nombre claro"
  },
  "用户教学知识": {
    "zh-Hant": "使用者教學知識",
    "ko": "자주 묻는 질문",
    "es": "Conocimiento adquirido por el usuario"
  },
  "清除你主动教给 Sunland AI 的知识": {
    "zh-Hant": "清除你主動教給 Sunland AI 的知識",
    "ko": "명시적으로 Sunland AI를 가르치는 명확한 지식",
    "es": "Conocimiento claro que enseñaste explícitamente Sunland AI"
  },
  "清除知识": {
    "zh-Hant": "清除知識",
    "ko": "명확한 지식",
    "es": "Conocimiento claro"
  },
  "已教给 Sunland AI 的知识": {
    "zh-Hant": "已教給 Sunland AI 的知識",
    "ko": "Sunland AI에 대한 지식",
    "es": "Conocimiento enseñado a Sunland AI"
  },
  "正在读取": {
    "zh-Hant": "正在讀取",
    "ko": "제품정보",
    "es": "Cargando"
  },
  "正在读取教学知识": {
    "zh-Hant": "正在讀取教學知識",
    "ko": "로딩 지식",
    "es": "Carga de conocimiento enseñado"
  },
  "隐私与诊断": {
    "zh-Hant": "隱私與診斷",
    "ko": "개인정보 및 진단",
    "es": "Privacidad &quot; Diagnósticos"
  },
  "公告": {
    "zh-Hant": "公告",
    "ko": "공지",
    "es": "Anuncios"
  },
  "公告 - 霜蓝 AI": {
    "zh-Hant": "公告 - 霜藍 AI",
    "ko": "공지 - Sunland AI",
    "es": "Anuncios - Sunland AI"
  },
  "返回设置": {
    "zh-Hant": "返回設定",
    "ko": "설정으로 돌아가기",
    "es": "Volver a configuración"
  },
  "这里仅展示当前有效的服务公告。": {
    "zh-Hant": "這裡僅顯示目前有效的服務公告。",
    "ko": "현재 유효한 서비스 공지만 표시됩니다.",
    "es": "Aquí solo se muestran los avisos de servicio vigentes."
  },
  "正在加载公告…": {
    "zh-Hant": "正在載入公告…",
    "ko": "공지를 불러오는 중…",
    "es": "Cargando anuncios…"
  },
  "当前没有有效公告。": {
    "zh-Hant": "目前沒有有效公告。",
    "ko": "현재 유효한 공지가 없습니다.",
    "es": "No hay anuncios activos."
  },
  "公告暂时无法加载，请稍后重试。": {
    "zh-Hant": "公告暫時無法載入，請稍後重試。",
    "ko": "공지를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.",
    "es": "Los anuncios no están disponibles temporalmente. Inténtalo de nuevo más tarde."
  },
  "重试": {
    "zh-Hant": "重試",
    "ko": "다시 시도",
    "es": "Reintentar"
  },
  "发布时间：": {
    "zh-Hant": "發布時間：",
    "ko": "게시 시간: ",
    "es": "Publicado: "
  },
  "诊断（仅本地）": {
    "zh-Hant": "診斷（僅本機）",
    "ko": "진단(이 기기에만 저장)",
    "es": "Diagnósticos (solo locales)"
  },
  "默认关闭，可随时清除": {
    "zh-Hant": "預設關閉，可隨時清除",
    "ko": "기본으로 해제하고 언제든지 취소",
    "es": "Desactivado por defecto y claro en cualquier momento"
  },
  "开启本地诊断后，霜蓝 AI 会在此设备上汇总匿名的理解结果和性能数据。诊断不会自动上传，也不包含对话内容、姓名、教学知识或账号标识。": {
    "zh-Hant": "開啟本機診斷後，霜藍 AI 會在此裝置上彙總匿名的理解結果與效能資料。診斷不會自動上傳，也不包含對話內容、姓名、教學知識或帳號識別碼。",
    "ko": "로컬 진단을 켜면 Sunland AI가 이 기기에서 익명의 이해 결과와 성능 데이터를 집계합니다. 진단 데이터는 자동으로 업로드되지 않으며 대화 내용, 이름, 가르친 지식 또는 계정 식별자를 포함하지 않습니다.",
    "es": "Al activar los diagnósticos locales, Sunland AI agrega resultados de comprensión y datos de rendimiento anónimos en este dispositivo. No se suben automáticamente ni incluyen conversaciones, nombres, conocimientos enseñados ni identificadores de cuenta."
  },
  "默认关闭，仅保存在当前设备": {
    "zh-Hant": "預設關閉，僅儲存在當前裝置",
    "ko": "기본적으로 OFF; 이 장치에만 저장",
    "es": "Desactivado por defecto; almacenado sólo en este dispositivo"
  },
  "不会自动上传，不包含聊天内容、姓名、用户教学知识或账号标识": {
    "zh-Hant": "不會自動上傳，不包含聊天內容、姓名、使用者教學知識或賬號標識",
    "ko": "자동 업로드하지 마십시오; 채팅, 이름, 가르침 지식, 또는 계정 식별자를 포함",
    "es": "Nunca subido automáticamente; no contiene chats, nombres, conocimiento enseñado, o identificadores de cuenta"
  },
  "可以随时关闭，也可以单独清除已有诊断数据": {
    "zh-Hant": "可以隨時關閉，也可以單獨清除已有診斷資料",
    "ko": "언제든지 또는 명확한 저장된 진단을 따로따로 켜십시오",
    "es": "Apágalo en cualquier momento o diagnósticos guardados claros por separado"
  },
  "开启本地诊断": {
    "zh-Hant": "開啟本機診斷",
    "ko": "로컬 진단 켜기",
    "es": "Activar los diagnósticos locales"
  },
  "默认关闭": {
    "zh-Hant": "預設關閉",
    "ko": "기본값으로",
    "es": "Off by default"
  },
  "暂无本地诊断数据": {
    "zh-Hant": "暫無本地診斷資料",
    "ko": "아직 현지 진단 자료 없음",
    "es": "No hay datos de diagnóstico local todavía"
  },
  "Sunland 请求总数": {
    "zh-Hant": "Sunland 請求總數",
    "ko": "Total Sunland 요청",
    "es": "Total Sunland requests"
  },
  "正常理解": {
    "zh-Hant": "正常理解",
    "ko": "계속하기",
    "es": "Entendido"
  },
  "澄清": {
    "zh-Hant": "澄清",
    "ko": "회사 소개",
    "es": "Clarificación"
  },
  "未理解": {
    "zh-Hant": "未理解",
    "ko": "이해하기",
    "es": "No entendido"
  },
  "缺少知识": {
    "zh-Hant": "缺少知識",
    "ko": "지식 센터",
    "es": "Falta de conocimientos"
  },
  "Context 使用": {
    "zh-Hant": "Context 使用",
    "ko": "Context 사용",
    "es": "Contexto utilizado"
  },
  "Legacy 回退": {
    "zh-Hant": "Legacy 回退",
    "ko": "법적 고지",
    "es": "Legacy fallback"
  },
  "副作用阻止": {
    "zh-Hant": "副作用阻止",
    "ko": "부작용 차단",
    "es": "Efecto lateral bloqueado"
  },
  "安全降级": {
    "zh-Hant": "安全降級",
    "ko": "안전 fallback",
    "es": "Retroceso seguro"
  },
  "性能分桶": {
    "zh-Hant": "效能分桶",
    "ko": "성능 버킷",
    "es": "Botes de rendimiento"
  },
  "指标": {
    "zh-Hant": "指標",
    "ko": "기본 정보",
    "es": "métrica"
  },
  "分桶计数": {
    "zh-Hant": "分桶計數",
    "ko": "물통 조사",
    "es": "Cuentos de cubo"
  },
  "总处理耗时": {
    "zh-Hant": "總處理耗時",
    "ko": "총 처리 시간",
    "es": "Tiempo de procesamiento total"
  },
  "Semantic 耗时": {
    "zh-Hant": "Semantic 耗時",
    "ko": "Semantic 시간",
    "es": "Hora semántica"
  },
  "Reasoner 耗时": {
    "zh-Hant": "Reasoner 耗時",
    "ko": "Reasoner 시간",
    "es": "Hora de la razón"
  },
  "Knowledge 数量": {
    "zh-Hant": "Knowledge 數量",
    "ko": "지식 조사",
    "es": "Conteo de conocimientos"
  },
  "Reasoner 路径": {
    "zh-Hant": "Reasoner 路徑",
    "ko": "Reasoner 경로",
    "es": "Camino de la razón"
  },
  "直接": {
    "zh-Hant": "直接",
    "ko": "기타 제품",
    "es": "Direct"
  },
  "不可用": {
    "zh-Hant": "不可用",
    "ko": "이용안내",
    "es": "No disponible"
  },
  "· 不可用": {
    "zh-Hant": "· 不可用",
    "ko": "· 사용 불가",
    "es": "· No disponible"
  },
  "· 无": {
    "zh-Hant": "· 無",
    "ko": "· 없음",
    "es": "Ninguno"
  },
  "查看导出内容": {
    "zh-Hant": "檢視匯出內容",
    "ko": "미리보기 수출",
    "es": "Avance de la exportación"
  },
  "复制匿名摘要": {
    "zh-Hant": "複製匿名摘要",
    "ko": "익명 요약",
    "es": "Copia resumen anónimo"
  },
  "导出匿名 JSON": {
    "zh-Hant": "匯出匿名 JSON",
    "ko": "JSON 내보내기",
    "es": "Exportación anónima JSON"
  },
  "清除本地诊断数据": {
    "zh-Hant": "清除本地診斷資料",
    "ko": "명확한 국부적으로 진단 자료",
    "es": "Datos de diagnóstico local claros"
  },
  "开启后，仅从后续完成的 Sunland AI 请求开始统计。": {
    "zh-Hant": "開啟後，僅從後續完成的 Sunland AI 請求開始統計。",
    "ko": "한 번 활성화하면 Sunland AI 요청 만 계산됩니다.",
    "es": "Una vez habilitado, sólo se cuentan las solicitudes de Sunland AI terminadas posteriormente."
  },
  "其他": {
    "zh-Hant": "其他",
    "ko": "이름 *",
    "es": "Otros"
  },
  "霜蓝 AI · v1.1 · 数据安全存储于云端": {
    "zh-Hant": "霜藍 AI · v1.1 · 資料安全儲存於雲端",
    "ko": "Sunland AI · v1.1 · 클라우드에 안전하게 저장되는 데이터",
    "es": "Sunland AI · v1.1 · Datos almacenados de forma segura en la nube"
  },
  "用户协议": {
    "zh-Hant": "使用者協議",
    "ko": "서비스 약관",
    "es": "Términos de servicio"
  },
  "隐私政策": {
    "zh-Hant": "隱私政策",
    "ko": "개인 정보 보호 정책",
    "es": "Política de privacidad"
  },
  "匿名诊断导出预览": {
    "zh-Hant": "匿名診斷匯出預覽",
    "ko": "익명 진단 수출 미리보기",
    "es": "Diagnóstico anónimo Exportar vista previa"
  },
  "这里显示的 JSON 就是复制或导出的全部内容，不包含聊天原文或账号标识。": {
    "zh-Hant": "這裡顯示的 JSON 就是複製或匯出的全部內容，不包含聊天原文或賬號標識。",
    "ko": "JSON은 여기에 완전한 복사 또는 내보내기 된 내용입니다. 채팅 텍스트 또는 계정 식별자를 포함하지 않습니다.",
    "es": "El JSON mostrado aquí es el contenido completo copiado o exportado. No contiene texto de chat o identificadores de cuenta."
  },
  "关闭预览": {
    "zh-Hant": "關閉預覽",
    "ko": "닫기 미리보기",
    "es": "Cerrar vista previa"
  },
  "输入新的昵称": {
    "zh-Hant": "輸入新的暱稱",
    "ko": "새로운 디스플레이 이름을 입력",
    "es": "Introduzca un nuevo nombre de pantalla"
  },
  "昵称最多 8 个字符，仅允许 ASCII 字符或中文汉字，且不能包含空格": {
    "zh-Hant": "暱稱最多 8 個字元，僅允許 ASCII 字元或中文字，且不能包含空格",
    "ko": "닉네임은 8자 이내이며 공백 없이 ASCII 문자 또는 중국어 한자만 사용할 수 있습니다.",
    "es": "El nombre debe tener 8 caracteres o menos y usar solo caracteres ASCII o chinos, sin espacios"
  },
  "仅支持 JPG / PNG / WEBP 格式": {
    "zh-Hant": "僅支援 JPG / PNG / WEBP 格式",
    "ko": "JPG, PNG 및 WEBP 만 지원됩니다.",
    "es": "Solo se admiten JPG, PNG y WEBP"
  },
  "图片太大，请选择 8MB 内的图片": {
    "zh-Hant": "圖片太大，請選擇 8MB 內的圖片",
    "ko": "이미지는 너무 크다. 8 MB 이하 하나를 선택하십시오.",
    "es": "La imagen es demasiado grande. Elija uno menos de 8 MB."
  },
  "文件格式异常，请重新选择图片": {
    "zh-Hant": "檔案格式異常，請重新選擇圖片",
    "ko": "파일 형식은 유효하지 않습니다. 다른 이미지를 선택하십시오.",
    "es": "El formato de archivo es inválido. Elige otra imagen."
  },
  "正在压缩并上传头像...": {
    "zh-Hant": "正在壓縮並上傳頭像...",
    "ko": "압축 및 업로드 avatar ...",
    "es": "Compresando y subiendo avatar..."
  },
  "头像已保存": {
    "zh-Hant": "頭像已儲存",
    "ko": "Avatar 저장",
    "es": "Avatar salvó"
  },
  "头像保存失败，请稍后再试": {
    "zh-Hant": "頭像儲存失敗，請稍後再試",
    "ko": "avatar를 저장할 수 없습니다. 나중에 다시 시도하십시오.",
    "es": "Incapaz de salvar el avatar. Por favor, intente de nuevo más tarde."
  },
  "Pro 会员": {
    "zh-Hant": "Pro 會員",
    "ko": "",
    "es": "Pro member"
  },
  "Pro 会员 · 无限次对话": {
    "zh-Hant": "Pro 會員 · 無限次對話",
    "ko": "Pro 회원 · 무제한 채팅",
    "es": "Pro member · chats ilimitados"
  },
  "已是 Pro 会员": {
    "zh-Hant": "已是 Pro 會員",
    "ko": "Pro 회원 활성",
    "es": "Pro membresía activa"
  },
  "深度思考与无限对话已解锁": {
    "zh-Hant": "深度思考與無限對話已解鎖",
    "ko": "딥 사고 및 무제한 채팅이 잠금 해제됩니다.",
    "es": "Pensamiento profundo y chats ilimitados están desbloqueados"
  },
  "确定退出登录？": {
    "zh-Hant": "確定退出登入？",
    "ko": "로그인?",
    "es": "¿Salir?"
  },
  "需要重新登录": {
    "zh-Hant": "需要重新登入",
    "ko": "다시 로그인",
    "es": "Inicie sesión de nuevo"
  },
  "暂时无法读取": {
    "zh-Hant": "暫時無法讀取",
    "ko": "적재할 수 없음",
    "es": "Incapaz de cargar"
  },
  "暂时无法读取教学知识，请稍后再试。": {
    "zh-Hant": "暫時無法讀取教學知識，請稍後再試。",
    "ko": "지식에 대해서 나중에 다시 시도하십시오.",
    "es": "Incapaz de cargar conocimientos enseñados. Por favor, intente de nuevo más tarde."
  },
  "暂无用户教学知识": {
    "zh-Hant": "暫無使用者教學知識",
    "ko": "자주 묻는 질문",
    "es": "No hay conocimiento comprado por el usuario"
  },
  "正在处理，请稍候。": {
    "zh-Hant": "正在處理，請稍候。",
    "ko": "기타...",
    "es": "Procesando..."
  },
  "暂时无法完成这个操作，请稍后再试。": {
    "zh-Hant": "暫時無法完成這個操作，請稍後再試。",
    "ko": "이 작업을 완료 할 수 없습니다. 나중에 다시 시도하십시오.",
    "es": "Incapaz de completar esta acción. Por favor, intente de nuevo más tarde."
  },
  "对应的数据已经不存在，列表已刷新。": {
    "zh-Hant": "對應的資料已經不存在，列表已重新整理。",
    "ko": "데이터는 더 이상 존재하지 않습니다. 목록은 새로 고침되었습니다.",
    "es": "Los datos ya no existen. La lista ha sido refrescada."
  },
  "这条教学知识已删除。": {
    "zh-Hant": "這條教學知識已刪除。",
    "ko": "자주 묻는 질문",
    "es": "El conocimiento enseñado fue eliminado."
  },
  "确定让 Sunland AI 忘记你的名字吗？聊天记录不会受到影响。": {
    "zh-Hant": "確定讓 Sunland AI 忘記你的名字嗎？聊天記錄不會受到影響。",
    "ko": "Sunland AI는 이름을 잊지? 채팅 기록은 영향을받지 않습니다.",
    "es": "¿Hacer que Sunland AI olvide su nombre? La historia del chat no se verá afectada."
  },
  "Sunland AI 已忘记你的名字，聊天记录没有受到影响。": {
    "zh-Hant": "Sunland AI 已忘記你的名字，聊天記錄沒有受到影響。",
    "ko": "Sunland AI는 이름을 잊어 버렸습니다. 채팅 역사는 영향을받지 않았습니다.",
    "es": "Sunland AI ha olvidado tu nombre. La historia del chat no fue afectada."
  },
  "确定清除你教给 Sunland AI 的全部知识吗？系统内置知识和聊天记录不会受到影响。": {
    "zh-Hant": "確定清除你教給 Sunland AI 的全部知識嗎？系統內建知識和聊天記錄不會受到影響。",
    "ko": "Sunland AI를 가르치는 모든 지식이 있습니까? 내장 지식과 채팅 기록은 영향을받지 않습니다.",
    "es": "¿Despejar todo el conocimiento que enseñaste a Sunland AI? El conocimiento incorporado y la historia del chat no se verán afectados."
  },
  "你教给 Sunland AI 的知识已清除，系统内置知识和聊天记录没有受到影响。": {
    "zh-Hant": "你教給 Sunland AI 的知識已清除，系統內建知識和聊天記錄沒有受到影響。",
    "ko": "Sunland AI를 가르치는 지식은 명확했습니다. 내장 지식과 채팅 역사는 영향을받지 않았습니다.",
    "es": "El conocimiento que enseñaste a Sunland AI fue aclarado. El conocimiento incorporado y la historia del chat no fueron afectados."
  },
  "开启后，只会在此设备保存匿名聚合数据，不会自动上传。确定开启本地诊断吗？": {
    "zh-Hant": "開啟後，只會在此裝置儲存匿名彙總資料，不會自動上傳。確定開啟本機診斷嗎？",
    "ko": "이 기기에는 익명 집계 데이터만 저장되며 자동으로 업로드되지 않습니다. 로컬 진단을 켤까요?",
    "es": "Solo se guardarán datos agregados anónimos en este dispositivo y no se subirán automáticamente. ¿Activar los diagnósticos locales?"
  },
  "导出内容只包含上方显示的匿名聚合数据。": {
    "zh-Hant": "匯出內容只包含上方顯示的匿名聚合資料。",
    "ko": "수출은 위에 표시된 익명 집계 데이터만 포함합니다.",
    "es": "La exportación contiene sólo los datos agregados anónimos mostrados anteriormente."
  },
  "确定清除此设备上当前账号的本地诊断数据吗？此操作不会删除聊天记录、姓名记忆或教学知识。": {
    "zh-Hant": "確定清除此裝置上目前帳號的本機診斷資料嗎？此操作不會刪除聊天記錄、姓名記憶或教學知識。",
    "ko": "이 기기에서 현재 계정의 로컬 진단 데이터를 삭제할까요? 대화 기록, 이름 기억 또는 가르친 지식은 삭제되지 않습니다.",
    "es": "¿Borrar los diagnósticos locales de la cuenta actual en este dispositivo? No se borrarán las conversaciones, el nombre recordado ni los conocimientos enseñados."
  },
  "已开启 · 仅本地": {
    "zh-Hant": "已開啟 · 僅本地",
    "ko": "Enabled · 지역 전용",
    "es": "· Local solamente"
  },
  "当前浏览器无法访问本地诊断数据。": {
    "zh-Hant": "當前瀏覽器無法訪問本地診斷資料。",
    "ko": "이 브라우저는 로컬 진단 데이터를 액세스 할 수 없습니다.",
    "es": "Este navegador no puede acceder a los datos de diagnóstico local."
  },
  "暂时无法读取本地诊断数据，请稍后再试。": {
    "zh-Hant": "暫時無法讀取本地診斷資料，請稍後再試。",
    "ko": "로컬 진단 데이터를 읽을 수 없습니다. 나중에 다시 시도하십시오.",
    "es": "Incapaz de leer datos de diagnóstico local. Por favor, intente de nuevo más tarde."
  },
  "本地诊断数据已重置。": {
    "zh-Hant": "本地診斷資料已重置。",
    "ko": "로컬 진단 데이터가 재설정되었습니다.",
    "es": "Los datos de diagnóstico local fueron reajustados."
  },
  "账号已切换，请确认当前账号后再操作。": {
    "zh-Hant": "賬號已切換，請確認當前賬號後再操作。",
    "ko": "계정 변경. 계속하기 전에 현재 계정을 확인합니다.",
    "es": "La cuenta cambió. Confirme la cuenta actual antes de continuar."
  },
  "正在确认登录状态。": {
    "zh-Hant": "正在確認登入狀態。",
    "ko": "로그인 상태 확인.",
    "es": "Revisando el estado del registro."
  },
  "已开启本地诊断。不会自动上传任何数据。": {
    "zh-Hant": "已開啟本機診斷。不會自動上傳任何資料。",
    "ko": "로컬 진단을 켰습니다. 데이터는 자동으로 업로드되지 않습니다.",
    "es": "Diagnósticos locales activados. Los datos no se suben automáticamente."
  },
  "已停止本地诊断。之前保存的诊断数据仍保留，可使用“清除诊断数据”删除。": {
    "zh-Hant": "已停止本地診斷。之前儲存的診斷資料仍保留，可使用“清除診斷資料”刪除。",
    "ko": "로컬 진단이 중지되었습니다. Existing 데이터가 정리 될 때까지 유지됩니다.",
    "es": "El diagnóstico local se detuvo. Los datos existentes se conservan hasta que lo despejen."
  },
  "暂无本地诊断数据。": {
    "zh-Hant": "暫無本地診斷資料。",
    "ko": "아직 현지 진단 자료 없음.",
    "es": "Todavía no hay datos de diagnóstico local."
  },
  "匿名诊断摘要已复制。": {
    "zh-Hant": "匿名診斷摘要已複製。",
    "ko": "익명 진단 요약 copied.",
    "es": "Resumen de diagnóstico anónimo copiado."
  },
  "匿名诊断 JSON 已导出。": {
    "zh-Hant": "匿名診斷 JSON 已匯出。",
    "ko": "익명 진단 JSON 수출.",
    "es": "Diagnóstico anónimo JSON exportado."
  },
  "当前账号的本地诊断数据已清除，其他数据没有受到影响。": {
    "zh-Hant": "當前賬號的本地診斷資料已清除，其他資料沒有受到影響。",
    "ko": "현재 계정의 로컬 진단은 명확했습니다. 다른 데이터는 영향을받지 않았습니다.",
    "es": "Los diagnósticos locales para la cuenta actual fueron aclarados. Otros datos no se vieron afectados."
  },
  "护福宝 HuFuBao · 福瑞评论区 AI 嘴替": {
    "zh-Hant": "護福寶 HuFuBao · 福瑞評論區 AI 嘴替",
    "ko": "HuFuBao · AI 대답 Copilot for Furry 커뮤니티",
    "es": "HuFuBao · AI Responder Copilot for Furry Communities"
  },
  "护福宝": {
    "zh-Hant": "護福寶",
    "ko": "프로모션",
    "es": "HuFubao"
  },
  "信息鉴真": {
    "zh-Hant": "資訊鑑真",
    "ko": "정보 검증",
    "es": "Verificación de información"
  },
  "你的福瑞评论区 AI 嘴替。复制评论，剩下的交给 AI —— 评论分析、黑话识别、图片识别、回复建议、连续上下文，让每一次回应都更从容。": {
    "zh-Hant": "你的福瑞評論區 AI 嘴替。複製評論，剩下的交給 AI —— 評論分析、黑話識別、圖片識別、回覆建議、連續上下文，讓每一次回應都更從容。",
    "ko": "당신의 AI 대답 furry 공동체를 위한 copilot. 코멘트를 붙여 AI 분석 의도, slang, 이미지, 응답 옵션 및 지속적인 컨텍스트를 제공합니다.",
    "es": "Su respuesta de AI copiloto para comunidades furtivas. Pruebe un comentario y deje que AI analice la intención, slang, imágenes, opciones de respuesta y contexto en curso."
  },
  "清空上下文": {
    "zh-Hant": "清空上下文",
    "ko": "명확한 맥락",
    "es": "Clear context"
  },
  "清空上下文": {
    "zh-Hant": "清空上下文",
    "ko": "컨텍스트 지우기",
    "es": "Borrar contexto"
  },
  "仅图片": {
    "zh-Hant": "僅圖片",
    "ko": "이미지만",
    "es": "Solo imagen"
  },
  "Pro · 无限": {
    "zh-Hant": "Pro · 無限",
    "ko": "Pro · 무제한",
    "es": "Pro · Ilimitado"
  },
  "待配置": {
    "zh-Hant": "待設定",
    "ko": "설정 필요",
    "es": "Configuración pendiente"
  },
  "请输入对方评论": {
    "zh-Hant": "請輸入對方評論",
    "ko": "다른 사람의 의견을 입력하십시오.",
    "es": "Escriba el comentario de la otra persona"
  },
  "把对方的评论粘贴到这里，例如：兽圈都是变态……": {
    "zh-Hant": "把對方的評論貼上到這裡，例如：獸圈都是變態……",
    "ko": "다른 사람의 의견 여기에 붙여 넣기 ...",
    "es": "Pruebe el comentario de la otra persona aquí..."
  },
  "上传图片": {
    "zh-Hant": "上傳圖片",
    "ko": "본문 바로가기",
    "es": "Subir imagen"
  },
  "（点击或拖拽到这里）": {
    "zh-Hant": "（點選或拖拽到這裡）",
    "ko": "( 여기를 클릭하거나 드래그)",
    "es": "(Haga clic o arrastre aquí)"
  },
  "支持表情包、截图、评论截图，AI 会一起识别分析": {
    "zh-Hant": "支援表情包、截圖、評論截圖，AI 會一起識別分析",
    "ko": "지원 memes 및 스크린 샷; AI는 함께 분석",
    "es": "Soporta memes y capturas de pantalla; AI los analiza juntos"
  },
  "预览": {
    "zh-Hant": "預覽",
    "ko": "다운로드",
    "es": "Vista previa"
  },
  "移除图片": {
    "zh-Hant": "移除圖片",
    "ko": "이미지 제거",
    "es": "Quitar la imagen"
  },
  "回复语气": {
    "zh-Hant": "回覆語氣",
    "ko": "댓글 tone",
    "es": "Responder tone"
  },
  "和解": {
    "zh-Hant": "和解",
    "ko": "관련 상품",
    "es": "Reconcile"
  },
  "主动示好，化解矛盾": {
    "zh-Hant": "主動示好，化解矛盾",
    "ko": "연락처 및 연락처",
    "es": "Alcanza y desactiva la tensión"
  },
  "礼貌": {
    "zh-Hant": "禮貌",
    "ko": "제품 정보",
    "es": "Polités"
  },
  "客气得体，给彼此留面子": {
    "zh-Hant": "客氣得體，給彼此留面子",
    "ko": "관할 및 고려사항",
    "es": "Courteous and considerte"
  },
  "理性": {
    "zh-Hant": "理性",
    "ko": "이름 *",
    "es": "Razones"
  },
  "就事论事，冷静讲道理": {
    "zh-Hant": "就事論事，冷靜講道理",
    "ko": "자주 묻는 질문",
    "es": "Mantener la calma y centrarse en el tema"
  },
  "幽默": {
    "zh-Hant": "幽默",
    "ko": "뚱 베어",
    "es": "Humor"
  },
  "轻松调侃，一笑而过": {
    "zh-Hant": "輕鬆調侃，一笑而過",
    "ko": "그것 light 와 playful humor",
    "es": "Mantenlo claro con humor lúdico"
  },
  "阴阳": {
    "zh-Hant": "陰陽",
    "ko": "사이트맵",
    "es": "Sarcastic"
  },
  "绵里藏针，阴阳怪气": {
    "zh-Hant": "綿裡藏針，陰陽怪氣",
    "ko": "표면에 Polite는, underneath를 지적했습니다",
    "es": "Polités en la superficie, apuntado debajo"
  },
  "毒舌": {
    "zh-Hant": "毒舌",
    "ko": "주요 특징",
    "es": "Sharp"
  },
  "犀利反击，一针见血": {
    "zh-Hant": "犀利反擊，一針見血",
    "ko": "날카로운, 직접 복귀",
    "es": "Entrega un regreso directo y agudo"
  },
  "火力全开": {
    "zh-Hant": "火力全開",
    "ko": "공급 능력",
    "es": "Fuerza total"
  },
  "火力拉满，绝不退让": {
    "zh-Hant": "火力拉滿，絕不退讓",
    "ko": "최대 강렬, 아래로 역행 없음",
    "es": "Intensidad máxima, sin retroceso"
  },
  "当前调用模型：Claude": {
    "zh-Hant": "當前呼叫模型：Claude",
    "ko": "현재 모형: Claude",
    "es": "Modelo actual: Claude"
  },
  "弱 · 温和": {
    "zh-Hant": "弱 · 溫和",
    "ko": "밀드 · 젠틀",
    "es": "Mild · Gentle"
  },
  "火力 · 强": {
    "zh-Hant": "火力 · 強",
    "ko": "강렬 · 강한",
    "es": "Intensidad · Fuerte"
  },
  "生成建议": {
    "zh-Hant": "生成建議",
    "ko": "회사 소개",
    "es": "Generar sugerencias"
  },
  "粘贴对方的评论（或截图、表情包），选择回复语气，点击「生成建议」": {
    "zh-Hant": "貼上對方的評論（或截圖、表情包），選擇回覆語氣，點選「生成建議」",
    "ko": "댓글, 스크린 샷 또는 meme를 붙여 넣으십시오. 톤을 선택하십시오. \"Generate 제안\"을 선택하십시오.",
    "es": "Pruebe un comentario, captura de pantalla o meme; elija un tono; luego seleccione “Sugerencias de Generación”."
  },
  "护福宝会帮你识别评论意图、看懂黑话、判断是否值得回复，并草拟一段推荐回复。": {
    "zh-Hant": "護福寶會幫你識別評論意圖、看懂黑話、判斷是否值得回覆，並草擬一段推薦回覆。",
    "ko": "HuFuBao는 intent와 slang을 식별하고, 응답이 가치있는지 여부를 평가하고 권장되는 응답을 초안합니다.",
    "es": "HuFuBao identifica la intención y slang, evalúa si una respuesta vale la pena, y redacta una respuesta recomendada."
  },
  "需要先登录": {
    "zh-Hant": "需要先登入",
    "ko": "자주 묻는 질문",
    "es": "Inscripción necesaria"
  },
  "护福宝需要使用你的霜蓝账号，登录后即可免费使用。": {
    "zh-Hant": "護福寶需要使用你的霜藍賬號，登入後即可免費使用。",
    "ko": "HuFuBao는 Sunland 계정을 사용하고 서명 후 무료입니다.",
    "es": "HuFuBao utiliza su cuenta de Sunland y es libre después de registrarse."
  },
  "前往登录": {
    "zh-Hant": "前往登入",
    "ko": "로그인",
    "es": "Entra."
  },
  "清空上下文？": {
    "zh-Hant": "清空上下文？",
    "ko": "명확한 상황에?",
    "es": "¿Contexto claro?"
  },
  "清空后将结束当前这段对话，下一次生成会重新开始，不再延续之前的评论。": {
    "zh-Hant": "清空後將結束當前這段對話，下一次生成會重新開始，不再延續之前的評論。",
    "ko": "이 대화를 종료합니다. 다음 세대는 이전 의견없이 신선한 시작.",
    "es": "Limpiar termina esta conversación. La próxima generación comienza fresca sin comentarios previos."
  },
  "确认清空": {
    "zh-Hant": "確認清空",
    "ko": "이름 *",
    "es": "Despejado"
  },
  "建议回复": {
    "zh-Hant": "建議回覆",
    "ko": "자주 묻는 질문",
    "es": "Respuesta recomendada"
  },
  "建议忽略": {
    "zh-Hant": "建議忽略",
    "ko": "권장 사항",
    "es": "Ignoro recomendado"
  },
  "建议拉黑": {
    "zh-Hant": "建議拉黑",
    "ko": "블록 권장",
    "es": "Bloque recomendado"
  },
  "建议举报": {
    "zh-Hant": "建議舉報",
    "ko": "자주 묻는 질문",
    "es": "Informe recomendado"
  },
  "无需处理": {
    "zh-Hant": "無需處理",
    "ko": "자주 묻는 질문",
    "es": "No se necesitan medidas"
  },
  "仅支持图片": {
    "zh-Hant": "僅支援圖片",
    "ko": "이미지 만",
    "es": "Imágenes sólo"
  },
  "图片读取失败": {
    "zh-Hant": "圖片讀取失敗",
    "ko": "이미지를 읽을 수 없음",
    "es": "Incapaz de leer la imagen"
  },
  "图片太大了（上限 15MB）": {
    "zh-Hant": "圖片太大了（上限 15MB）",
    "ko": "이미지는 너무 크다 (15 MB 제한)",
    "es": "La imagen es demasiado grande (15 MB límite)"
  },
  "图片处理失败": {
    "zh-Hant": "圖片處理失敗",
    "ko": "이미지를 처리 할 수 없습니다",
    "es": "Incapaz de procesar la imagen"
  },
  "仅图片": {
    "zh-Hant": "僅圖片",
    "ko": "XVideos️ 이미지 만",
    "es": "Imagen sólo"
  },
  "评论分析": {
    "zh-Hant": "評論分析",
    "ko": "댓글 분석",
    "es": "Análisis de comentarios"
  },
  "攻击等级": {
    "zh-Hant": "攻擊等級",
    "ko": "공격 수준",
    "es": "Nivel de ataque"
  },
  "未检测到明显攻击类型": {
    "zh-Hant": "未檢測到明顯攻擊型別",
    "ko": "검출되는 명확한 공격 유형 없음",
    "es": "No se detecta ningún tipo de ataque claro"
  },
  "建议": {
    "zh-Hant": "建議",
    "ko": "Recommend",
    "es": "Recomendación"
  },
  "推荐回复": {
    "zh-Hant": "推薦回覆",
    "ko": "자주 묻는 질문",
    "es": "Respuesta recomendada"
  },
  "复制回复": {
    "zh-Hant": "複製回覆",
    "ko": "복사 응답",
    "es": "Respuesta"
  },
  "已复制": {
    "zh-Hant": "已複製",
    "ko": "뚱 베어",
    "es": "Copiado"
  },
  "复制失败，请手动选择文本": {
    "zh-Hant": "複製失敗，請手動選擇文字",
    "ko": "복사 실패. 텍스트를 수동으로 선택합니다.",
    "es": "La copia falló. Seleccione el texto manualmente."
  },
  "建议不要回复。": {
    "zh-Hant": "建議不要回復。",
    "ko": "우리는 대답하지 않습니다.",
    "es": "Recomendamos no responder."
  },
  "继续回应没有意义，留给它一个安静的角落即可。": {
    "zh-Hant": "繼續回應沒有意義，留給它一個安靜的角落即可。",
    "ko": "Continuing은 도움이되지 않습니다. 혼자 떠나는 것이 좋습니다.",
    "es": "Es improbable que se siga ayudando; es mejor dejarlo solo."
  },
  "无限": {
    "zh-Hant": "無限",
    "ko": "·",
    "es": "Unlimited"
  },
  "待配置": {
    "zh-Hant": "待配置",
    "ko": "설정하지 않음",
    "es": "No está configurado"
  },
  "额度获取失败": {
    "zh-Hant": "額度獲取失敗",
    "ko": "할당량을 적재할 수 없음",
    "es": "Incapaz de cargar cuota"
  },
  "分析中…": {
    "zh-Hant": "分析中…",
    "ko": "분석 ...",
    "es": "Analizando..."
  },
  "请输入对方评论，或上传一张图片": {
    "zh-Hant": "請輸入對方評論，或上傳一張圖片",
    "ko": "댓글을 입력하거나 이미지를 업로드",
    "es": "Escriba un comentario o suba una imagen"
  },
  "对话较长，已自动开启新一段上下文，更早的内容不再延续": {
    "zh-Hant": "對話較長，已自動開啟新一段上下文，更早的內容不再延續",
    "ko": "이 대화는 긴, 그래서 새로운 맥락은 자동으로 시작. Earlier 내용은 더 이상 앞으로 수행되지 않습니다.",
    "es": "Esta conversación fue larga, así que un nuevo contexto comenzó automáticamente. El contenido anterior ya no se lleva adelante."
  },
  "今日免费额度已用完，请明天再来。": {
    "zh-Hant": "今日免費額度已用完，請明天再來。",
    "ko": "오늘의 무료 할당량은 사용됩니다. 자주 묻는 질문",
    "es": "La cuota gratuita de hoy se utiliza. Por favor, vuelve mañana."
  },
  "今日剩余 0 次": {
    "zh-Hant": "今日剩餘 0 次",
    "ko": "0 오늘 왼쪽 사용",
    "es": "0 usos dejados hoy"
  },
  "AI 服务尚未配置，请稍后再试": {
    "zh-Hant": "AI 服務尚未配置，請稍後再試",
    "ko": "AI 서비스는 아직 구성되지 않습니다. 나중에 다시 시도하십시오.",
    "es": "El servicio AI aún no está configurado. Por favor, intente de nuevo más tarde."
  },
  "生成失败，请稍后再试": {
    "zh-Hant": "生成失敗，請稍後再試",
    "ko": "생성 실패. 나중에 다시 시도하십시오.",
    "es": "La generación falló. Por favor, intente de nuevo más tarde."
  },
  "网络异常，请稍后再试": {
    "zh-Hant": "網路異常，請稍後再試",
    "ko": "네트워크 오류. 나중에 다시 시도하십시오.",
    "es": "Error de red. Por favor, intente de nuevo más tarde."
  },
  "当前还没有上下文可清空": {
    "zh-Hant": "當前還沒有上下文可清空",
    "ko": "아직 명확하지 않은 상황",
    "es": "No hay contexto que aclarar aún"
  },
  "清空失败，请稍后再试": {
    "zh-Hant": "清空失敗，請稍後再試",
    "ko": "명확한 맥락. 나중에 다시 시도하십시오.",
    "es": "Incapaz de aclarar el contexto. Por favor, intente de nuevo más tarde."
  },
  "已清空上下文，开始新的对话": {
    "zh-Hant": "已清空上下文，開始新的對話",
    "ko": "명확한 Context. 새로운 대화가 시작됩니다.",
    "es": "Contexto aclarado. Comenzará una nueva conversación."
  },
  "捐赠支持 - 霜蓝": {
    "zh-Hant": "捐贈支援 - 霜藍",
    "ko": "지원 - Frost",
    "es": "Apoyo - Frost"
  },
  "感谢你的支持！": {
    "zh-Hant": "感謝你的支援！",
    "ko": "감사합니다!",
    "es": "Gracias por su apoyo! "
  },
  "感谢你的支持！": {
    "zh-Hant": "感謝你的支援！",
    "ko": "감사합니다!",
    "es": "¡Gracias por su apoyo!"
  },
  "如果你喜欢本站内容，可以选择一个方式支持我：": {
    "zh-Hant": "如果你喜歡本站內容，可以選擇一個方式支援我：",
    "ko": "이 사이트를 즐길 경우, 내 일을 지원하는 방법을 선택:",
    "es": "Si usted disfruta de este sitio, elija una manera de apoyar mi trabajo:"
  },
  "请你喝杯咖啡": {
    "zh-Hant": "請你喝杯咖啡",
    "ko": "커피를 구입",
    "es": "Cómprame un café"
  },
  "请你吃顿饭": {
    "zh-Hant": "請你吃頓飯",
    "ko": "식사 구매",
    "es": "Cómprame una comida."
  },
  "狠狠支持一下": {
    "zh-Hant": "狠狠支援一下",
    "ko": "큰 지원",
    "es": "Gran apoyo"
  },
  "选择档位后，扫码支付即可～": {
    "zh-Hant": "選擇檔位後，掃碼支付即可～",
    "ko": "계층을 선택, 다음 지불을 스캔.",
    "es": "Elige un nivel, luego escanea para pagar."
  },
  "微信支付": {
    "zh-Hant": "微信支付",
    "ko": "WeChat 결제",
    "es": "Nosotros pagamos"
  },
  "支付宝": {
    "zh-Hant": "支付寶",
    "ko": "알리페이",
    "es": "Alipay"
  },
  "粉丝鸣谢榜": {
    "zh-Hant": "粉絲鳴謝榜",
    "ko": "회사 소개",
    "es": "Junta de Apoyo"
  },
  "感谢每一位支持霜蓝的朋友（按时间倒序）": {
    "zh-Hant": "感謝每一位支援霜藍的朋友（按時間倒序）",
    "ko": "Frost를 지원하는 모두에게 감사하십시오 (첫째로 새로운)",
    "es": "Gracias a todos los que apoyan a Frost (no menor primero)"
  },
  "加载更多": {
    "zh-Hant": "載入更多",
    "ko": "더 보기",
    "es": "Carga más"
  },
  "留下你的支持留言": {
    "zh-Hant": "留下你的支援留言",
    "ko": "➢ 메시지",
    "es": "Deja un mensaje"
  },
  "你的昵称（可留空）": {
    "zh-Hant": "你的暱稱（可留空）",
    "ko": "별명 (옵션)",
    "es": "Tu apodo (opcional)"
  },
  "想对霜蓝说的话（可选）": {
    "zh-Hant": "想對霜藍說的話（可選）",
    "ko": "Frost (선택)에 메시지",
    "es": "Mensaje a Frost (opcional)"
  },
  "提交到鸣谢榜": {
    "zh-Hant": "提交到鳴謝榜",
    "ko": "본문 바로가기",
    "es": "Presentar a la Junta"
  },
  "提交后会显示在榜单中": {
    "zh-Hant": "提交後會顯示在榜單中",
    "ko": "당신의 메시지는 널에 나타날 것입니다",
    "es": "Su mensaje aparecerá en el tablero"
  },
  "暂无鸣谢记录，期待你的第一份支持": {
    "zh-Hant": "暫無鳴謝記錄，期待你的第一份支援",
    "ko": "아직지지 않는 메시지가 없습니다.",
    "es": "Aún no hay mensajes de apoyo – su podría ser el primero"
  },
  "感谢支持！": {
    "zh-Hant": "感謝支援！",
    "ko": "감사합니다!",
    "es": "¡Gracias por su apoyo!"
  },
  "刚刚": {
    "zh-Hant": "剛剛",
    "ko": "지금 시작",
    "es": "Ahora."
  },
  "请先登录再点赞": {
    "zh-Hant": "請先登入再點贊",
    "ko": "이 메시지처럼",
    "es": "Inicia sesión para gustar este mensaje"
  },
  "请先登录后再提交": {
    "zh-Hant": "請先登入後再提交",
    "ko": "자주 묻는 질문",
    "es": "Iniciar sesión antes de presentar"
  },
  "未获取到用户身份，请重新登录": {
    "zh-Hant": "未獲取到使用者身份，請重新登入",
    "ko": "정체성을 검증할 수 없습니다. 다시 로그인하십시오.",
    "es": "Incapaz de verificar su identidad. Por favor, ingrese de nuevo."
  },
  "请输入留言内容": {
    "zh-Hant": "請輸入留言內容",
    "ko": "자주 묻는 질문",
    "es": "Introduzca un mensaje"
  },
  "提交中...": {
    "zh-Hant": "提交中...",
    "ko": "제출 ...",
    "es": "Presentando..."
  },
  "提交失败，请稍后再试": {
    "zh-Hant": "提交失敗，請稍後再試",
    "ko": "제출 실패. 나중에 다시 시도하십시오.",
    "es": "La comunicación falló. Por favor, intente de nuevo más tarde."
  },
  "已提交，感谢你的支持！": {
    "zh-Hant": "已提交，感謝你的支援！",
    "ko": "감사합니다!",
    "es": "¡Gracias por tu apoyo!"
  },
  "当前金额：¥10": {
    "zh-Hant": "當前金額：¥10",
    "ko": "금액: ¥10",
    "es": "Cantidad: 10 yenes"
  },
  "当前金额：¥20": {
    "zh-Hant": "當前金額：¥20",
    "ko": "금액: ¥20",
    "es": "Cantidad: 20 yenes"
  },
  "当前金额：¥50": {
    "zh-Hant": "當前金額：¥50",
    "ko": "금액: 50엔",
    "es": "Cantidad: 50 yenes"
  },
  "已选择：咖啡档位，感谢你的温柔支持～": {
    "zh-Hant": "已選擇：咖啡檔位，感謝你的溫柔支援～",
    "ko": "커피 티어 선택 - 당신의 친절한 지원을 위해 당신을 감사하십시오!",
    "es": "Tier de café seleccionado, gracias por su amable apoyo!"
  },
  "已选择：吃饭档位，今天加个鸡腿！": {
    "zh-Hant": "已選擇：吃飯檔位，今天加個雞腿！",
    "ko": "신성한 식사 계층 선택 - 저녁 식사는 오늘 업그레이드를 가져옵니다!",
    "es": "Calentador de comida seleccionado, ¡el comedor obtiene una actualización hoy!"
  },
  "已选择：狠狠爱我档位，真的太感动了！": {
    "zh-Hant": "已選擇：狠狠愛我檔位，真的太感動了！",
    "ko": "큰 지원 계층 선택-나는 정말 감동!",
    "es": "Gran nivel de soporte seleccionado - Estoy realmente emocionado!"
  },
  "天气待临近活动时更新": {
    "zh-Hant": "天氣待臨近活動時更新",
    "ko": "이벤트에 더 가까이",
    "es": "El tiempo actualiza más cerca del evento"
  },
  "天气": {
    "zh-Hant": "天氣",
    "ko": "날씨 예보",
    "es": "El tiempo"
  },
  "地点待公布": {
    "zh-Hant": "地點待公佈",
    "ko": "공지사항",
    "es": "Lugar a anunciar"
  },
  "活动封面": {
    "zh-Hant": "活動封面",
    "ko": "이벤트 커버",
    "es": "Cubierta del evento"
  },
  "活动详情": {
    "zh-Hant": "活動詳情",
    "ko": "이벤트 정보",
    "es": "Detalles del evento"
  },
  "携程住宿": {
    "zh-Hant": "攜程住宿",
    "ko": "Trip.com 숙박",
    "es": "Trip.com se queda"
  },
  "美团住宿": {
    "zh-Hant": "美團住宿",
    "ko": "Meituan 숙박",
    "es": "Meituan stays"
  },
  "正在获取兽聚活动…": {
    "zh-Hant": "正在獲取獸聚活動…",
    "ko": "fur...",
    "es": "Cargando eventos furtivos..."
  },
  "兽聚信息暂时获取失败，请稍后再试": {
    "zh-Hant": "獸聚資訊暫時獲取失敗，請稍後再試",
    "ko": "지금 furry 이벤트를로드 할 수 없습니다. 나중에 다시 시도하십시오.",
    "es": "No se puede cargar eventos furtivos ahora mismo. Por favor, intente de nuevo más tarde."
  },
  "没有找到相关兽聚活动": {
    "zh-Hant": "沒有找到相關獸聚活動",
    "ko": "자주 묻는 질문",
    "es": "No hay eventos de furia encontrados"
  },
  "相关兽聚活动": {
    "zh-Hant": "相關獸聚活動",
    "ko": "자주 묻는 질문",
    "es": "Eventos relacionados de furia"
  },
  "场 · 横向滑动查看更多": {
    "zh-Hant": "場 · 橫向滑動檢視更多",
    "ko": "이벤트 · Swipe 보도",
    "es": "eventos · Pasillos giratorios para más"
  },
  "重新定义智能交互": {
    "zh-Hant": "重新定義智慧互動",
    "ko": "Redefining 지능형 상호 작용",
    "es": "Redefinir la interacción inteligente"
  },
  "霜蓝 AI — 智能对话助手": {
    "zh-Hant": "霜藍 AI — 智慧對話助理",
    "ko": "Sunland AI — AI 대화 도우미",
    "es": "Sunland AI — Asistente de chat con IA"
  },
  "深度集成先进大语言模型，为每位用户带来流畅、智能、有温度的对话体验": {
    "zh-Hant": "深度整合先進大語言模型，為每位使用者帶來流暢、智慧、有溫度的對話體驗",
    "ko": "고급 LLM과 깊은 통합하여 유체, 지능형 및 모든 사람들에게 따뜻한 대화를 전달합니다.",
    "es": "Profundamente integrado con LLMs avanzadas para ofrecer conversaciones fluidas, inteligentes y cálidas para todos"
  },
  "立即下载": {
    "zh-Hant": "立即下載",
    "ko": "지금 다운로드",
    "es": "Descargar ahora"
  },
  "探索更多": {
    "zh-Hant": "探索更多",
    "ko": "더 알아보기",
    "es": "Explore más"
  },
  "核心能力": {
    "zh-Hant": "核心能力",
    "ko": "핵심 기능",
    "es": "Capacidades básicas"
  },
  "不止于对话": {
    "zh-Hant": "不止於對話",
    "ko": "대화하기",
    "es": "Más allá de la conversación"
  },
  "融合前沿 AI 技术，打造全方位智能助手": {
    "zh-Hant": "融合前沿 AI 技術，打造全方位智慧助手",
    "ko": "최첨단 AI를 all-around 지능형 조수에 결합",
    "es": "Combinando la IA de vanguardia en un asistente inteligente"
  },
  "智能对话": {
    "zh-Hant": "智慧對話",
    "ko": "Smart 대화",
    "es": "Diálogo inteligente"
  },
  "理解上下文，感知情绪，像真人一样自然交流": {
    "zh-Hant": "理解上下文，感知情緒，像真人一樣自然交流",
    "ko": "자연의 대화에 대한 맥락과 감정",
    "es": "Comprende el contexto y la emoción para la conversación natural"
  },
  "多轮深度对话": {
    "zh-Hant": "多輪深度對話",
    "ko": "멀티턴 딥 대화",
    "es": "Diálogo profundo de giro múltiple"
  },
  "极速响应": {
    "zh-Hant": "極速響應",
    "ko": "번개 빠른",
    "es": "Rayo rápido"
  },
  "流式输出，毫秒级首字延迟，沟通零等待": {
    "zh-Hant": "流式輸出，毫秒級首字延遲，溝通零等待",
    "ko": "sub-second를 가진 출력을 첫번째로 달성하십시오",
    "es": "Streaming output with subsecond first-token latency"
  },
  "< 500ms 首字延迟": {
    "zh-Hant": "< 500ms 首字延遲",
    "ko": "< 500ms 첫 번째 직장 대기 시간",
    "es": "* 500ms de latencia de primera token"
  },
  "深度创作": {
    "zh-Hant": "深度創作",
    "ko": "딥 생성",
    "es": "Creación profunda"
  },
  "从文案撰写到创意发散，激发无限灵感": {
    "zh-Hant": "從文案撰寫到創意發散，激發無限靈感",
    "ko": "copywriting에서 Brainstorming까지, 무제한 영감 잠금 해제",
    "es": "De la escritura a la creación de cerebros, desbloquear inspiración ilimitada"
  },
  "全场景创作辅助": {
    "zh-Hant": "全場景創作輔助",
    "ko": "모든 시나리오에 대한 크리에이티브 지원",
    "es": "Apoyo creativo para cada escenario"
  },
  "编程助手": {
    "zh-Hant": "程式設計助手",
    "ko": "Coding 조수",
    "es": "Asistente de codificación"
  },
  "代码生成、调试、解释，开发效率倍增": {
    "zh-Hant": "程式碼生成、除錯、解釋，開發效率倍增",
    "ko": "생성, 디버그 및 생산성 향상을 위한 코드 설명",
    "es": "Generar, depurar y explicar código para aumentar la productividad"
  },
  "多语言代码支持": {
    "zh-Hant": "多語言程式碼支援",
    "ko": "Multi-language 코드 지원",
    "es": "Soporte de código multilingüe"
  },
  "交互演示": {
    "zh-Hant": "互動演示",
    "ko": "라이브 데모",
    "es": "Demo en vivo"
  },
  "真实的对话体验": {
    "zh-Hant": "真實的對話體驗",
    "ko": "실시간 대화 경험",
    "es": "Experiencia de conversación real"
  },
  "沉浸式交互，让每一次对话都充满期待": {
    "zh-Hant": "沉浸式互動，讓每一次對話都充滿期待",
    "ko": "모든 대화를 만드는 Immersive 상호 작용",
    "es": "Interacción inmersiva que hace que cada conversación sea atractiva"
  },
  "在线": {
    "zh-Hant": "線上",
    "ko": "- 한국어",
    "es": "Online"
  },
  "你好，霜蓝！你能帮我写一段关于科技未来的文案吗？": {
    "zh-Hant": "你好，霜藍！你能幫我寫一段關於科技未來的文案嗎？",
    "ko": "안녕, 서리! 기술의 미래에 대해 뭔가를 쓸 수 있습니까?",
    "es": "¡Hola, Frost! ¿Puedes ayudarme a escribir algo sobre el futuro de la tecnología?"
  },
  "输入消息...": {
    "zh-Hant": "輸入訊息...",
    "ko": "이름 *",
    "es": "Escribe un mensaje..."
  },
  "下载": {
    "zh-Hant": "下載",
    "ko": "다운로드",
    "es": "Descargar"
  },
  "获取霜蓝 AI": {
    "zh-Hant": "取得霜藍 AI",
    "ko": "Sunland AI 받기",
    "es": "Obtener Sunland AI"
  },
  "当然可以！当硅基智慧与碳基思维交织，未来的科技不再是冰冷的工具，而是懂你、伴你、成就你的伙伴。": {
    "zh-Hant": "當然可以！當矽基智慧與碳基思維交織，未來的科技不再是冰冷的工具，而是懂你、伴你、成就你的夥伴。",
    "ko": "물론이죠! 실리콘의 지능과 인간의 사고가 만날 때, 미래의 기술은 차가운 도구를 넘어 당신을 이해하고 함께하며 성장을 돕는 동반자가 됩니다.",
    "es": "¡Claro! Cuando la inteligencia del silicio se une al pensamiento humano, la tecnología del futuro deja de ser una herramienta fría y se convierte en una compañera que te entiende, te acompaña y te ayuda a crecer."
  },
  "开启你的智能对话之旅": {
    "zh-Hant": "開啟你的智慧對話之旅",
    "ko": "지능형 대화 여행을 시작",
    "es": "Comience su viaje de conversación inteligente"
  },
  "Android 与 iOS 下载": {
    "zh-Hant": "Android 與 iOS 下載",
    "ko": "Android 및 iOS 다운로드",
    "es": "Descargas para Android e iOS"
  },
  "Android 7.0+；iOS 提供未签名 IPA，需自行签名。数据保留取决于签名与安装方式，备份前不要卸载旧版。": {
    "zh-Hant": "Android 7.0+；iOS 提供未簽署 IPA，需自行簽署。資料保留取決於簽署與安裝方式，備份前請勿解除安裝舊版。",
    "ko": "Android 7.0 이상. iOS는 직접 서명이 필요한 미서명 IPA를 제공합니다. 데이터 보존 여부는 서명 및 설치 방식에 따라 달라집니다. 백업하기 전에 이전 버전을 삭제하지 마세요.",
    "es": "Android 7.0+; iOS ofrece un IPA sin firmar que debes firmar por tu cuenta. La conservación de datos depende de la firma y del método de instalación. No desinstales la versión anterior antes de hacer una copia de seguridad."
  },
  "Android 7.0+；iOS IPA 适用于已注册测试设备或自行签名安装": {
    "zh-Hant": "Android 7.0+；iOS IPA 適用於已註冊測試裝置或自行重新簽署安裝",
    "ko": "Android 7.0 이상. iOS IPA는 등록된 테스트 기기 또는 개인 재서명이 필요합니다",
    "es": "Android 7.0+; el IPA de iOS requiere un dispositivo de prueba registrado o una firma propia"
  },
  "Android APK · Apple IPA": {
    "zh-Hant": "Android APK · Apple IPA",
    "ko": "Android APK · Apple IPA",
    "es": "Android APK · Apple IPA"
  },
  "立即下载 Android APK": {
    "zh-Hant": "立即下載 Android APK",
    "ko": "Android APK 다운로드",
    "es": "Descargar APK de Android"
  },
  "立即下载 Apple IPA": {
    "zh-Hant": "立即下載 Apple IPA",
    "ko": "Apple IPA 다운로드",
    "es": "Descargar IPA de Apple"
  },
  "观看 IPA 安装教程": {
    "zh-Hant": "觀看 IPA 安裝教學",
    "ko": "IPA 설치 가이드 보기",
    "es": "Ver la guía de instalación de IPA"
  },
  "直链下载": {
    "zh-Hant": "直鏈下載",
    "ko": "연락처",
    "es": "Enlace directo"
  },
  "安全可信": {
    "zh-Hant": "安全可信",
    "ko": "안전 & 신뢰",
    "es": "Seguro"
  },
  "持续更新": {
    "zh-Hant": "持續更新",
    "ko": "연속 업데이트",
    "es": "Actualizaciones continuas"
  },
  "许可协议": {
    "zh-Hant": "許可協議",
    "ko": "서비스 약관",
    "es": "Términos de servicio"
  },
  "霜蓝 AI 隐私政策": {
    "zh-Hant": "霜藍 AI 隱私政策",
    "ko": "Sunland AI 개인정보 처리방침",
    "es": "Política de privacidad de Sunland AI"
  },
  "最后更新：2026-07-25": {
    "zh-Hant": "最後更新：2026-07-25",
    "ko": "마지막 업데이트: 칠월 25, 2026",
    "es": "Última actualización: 25 de julio de 2026"
  },
  "我们非常重视您的隐私与数据安全，请在使用前仔细阅读本政策。": {
    "zh-Hant": "我們非常重視您的隱私與資料安全，請在使用前仔細閱讀本政策。",
    "ko": "개인 정보 보호 및 데이터 보안을 심각하게 유지하십시오. 이용하기 전에 본 정책을 주의해 주십시오.",
    "es": "Tomamos su privacidad y seguridad de datos en serio. Por favor lea esta política cuidadosamente antes de usar el servicio."
  },
  "一、我们如何收集信息": {
    "zh-Hant": "一、我們如何收集資訊",
    "ko": "1. 우리가 수집하는 정보",
    "es": "1. Información que recopilamos"
  },
  "我们可能通过以下方式收集信息：": {
    "zh-Hant": "我們可能透過以下方式收集資訊：",
    "ko": "우리는 뒤에 오는 방법에 있는 정보를 수집할지도 모릅니다:",
    "es": "Podemos recopilar información de las siguientes maneras:"
  },
  "1. 您主动提供的信息：": {
    "zh-Hant": "1. 您主動提供的資訊：",
    "ko": "1. 당신이 제공하는 정보:",
    "es": "1. Información que usted proporciona:"
  },
  "包括您在使用服务时输入的内容（如对话文本）、邮箱等登录信息。": {
    "zh-Hant": "包括您在使用服務時輸入的內容（如對話文字）、郵箱等登入資訊。",
    "ko": "이 콘텐츠는 채팅 텍스트와 같은 서비스를 사용하면서 입력하고 이메일 주소와 같은 로그인 정보를 포함합니다.",
    "es": "Esto incluye el contenido que ingresa mientras utiliza el servicio, como el texto de chat, y la información de inicio de sesión, como su dirección de correo electrónico."
  },
  "2. 自动收集的信息：": {
    "zh-Hant": "2. 自動收集的資訊：",
    "ko": "2. 수집된 정보:",
    "es": "2. Información recopilada automáticamente:"
  },
  "包括设备信息（设备型号、操作系统）、浏览器信息、IP地址、访问日志等。": {
    "zh-Hant": "包括裝置資訊（裝置型號、作業系統）、瀏覽器資訊、IP地址、訪問日誌等。",
    "ko": "장치 모델, 운영 체제, 브라우저 정보, IP 주소 및 액세스 로그가 포함될 수 있습니다.",
    "es": "Esto puede incluir el modelo de dispositivo, sistema operativo, información del navegador, dirección IP y registros de acceso."
  },
  "3. 第三方提供的信息：": {
    "zh-Hant": "3. 第三方提供的資訊：",
    "ko": "3. 제3자에 의해 제공되는 정보:",
    "es": "3. Información proporcionada por terceros:"
  },
  "当您使用第三方服务（如人工智能模型接口）时，相关数据可能由第三方处理。": {
    "zh-Hant": "當您使用第三方服務（如人工智慧模型介面）時，相關資料可能由第三方處理。",
    "ko": "AI 모델 API와 같은 타사 서비스를 사용할 때 관련 데이터는 제3자에 의해 처리 될 수 있습니다.",
    "es": "Cuando utiliza servicios de terceros, como API modelo AI, los datos relacionados pueden ser procesados por esos terceros."
  },
  "二、我们如何使用信息": {
    "zh-Hant": "二、我們如何使用資訊",
    "ko": "2. 정보 사용 방법",
    "es": "2. Cómo utilizamos la información"
  },
  "我们收集的信息将用于：": {
    "zh-Hant": "我們收集的資訊將用於：",
    "ko": "우리는 수집 된 정보를 사용합니다 :",
    "es": "Utilizamos información recolectada para:"
  },
  "1. 提供、维护和优化服务体验": {
    "zh-Hant": "1. 提供、維護和最佳化服務體驗",
    "ko": "1. 서비스 제공, 유지 및 개선",
    "es": "1. Proporcionar, mantener y mejorar el servicio"
  },
  "2. 提升系统稳定性与安全性": {
    "zh-Hant": "2. 提升系統穩定性與安全性",
    "ko": "2. 시스템 안정성과 보안 향상",
    "es": "2. Mejorar la estabilidad y la seguridad del sistema"
  },
  "3. 防止滥用、欺诈或违法行为": {
    "zh-Hant": "3. 防止濫用、欺詐或違法行為",
    "ko": "3. 남용, 사기 및 불법 행위 방지",
    "es": "3. Prevención de abusos, fraudes y actividades ilícitas"
  },
  "4. 改进功能和服务质量": {
    "zh-Hant": "4. 改進功能和服務質量",
    "ko": "4. 특징과 서비스 품질을 개량하십시오",
    "es": "4. Mejorar las características y la calidad del servicio"
  },
  "说明：": {
    "zh-Hant": "說明：",
    "ko": "참고 :",
    "es": "Nota:"
  },
  "部分数据可能用于分析或优化服务表现。": {
    "zh-Hant": "部分資料可能用於分析或最佳化服務表現。",
    "ko": "일부 데이터는 서비스 성능을 분석하거나 최적화하는 데 사용될 수 있습니다.",
    "es": "Algunos datos pueden utilizarse para analizar o optimizar el rendimiento del servicio."
  },
  "三、本地诊断": {
    "zh-Hant": "三、本機診斷",
    "ko": "3. 로컬 진단",
    "es": "3. Diagnósticos locales"
  },
  "霜蓝 AI 的本地诊断默认关闭。只有在您主动开启后，才会在当前设备保存匿名的理解结果与性能分桶等聚合数据。": {
    "zh-Hant": "霜藍 AI 的本機診斷預設關閉。只有在您主動開啟後，才會在目前裝置儲存匿名的理解結果與效能分組等彙總資料。",
    "ko": "로컬 진단은 기본적으로 꺼집니다. 익명 집계 데이터, 이해 결과 및 성능 버킷과 같은, 당신이 그것을 활성화 한 후이 장치에 저장됩니다.",
    "es": "Los diagnósticos locales están apagados por defecto. Los datos agregados anónimos, como la comprensión de los resultados y los cubos de rendimiento, se almacenan en este dispositivo sólo después de habilitarlo."
  },
  "本地诊断不会自动上传，不包含聊天内容、姓名、用户教学知识或账号标识。您可以在设置页查看、导出或清除这些数据，也可以随时关闭诊断。": {
    "zh-Hant": "本機診斷不會自動上傳，不包含聊天內容、姓名、使用者教學知識或帳號識別碼。您可以在設定頁檢視、匯出或清除這些資料，也可以隨時關閉診斷。",
    "ko": "로컬 진단 데이터는 자동으로 업로드되지 않으며 대화 내용, 이름, 사용자가 가르친 지식 또는 계정 식별자를 포함하지 않습니다. 설정에서 데이터를 확인하거나 내보내거나 삭제할 수 있으며 언제든 진단을 끌 수 있습니다.",
    "es": "Los diagnósticos locales no se suben automáticamente ni incluyen conversaciones, nombres, conocimientos enseñados por el usuario ni identificadores de cuenta. Puede ver, exportar o borrar estos datos en Ajustes y desactivar los diagnósticos en cualquier momento."
  },
  "关闭诊断不会自动删除此前保存的本地聚合数据；如需删除，请在设置页另行使用“清除本地诊断数据”。本地数据仍可能被同源脚本或能够访问该设备存储的人读取。": {
    "zh-Hant": "關閉診斷不會自動刪除此前儲存的本地聚合資料；如需刪除，請在設定頁另行使用“清除本地診斷資料”。本地資料仍可能被同源指令碼或能夠訪問該裝置儲存的人讀取。",
    "ko": "Disabling 진단은 이전에 집계 데이터를 저장하지 않습니다. 제거하려면 설정에서 \"Clear Local Diagnostic data\"를 사용하십시오. 로컬 데이터는 여전히 같은 스크립트 또는 장치에 액세스 할 수 있습니다.",
    "es": "Desactivar el diagnóstico no elimina automáticamente los datos agregados almacenados previamente. Para eliminarlo, utilice “Clear datos de diagnóstico local” en Ajustes. Los datos locales pueden ser accesibles a los scripts del mismo origen o personas con acceso al almacenamiento del dispositivo."
  },
  "四、数据存储与安全": {
    "zh-Hant": "四、資料儲存與安全",
    "ko": "4. 데이터 저장 및 보안",
    "es": "4. Almacenamiento de datos y seguridad"
  },
  "1. 您的数据可能存储在云端服务器。": {
    "zh-Hant": "1. 您的資料可能儲存在雲端伺服器。",
    "ko": "1. 데이터는 클라우드 서버에 저장될 수 있습니다.",
    "es": "1. Sus datos pueden almacenarse en servidores de la nube."
  },
  "2. 我们会采取合理的安全措施保护数据，但无法保证绝对安全。": {
    "zh-Hant": "2. 我們會採取合理的安全措施保護資料，但無法保證絕對安全。",
    "ko": "2. 우리는 데이터를 보호하기 위해 합리적인 조치를 취하지만 절대 보안을 보장 할 수 없습니다.",
    "es": "2. Adoptamos medidas razonables para proteger los datos, pero no podemos garantizar la seguridad absoluta."
  },
  "3. 数据存储时间将根据业务需要和法律要求确定。": {
    "zh-Hant": "3. 資料儲存時間將根據業務需要和法律要求確定。",
    "ko": "3. 보유 기간은 가동 필요와 법적인 필요조건에 의해 결정됩니다.",
    "es": "3. Los períodos de retención se determinan por necesidades operacionales y requisitos jurídicos."
  },
  "五、第三方服务与数据传输": {
    "zh-Hant": "五、第三方服務與資料傳輸",
    "ko": "5. 제3자 서비스 및 데이터 전송",
    "es": "5. Servicios y Transferencias de Datos de terceros"
  },
  "本服务依赖第三方人工智能服务（如 DeepSeek API）。": {
    "zh-Hant": "本服務依賴第三方人工智慧服務（如 DeepSeek API）。",
    "ko": "서비스는 DeepSeek API와 같은 타사 AI 서비스에 의존합니다.",
    "es": "El servicio se basa en servicios de IA de terceros, como la API DeepSeek."
  },
  "您理解并同意：": {
    "zh-Hant": "您理解並同意：",
    "ko": "당신은 이해하고 동의한다 :",
    "es": "Usted entiende y acepta que:"
  },
  "1. 您的输入内容可能被发送至第三方用于生成结果": {
    "zh-Hant": "1. 您的輸入內容可能被髮送至第三方用於生成結果",
    "ko": "1. 입력은 결과를 생성하기 위하여 제3자에게 보내질지도 모릅니다",
    "es": "1. Su entrada puede ser enviada a terceros para generar resultados"
  },
  "2. 第三方可能依据其自身隐私政策处理数据": {
    "zh-Hant": "2. 第三方可能依據其自身隱私政策處理資料",
    "ko": "2. 제삼자는 자신의 개인 정보 보호 정책의 밑에 자료를 처리할지도 모릅니다",
    "es": "2. Los terceros pueden procesar datos bajo sus propias políticas de privacidad"
  },
  "3. 我们无法完全控制第三方的数据处理行为": {
    "zh-Hant": "3. 我們無法完全控制第三方的資料處理行為",
    "ko": "3. 우리는 제3자 데이터 처리 관행을 완전히 통제할 수 없습니다",
    "es": "3. No podemos controlar plenamente las prácticas de procesamiento de datos de terceros"
  },
  "重要提示：": {
    "zh-Hant": "重要提示：",
    "ko": "중요 :",
    "es": "Importante:"
  },
  "AI服务通常会记录交互数据用于优化模型或服务": {
    "zh-Hant": "AI服務通常會記錄互動資料用於最佳化模型或服務",
    "ko": "AI 서비스는 모델이나 서비스를 개선하기 위해 상호 작용 데이터를 기록할 수 있습니다.",
    "es": "Los servicios de inteligencia artificial pueden registrar datos de interacción para mejorar modelos o servicios."
  },
  "六、数据共享与披露": {
    "zh-Hant": "六、資料共享與披露",
    "ko": "6. 데이터 공유 및 공개",
    "es": "6. Compartir y divulgar datos"
  },
  "我们不会向第三方出售您的个人信息，但在以下情况下可能共享：": {
    "zh-Hant": "我們不會向第三方出售您的個人資訊，但在以下情況下可能共享：",
    "ko": "우리는 귀하의 개인 정보를 판매하지 않지만 다음 상황에서 공유 할 수 있습니다.",
    "es": "No vendemos su información personal, pero podemos compartirla en las siguientes circunstancias:"
  },
  "1. 法律法规要求或监管机关要求": {
    "zh-Hant": "1. 法律法規要求或監管機關要求",
    "ko": "1. 법 또는 규제에 의해 요구되는 경우",
    "es": "1. Cuando sea requerido por ley o reguladores"
  },
  "2. 为保障服务安全与正常运行": {
    "zh-Hant": "2. 為保障服務安全與正常執行",
    "ko": "2. 서비스 안전과 가동을 보호하기 위하여",
    "es": "2. Proteger la seguridad y operación de los servicios"
  },
  "3. 为防止违法或违规行为": {
    "zh-Hant": "3. 為防止違法或違規行為",
    "ko": "3. 불완전하거나 금지 행위를 방지하기 위하여",
    "es": "3. Impedir conducta ilícita o prohibida"
  },
  "七、您的权利": {
    "zh-Hant": "七、您的權利",
    "ko": "7. 귀하의 권리",
    "es": "7. Sus derechos"
  },
  "您有权：": {
    "zh-Hant": "您有權：",
    "ko": "당신은 할 수 있습니다:",
    "es": "Puede:"
  },
  "1. 查询我们收集的个人信息": {
    "zh-Hant": "1. 查詢我們收集的個人資訊",
    "ko": "1. 수집하는 개인 정보",
    "es": "1. Pregunta qué información personal recopilamos"
  },
  "2. 请求删除您的数据（在技术可行范围内）": {
    "zh-Hant": "2. 請求刪除您的資料（在技術可行範圍內）",
    "ko": "2. 기술적으로 feasible 당신의 자료의 요구 deletion",
    "es": "2. Solicitar la supresión de sus datos cuando sea técnicamente factible"
  },
  "3. 停止使用服务以终止数据处理": {
    "zh-Hant": "3. 停止使用服務以終止資料處理",
    "ko": "3. 더 가공하기 위하여 서비스를 사용하는 중지",
    "es": "3. Deje de utilizar el servicio para terminar el procesamiento ulterior"
  },
  "八、未成年人保护": {
    "zh-Hant": "八、未成年人保護",
    "ko": "8. 광부의 보호",
    "es": "8. Protección de menores"
  },
  "本服务不面向未满18周岁的未成年人提供，如您属于未成年人，请在监护人指导下使用。": {
    "zh-Hant": "本服務不面向未滿18週歲的未成年人提供，如您屬於未成年人，請在監護人指導下使用。",
    "ko": "서비스는 18세 미만의 분들을 대상으로 하지 않습니다. Minors는 보호자의 지도에서만 사용해야 합니다.",
    "es": "El servicio no está destinado a nadie menor de 18 años. Los menores deben utilizarlo sólo con la orientación de un tutor."
  },
  "九、政策更新": {
    "zh-Hant": "九、政策更新",
    "ko": "9. 정책 업데이트",
    "es": "9. Actualizaciones de políticas"
  },
  "我们可能会不定期更新本隐私政策，更新后继续使用即视为同意最新版本。": {
    "zh-Hant": "我們可能會不定期更新本隱私政策，更新後繼續使用即視為同意最新版本。",
    "ko": "우리는 수시로 이 정책을 새롭게 할 수 있습니다. 업데이트 후 서비스를 사용하려면 최신 버전을 수락합니다.",
    "es": "Podemos actualizar esta política de vez en cuando. Seguir utilizando el servicio después de una actualización significa que acepta la última versión."
  },
  "十、联系我们": {
    "zh-Hant": "十、聯絡我們",
    "ko": "10. 문의",
    "es": "10. Contáctenos"
  },
  "如您对本政策有任何疑问，可通过以下方式联系我们：": {
    "zh-Hant": "如您對本政策有任何疑問，可透過以下方式聯絡我們：",
    "ko": "이 정책에 대한 질문이있는 경우, 저희에게 연락하십시오 :",
    "es": "Si tiene preguntas sobre esta política, contáctenos en:"
  },
  "邮箱：support@sunland.dev": {
    "zh-Hant": "郵箱：support@sunland.dev",
    "ko": "이메일: support@sunland.dev",
    "es": "Correo electrónico: support@sunland.dev"
  },
  "若您不同意本政策，请停止使用本服务。": {
    "zh-Hant": "若您不同意本政策，請停止使用本服務。",
    "ko": "이 정책에 동의하지 않으면 서비스를 사용하지 마십시오.",
    "es": "Si no está de acuerdo con esta política, deje de usar el servicio."
  },
  "霜蓝 AI 许可协议": {
    "zh-Hant": "霜藍 AI 許可協議",
    "ko": "Sunland AI 서비스 약관",
    "es": "Condiciones del servicio de Sunland AI"
  },
  "霜蓝 AI 用户服务协议": {
    "zh-Hant": "霜藍 AI 使用者服務協議",
    "ko": "Sunland AI 서비스 약관",
    "es": "Condiciones del servicio de Sunland AI"
  },
  "最后更新：2026-04-28": {
    "zh-Hant": "最後更新：2026-04-28",
    "ko": "마지막 업데이트: 4월 28, 2026",
    "es": "Última actualización: 28 de abril de 2026"
  },
  "使用本服务即代表您已阅读并同意本协议全部内容。": {
    "zh-Hant": "使用本服務即代表您已閱讀並同意本協議全部內容。",
    "ko": "서비스를 이용함으로써 귀하는 본 약관에 읽고 동의합니다.",
    "es": "Al utilizar el servicio, confirma que ha leído y aceptado estos Términos."
  },
  "一、服务说明": {
    "zh-Hant": "一、服務說明",
    "ko": "1. 서비스 소개",
    "es": "1. Sobre el Servicio"
  },
  "霜蓝 AI（以下简称“本服务”）提供智能对话与辅助工具，部分功能使用第三方人工智能模型（如 DeepSeek）。本服务仅作为技术工具，不对生成内容的准确性、完整性或适用性作任何保证。": {
    "zh-Hant": "霜藍 AI（以下簡稱「本服務」）提供智慧對話與輔助工具，部分功能使用第三方人工智慧模型（如 DeepSeek）。本服務僅作為技術工具，不對生成內容的準確性、完整性或適用性作任何保證。",
    "ko": "Sunland AI(이하 ‘서비스’)는 AI 대화 및 지원 도구를 제공하며, 일부 기능에는 DeepSeek와 같은 타사 AI 모델을 사용합니다. 이 서비스는 기술 도구이며 생성된 콘텐츠의 정확성, 완전성 또는 적합성을 보장하지 않습니다.",
    "es": "Sunland AI (el «Servicio») ofrece herramientas de conversación y asistencia con IA. Algunas funciones usan modelos de IA de terceros como DeepSeek. El Servicio es una herramienta técnica y no garantiza la exactitud, integridad ni idoneidad del contenido generado."
  },
  "二、账户与使用": {
    "zh-Hant": "二、賬戶與使用",
    "ko": "2. 계정 및 사용",
    "es": "2. Cuentas y uso"
  },
  "1. 用户需通过邮箱验证方式登录本服务。": {
    "zh-Hant": "1. 使用者需透過郵箱驗證方式登入本服務。",
    "ko": "1. 사용자는 이메일 검증을 통해 로그인해야 합니다.",
    "es": "1. Los usuarios deben iniciar sesión a través de la verificación de correo electrónico."
  },
  "2. 用户应妥善保管账号信息，对其账户行为负责。": {
    "zh-Hant": "2. 使用者應妥善保管賬號資訊，對其賬戶行為負責。",
    "ko": "2. 사용자는 계정 정보를 보호하고 계정 활동을 담당해야합니다.",
    "es": "2. Los usuarios deben proteger la información de la cuenta y son responsables de la actividad de la cuenta."
  },
  "3. 用户不得将账户用于非法用途或转让他人使用。": {
    "zh-Hant": "3. 使用者不得將賬戶用於非法用途或轉讓他人使用。",
    "ko": "3. 계정은 부정적으로 사용되거나 다른 사람에게 전송되지 않을 수 있습니다.",
    "es": "3. Las cuentas no pueden utilizarse ilícitamente ni transferirse a terceros."
  },
  "三、用户输入与生成内容": {
    "zh-Hant": "三、使用者輸入與生成內容",
    "ko": "3. 사용자 입력 및 생성된 내용",
    "es": "3. Entrada de usuario y contenido generado"
  },
  "1. 用户对其输入内容（包括文本、指令等）负全部责任，并保证其合法性。": {
    "zh-Hant": "1. 使用者對其輸入內容（包括文字、指令等）負全部責任，並保證其合法性。",
    "ko": "1. 사용자는 텍스트 및 지침을 포함하여 입력을 완전히 책임지고, 합법적 인 것을 보장해야합니다.",
    "es": "1. Los usuarios son plenamente responsables de su entrada, incluyendo el texto y las instrucciones, y deben asegurar que sea legal."
  },
  "2. 本服务生成的内容由人工智能模型自动生成，可能存在错误、不准确或不完整。": {
    "zh-Hant": "2. 本服務生成的內容由人工智慧模型自動生成，可能存在錯誤、不準確或不完整。",
    "ko": "2. 내용은 AI 모형에 의해 자동적으로 생성되고 과실, inaccuracies, 또는 omissions를 포함할지도 모릅니다.",
    "es": "2. El contenido es generado automáticamente por los modelos AI y puede contener errores, inexactitudes o omisiones."
  },
  "3. 用户可在法律允许范围内使用生成内容，但需自行承担相关风险。": {
    "zh-Hant": "3. 使用者可在法律允許範圍內使用生成內容，但需自行承擔相關風險。",
    "ko": "3. 사용자는 자신의 위험에 따라 법에 의해 허용되는 생성 된 콘텐츠를 사용할 수 있습니다.",
    "es": "3. Los usuarios pueden utilizar contenido generado cuando lo permita la ley, a su propio riesgo."
  },
  "由于人工智能的特性，不同用户可能获得相似内容。": {
    "zh-Hant": "由於人工智慧的特性，不同使用者可能獲得相似內容。",
    "ko": "AI의 성격 때문에 다른 사용자는 유사한 내용을받을 수 있습니다.",
    "es": "Debido a la naturaleza de la IA, diferentes usuarios pueden recibir contenido similar."
  },
  "重要说明：": {
    "zh-Hant": "重要說明：",
    "ko": "중요 :",
    "es": "Importante:"
  },
  "四、使用规范": {
    "zh-Hant": "四、使用規範",
    "ko": "4. 수락가능한 사용",
    "es": "4. Uso aceptable"
  },
  "用户不得利用本服务从事以下行为：": {
    "zh-Hant": "使用者不得利用本服務從事以下行為：",
    "ko": "사용자는 서비스를 사용해서는 안됩니다:",
    "es": "Los usuarios no deben utilizar el Servicio para:"
  },
  "1. 违反法律法规或社会公序良俗": {
    "zh-Hant": "1. 違反法律法規或社會公序良俗",
    "ko": "1. 위반 법률, 규정, 또는 공공 주문",
    "es": "1. Violar leyes, reglamentos o orden público"
  },
  "2. 生成或传播违法、政治敏感信息": {
    "zh-Hant": "2. 生成或傳播違法、政治敏感資訊",
    "ko": "2. 불법 또는 정치적으로 민감한 정보 생성",
    "es": "2. Generar o distribuir información ilícita o políticamente confidencial"
  },
  "3. 生成暴力、色情、仇恨、歧视等内容": {
    "zh-Hant": "3. 生成暴力、色情、仇恨、歧視等內容",
    "ko": "3. 폭력, 성, 증오, 또는 신중한 내용 생성",
    "es": "3. Generar contenido violento, sexual, odioso o discriminatorio"
  },
  "4. 侵犯他人隐私、名誉或知识产权": {
    "zh-Hant": "4. 侵犯他人隱私、名譽或智慧財產權",
    "ko": "4. 개인 정보 보호, 명성, 또는 지적 재산",
    "es": "4. Infrige la privacidad, la reputación o la propiedad intelectual"
  },
  "5. 利用本服务进行诈骗、攻击或其他非法行为": {
    "zh-Hant": "5. 利用本服務進行詐騙、攻擊或其他非法行為",
    "ko": "5. 사기, 공격, 또는 다른 무법한 행위",
    "es": "5. Compromiso de fraude, ataques u otros actos ilícitos"
  },
  "五、第三方服务说明": {
    "zh-Hant": "五、第三方服務說明",
    "ko": "5. 제3자 서비스",
    "es": "5. Servicios de terceros"
  },
  "本服务基于第三方人工智能服务提供支持（如 DeepSeek API）。用户理解并同意：": {
    "zh-Hant": "本服務基於第三方人工智慧服務提供支援（如 DeepSeek API）。使用者理解並同意：",
    "ko": "서비스는 DeepSeek API와 같은 타사 AI 서비스에 의존합니다. 사용자 이해 및 동의:",
    "es": "El Servicio se basa en servicios de IA de terceros, como la API de DeepSeek. Los usuarios entienden y aceptan que:"
  },
  "1. 部分数据可能会被发送至第三方用于生成结果": {
    "zh-Hant": "1. 部分資料可能會被髮送至第三方用於生成結果",
    "ko": "1. 몇몇 자료는 결과를 생성하기 위하여 제3자에게 보내질지도 모릅니다",
    "es": "1. Algunos datos pueden enviarse a terceros para generar resultados"
  },
  "2. 第三方服务可能具有独立的协议与隐私政策": {
    "zh-Hant": "2. 第三方服務可能具有獨立的協議與隱私政策",
    "ko": "2. 제3자 서비스는 별도의 약관 및 개인 정보 보호 정책을 가질 수 있습니다.",
    "es": "2. Los servicios de terceros pueden tener condiciones separadas y políticas de privacidad"
  },
  "3. 本服务不对第三方服务的稳定性或结果负责": {
    "zh-Hant": "3. 本服務不對第三方服務的穩定性或結果負責",
    "ko": "3. 우리는 제삼자 서비스의 안정성 또는 결과를 책임지지 않습니다",
    "es": "3. No somos responsables de la estabilidad o los resultados de los servicios de terceros"
  },
  "六、数据与隐私": {
    "zh-Hant": "六、資料與隱私",
    "ko": "6. 데이터 및 개인 정보",
    "es": "6. Datos y privacidad"
  },
  "1. 我们可能收集用户输入内容及基础设备信息，用于服务优化与安全保障。": {
    "zh-Hant": "1. 我們可能收集使用者輸入內容及基礎裝置資訊，用於服務最佳化與安全保障。",
    "ko": "1. 우리는 사용자 입력 및 기본 장치 정보를 수집하여 서비스를 개선하고 확보 할 수 있습니다.",
    "es": "1. Podemos recopilar la entrada del usuario y la información básica del dispositivo para mejorar y asegurar el servicio."
  },
  "2. 数据可能存储于云端服务器。": {
    "zh-Hant": "2. 資料可能儲存於雲端伺服器。",
    "ko": "2. 데이터는 클라우드 서버에 저장될 수 있습니다.",
    "es": "2. Los datos pueden almacenarse en servidores de la nube."
  },
  "3. 在技术处理（如脱敏）后，数据可能用于改进服务。": {
    "zh-Hant": "3. 在技術處理（如脫敏）後，資料可能用於改進服務。",
    "ko": "3. de-identification와 같은 기술적인 가공 후에, 자료는 서비스를 개량하기 위하여 사용될지도 모릅니다.",
    "es": "3. Después del procesamiento técnico, como la deidentificación, se pueden utilizar datos para mejorar el Servicio."
  },
  "七、知识产权": {
    "zh-Hant": "七、智慧財產權",
    "ko": "7. 지적 재산권",
    "es": "7. Propiedad intelectual"
  },
  "1. 本服务的系统、界面、代码等均受法律保护。": {
    "zh-Hant": "1. 本服務的系統、介面、程式碼等均受法律保護。",
    "ko": "1. 서비스 시스템, 인터페이스 및 코드는 합법적으로 보호됩니다.",
    "es": "1. Los sistemas, la interfaz y el código del Servicio están legalmente protegidos."
  },
  "2. 用户保留其输入内容的权利。": {
    "zh-Hant": "2. 使用者保留其輸入內容的權利。",
    "ko": "2. 사용자는 그들의 입력에 있는 권리를 유지합니다.",
    "es": "2. Los usuarios conservan derechos en su entrada."
  },
  "3. 在法律允许范围内，用户可使用生成内容。": {
    "zh-Hant": "3. 在法律允許範圍內，使用者可使用生成內容。",
    "ko": "3. 사용자는 법에 의해 허용되는 생성 된 콘텐츠를 사용할 수 있습니다.",
    "es": "3. Los usuarios pueden utilizar contenido generado cuando lo permita la ley."
  },
  "八、免责声明": {
    "zh-Hant": "八、免責宣告",
    "ko": "8. 면책 조항",
    "es": "8. Reclamación"
  },
  "1. 本服务按“现状”提供，不保证无错误或不中断。": {
    "zh-Hant": "1. 本服務按“現狀”提供，不保證無錯誤或不中斷。",
    "ko": "1. 이 서비스는 “as is,” 보증 없이 그것은 과실 자유로운 또는 uninterrupted.",
    "es": "1. El Servicio se proporciona “como es”, sin garantías de que estará libre de errores o ininterrumpido."
  },
  "2. 对因使用本服务产生的任何损失（包括数据丢失、业务中断等），本服务不承担责任。": {
    "zh-Hant": "2. 對因使用本服務產生的任何損失（包括資料丟失、業務中斷等），本服務不承擔責任。",
    "ko": "2. 우리는 데이터 손실 또는 비즈니스 중단을 포함하여 서비스의 사용에서 발생하는 손실에 대해 책임을지지 않습니다.",
    "es": "2. No somos responsables de las pérdidas resultantes del uso del Servicio, incluida la pérdida de datos o la interrupción del negocio."
  },
  "九、服务变更与终止": {
    "zh-Hant": "九、服務變更與終止",
    "ko": "9. 변경 및 종료",
    "es": "9. Cambios y rescisión"
  },
  "我们有权根据需要调整、中断或终止部分或全部服务。": {
    "zh-Hant": "我們有權根據需要調整、中斷或終止部分或全部服務。",
    "ko": "우리는, suspend, 또는 필요에 따라 서비스의 일부를 종결 할 수 있습니다.",
    "es": "Podemos ajustar, suspender o terminar algunos o todos los servicios según sea necesario."
  },
  "十、协议更新": {
    "zh-Hant": "十、協議更新",
    "ko": "10. 이 약관 업데이트",
    "es": "10. Actualizaciones a estos términos"
  },
  "本协议可能不定期更新，更新后继续使用即视为同意最新版本。": {
    "zh-Hant": "本協議可能不定期更新，更新後繼續使用即視為同意最新版本。",
    "ko": "이 약관은 수시로 업데이트될 수 있습니다. 업데이트 후 계속 사용은 최신 버전을 수락합니다.",
    "es": "Estos Términos pueden actualizarse de vez en cuando. El uso continuado después de una actualización significa que acepta la última versión."
  },
  "十一、付费与服务说明": {
    "zh-Hant": "十一、付費與服務說明",
    "ko": "11. 결제 및 유료 서비스",
    "es": "11. Pagos y servicios de pago"
  },
  "1. 本服务部分功能可能为付费功能，用户可自愿选择是否购买。": {
    "zh-Hant": "1. 本服務部分功能可能為付費功能，使用者可自願選擇是否購買。",
    "ko": "1. 몇몇 특징은 급여받을지도 모릅니다; 사용자는 그(것)들을 구입하는 것을 선택할지도 모릅니다.",
    "es": "1. Algunas características pueden ser pagadas; los usuarios pueden elegir si comprarlas."
  },
  "2. 所有费用以页面展示为准，一经支付，除法律规定外一般不支持退款。": {
    "zh-Hant": "2. 所有費用以頁面展示為準，一經支付，除法律規定外一般不支援退款。",
    "ko": "2. 요금은 페이지에 표시됩니다. 지불은 법에 따라 필요한 경우 일반적으로 환불되지 않습니다.",
    "es": "2. Las cuotas se muestran en la página. Por lo general, los pagos no son reembolsables excepto cuando lo exige la ley."
  },
  "3. 我们有权根据实际情况调整收费标准或服务内容。": {
    "zh-Hant": "3. 我們有權根據實際情況調整收費標準或服務內容。",
    "ko": "3. 우리는 상황에 따라 가격 또는 서비스 내용을 조정할 수 있습니다.",
    "es": "3. Podemos ajustar el precio o el contenido de servicio como las circunstancias lo requieren."
  },
  "十二、违约与处理": {
    "zh-Hant": "十二、違約與處理",
    "ko": "12. 위반 및 시행",
    "es": "12. Violaciones y Ejecución"
  },
  "如用户违反本协议或相关法律法规，我们有权：": {
    "zh-Hant": "如使用者違反本協議或相關法律法規，我們有權：",
    "ko": "이 약관 또는 적용 법률을 위반하는 경우, 우리는 할 수있다 :",
    "es": "Si un usuario viola estos Términos o la ley aplicable, podemos:"
  },
  "1. 限制或终止用户使用本服务": {
    "zh-Hant": "1. 限制或終止使用者使用本服務",
    "ko": "1. 서비스 제한 또는 종료",
    "es": "1. Restringir o poner fin al acceso al servicio"
  },
  "2. 删除相关内容": {
    "zh-Hant": "2. 刪除相關內容",
    "ko": "2. 관련 내용 삭제",
    "es": "2. Eliminar el contenido conexo"
  },
  "3. 保留追究法律责任的权利": {
    "zh-Hant": "3. 保留追究法律責任的權利",
    "ko": "3. 법적 구제를 추구하는 권리",
    "es": "3. Reservar el derecho a obtener recursos jurídicos"
  },
  "十三、法律适用与争议解决": {
    "zh-Hant": "十三、法律適用與爭議解決",
    "ko": "13. 준거법 및 분쟁",
    "es": "13. Derecho rector y controversias"
  },
  "本协议适用中华人民共和国法律。因本协议引起的争议，双方应协商解决；协商不成的，提交有管辖权的人民法院处理。": {
    "zh-Hant": "本協議適用中華人民共和國法律。因本協議引起的爭議，雙方應協商解決；協商不成的，提交有管轄權的人民法院處理。",
    "ko": "이 약관은 중국의 People's Republic의 법률에 따라 적용됩니다. 당사자는 먼저 상담을 통해 분쟁을 해결하기 위해 노력해야 합니다. 분쟁은 관할청 법원에 제출되어야 합니다.",
    "es": "Estos Términos se rigen por las leyes de la República Popular China. Las partes deben tratar primero de resolver controversias mediante consultas; las controversias no resueltas se someterán a un tribunal competente."
  },
  "十四、联系我们": {
    "zh-Hant": "十四、聯絡我們",
    "ko": "14. 문의",
    "es": "14. Contáctenos"
  },
  "如您对本协议有任何疑问，可通过以下方式联系我们：": {
    "zh-Hant": "如您對本協議有任何疑問，可透過以下方式聯絡我們：",
    "ko": "이 약관에 대한 질문이있는 경우, 저희에게 연락하십시오 :",
    "es": "Si tiene preguntas sobre estos Términos, contáctenos en:"
  },
  "若您不同意本协议，请立即停止使用本服务。": {
    "zh-Hant": "若您不同意本協議，請立即停止使用本服務。",
    "ko": "이 약관에 동의하지 않는 경우, 즉시 서비스를 사용하는 중지.",
    "es": "Si no acepta estos Términos, deje de usar el Servicio inmediatamente."
  },
  "登录处理中…": {
    "zh-Hant": "登入處理中…",
    "ko": "로그인 ...",
    "es": "Firmándote en..."
  },
  "Symbolic AI · 可解释推理机": {
    "zh-Hant": "Symbolic AI · 可解釋推理機",
    "ko": "Symbolic AI · 설명 가능한 Reasoning Engine",
    "es": "IA simbólica · Motor de Razonamiento Explicable"
  },
  "输入 → 语言解析 → 知识图谱 → 推理引擎 → 学习 → 答案（无 LLM）": {
    "zh-Hant": "輸入 → 語言解析 → 知識圖譜 → 推理引擎 → 學習 → 答案（無 LLM）",
    "ko": "입력 → 언어 파싱 → 지식 그래프 → Reasoning 엔진 → 학습 → 대답 (LLM 없음)",
    "es": "Entrada → Parsing de idiomas → Graph de conocimiento → Reasoning Engine → Aprendizaje → Respuesta (No LLM)"
  },
  "待实现（后续阶段）": {
    "zh-Hant": "待實現（後續階段）",
    "ko": "나중에 계획",
    "es": "Planificado para una etapa posterior"
  },
  "Stage 1 · 脚手架": {
    "zh-Hant": "Stage 1 · 腳手架",
    "ko": "단계 1 · 비계",
    "es": "Etapa 1 · Camiseta"
  },
  "① 对话 / 输入": {
    "zh-Hant": "① 對話 / 輸入",
    "ko": "1 채팅 / 입력",
    "es": "1 Chat / Entrada"
  },
  "② 推理过程": {
    "zh-Hant": "② 推理過程",
    "ko": "2 Reasoning 과정",
    "es": "2 Proceso de Razonamiento"
  },
  "③ 知识图谱": {
    "zh-Hant": "③ 知識圖譜",
    "ko": "3 지식 그래프",
    "es": "3 Gráfico de Conocimiento"
  },
  "④ 知识编辑器": {
    "zh-Hant": "④ 知識編輯器",
    "ko": "4 지식 편집기",
    "es": "4 Knowledge Editor"
  }
};

  const reviewedLabelCatalog = {
  "页面加载中": {
    "es": "Carga de la página"
  },
  "语言切换": {
    "es": "Selector de idioma"
  },
  "加载中": {
    "es": "Cargando",
    "ko": "로딩 중"
  },
  "加载中...": {
    "es": "Cargando...",
    "ko": "로딩 중..."
  },
  "加载中…": {
    "es": "Cargando…",
    "ko": "로딩 중…"
  },
  "← 返回主页": {
    "es": "← Volver al inicio",
    "ko": "← 홈으로 돌아가기"
  },
  "返回主页": {
    "es": "Volver al inicio",
    "ko": "홈으로 돌아가기"
  },
  "返回现实": {
    "es": "Volver a la realidad"
  },
  "关闭": {
    "es": "Cerrar",
    "ko": "닫기"
  },
  "取消": {
    "es": "Cancelar",
    "ko": "취소"
  },
  "确认": {
    "es": "Confirmar",
    "ko": "확인"
  },
  "删除": {
    "es": "Eliminar",
    "ko": "삭제"
  },
  "复制": {
    "es": "Copiar",
    "ko": "복사"
  },
  "已复制 ✓": {
    "es": "Copiado ✓",
    "ko": "복사됨 ✓"
  },
  "代码": {
    "zh-Hant": "程式碼",
    "es": "Código",
    "ko": "코드"
  },
  "复制失败": {
    "es": "Error al copiar",
    "ko": "복사 실패"
  },
  "未知": {
    "es": "Desconocido",
    "ko": "알 수 없음"
  },
  "无": {
    "es": "Ninguno",
    "ko": "없음"
  },
  "未登录": {
    "es": "No has iniciado sesión",
    "ko": "로그인하지 않음"
  },
  "请先登录": {
    "es": "Inicia sesión primero",
    "ko": "먼저 로그인해 주세요"
  },
  "退出登录": {
    "es": "Cerrar sesión",
    "ko": "로그아웃"
  },
  "设置": {
    "es": "Ajustes",
    "ko": "설정"
  },
  "请先登录后继续": {
    "es": "Iniciar sesión para continuar",
    "ko": "계속하려면 로그인하세요"
  },
  "使用 GitHub 登录": {
    "es": "Continuar con GitHub",
    "ko": "GitHub로 계속하기"
  },
  "使用 Google 登录": {
    "es": "Continuar con Google",
    "ko": "Google로 계속하기"
  },
  "关闭对话框": {
    "es": "Cerrar diálogo",
    "ko": "대화 상자 닫기"
  },
  "霜蓝的头像": {
    "es": "Avatar de Frost",
    "ko": "프로스트의 아바타"
  },
  "站内导航": {
    "es": "Navegación del sitio",
    "ko": "사이트 탐색"
  },
  "AI 助手": {
    "es": "Asistente de IA",
    "ko": "AI 도우미"
  },
  "对话 / 编程 / 创作": {
    "es": "Chat / Código / Crear",
    "ko": "채팅/코드/만들기"
  },
  "关注我们 - 霜蓝": {
    "es": "Sígueme - Frost",
    "ko": "팔로우하기 - 프로스트"
  },
  "关注我们": {
    "es": "Sígueme",
    "ko": "팔로우하기"
  },
  "B站": {
    "es": "Bilibili",
    "ko": "빌리빌리"
  },
  "抖音": {
    "es": "Douyin"
  },
  "快手": {
    "es": "Kuaishou"
  },
  "小红书": {
    "es": "Xiaohongshu"
  },
  "IT之家": {
    "es": "ITHome"
  },
  "联系我们 - 霜蓝": {
    "es": "Contacto - Frost"
  },
  "联系我们": {
    "es": "Contacto",
    "ko": "연락처"
  },
  "Primary Contact": {
    "es": "Contacto principal"
  },
  "复制邮箱": {
    "es": "Copiar correo",
    "ko": "이메일 복사"
  },
  "版权信息 - 霜蓝": {
    "es": "Copyright - Frost",
    "ko": "저작권 - Frost"
  },
  "版权信息": {
    "es": "Derechos de autor",
    "ko": "저작권 정보"
  },
  "评论留言 - 霜蓝": {
    "es": "Comentarios - Frost",
    "ko": "댓글 - Frost"
  },
  "评论留言": {
    "es": "Comentarios",
    "ko": "댓글"
  },
  "实时粉丝数": {
    "es": "Seguidores en tiempo real",
    "ko": "실시간 팔로워 수"
  },
  "数据更新时间：": {
    "es": "Última actualización:",
    "ko": "마지막 업데이트:"
  },
  "小游戏": {
    "es": "Minijuego",
    "ko": "미니 게임"
  },
  "游戏结束": {
    "es": "Fin del juego",
    "ko": "게임 종료"
  },
  "再来一局": {
    "es": "Jugar de nuevo",
    "ko": "다시 하기"
  },
  "点击屏幕开始": {
    "es": "Toca la pantalla para empezar",
    "ko": "화면을 눌러 시작"
  },
  "最高": {
    "es": "Récord",
    "ko": "최고 점수"
  },
  "游戏画面": {
    "es": "Pantalla del juego",
    "ko": "게임 화면"
  },
  "阶段时间轴": {
    "ko": "단계별 일정",
    "es": "Cronograma"
  },
  "✓ 已完成": {
    "ko": "✓ 완료",
    "es": "✓ Completado"
  },
  "第一次 EJU": {
    "ko": "첫 번째 EJU",
    "es": "Primer EJU"
  },
  "目标录取": {
    "ko": "목표 대학 합격",
    "es": "Admisión objetivo"
  },
  "阶段性目标达成。": {
    "ko": "단계 목표를 달성했습니다.",
    "es": "Objetivo de la etapa alcanzado."
  },
  "+ 新对话": {
    "es": "+ Nuevo chat",
    "ko": "+ 새 대화"
  },
  "新对话": {
    "es": "Nuevo chat",
    "ko": "새 대화"
  },
  "搜索历史对话": {
    "es": "Buscar en el historial",
    "ko": "대화 기록 검색"
  },
  "升级 Pro": {
    "es": "Actualizar a Pro",
    "ko": "Pro로 업그레이드"
  },
  "有问题，尽管问": {
    "es": "Pregúntame lo que quieras",
    "ko": "무엇이든 물어보세요"
  },
  "上传文件": {
    "es": "Subir archivo",
    "ko": "파일 업로드"
  },
  "深度思考": {
    "es": "Razonamiento profundo",
    "ko": "심층 사고"
  },
  "正在更新…": {
    "ko": "업데이트 중…",
    "es": "Actualizando…"
  },
  "请在 Safari 中打开": {
    "es": "Abrir en Safari",
    "ko": "Safari에서 열기"
  },
  "添加到主屏幕": {
    "es": "Añadir a la pantalla de inicio",
    "ko": "홈 화면에 추가하기"
  },
  "不再提示": {
    "es": "No volver a mostrar",
    "ko": "다시 표시하지 않기"
  },
  "支付成功": {
    "es": "Pago correcto",
    "ko": "결제 성공"
  },
  "删除对话": {
    "es": "Eliminar chat",
    "ko": "채팅 삭제"
  },
  "Pro · 无限使用": {
    "es": "Pro · Ilimitado",
    "ko": "프로 · 무제한"
  },
  "稍后再说": {
    "es": "Tal vez más tarde"
  },
  "继续使用 Flash": {
    "es": "Continúa con Flash"
  },
  "支付 15 元（永久）": {
    "es": "Paga 15 ¥ (permanente)"
  },
  "激活成功": {
    "es": "Activación correcta",
    "ko": "활성화 성공"
  },
  "激活": {
    "es": "Activar",
    "ko": "활성화"
  },
  "激活中...": {
    "es": "Activando...",
    "ko": "활성화 중..."
  },
  "验证中...": {
    "es": "Verificando..."
  },
  "已激活 ∞": {
    "es": "Activado ∞"
  },
  "停止当前对话生成": {
    "es": "Detener la respuesta actual",
    "ko": "현재 응답 생성 중지"
  },
  "发送消息": {
    "es": "Enviar mensaje",
    "ko": "메시지 보내기"
  },
  "对话已删除。": {
    "es": "Chat eliminado.",
    "ko": "채팅이 삭제되었습니다."
  },
  "用户上传的图片": {
    "es": "Imagen subida por el usuario",
    "ko": "사용자가 업로드한 이미지"
  },
  "思考过程": {
    "es": "Proceso de razonamiento",
    "ko": "사고 과정"
  },
  "正在思考": {
    "es": "Pensando",
    "ko": "생각하는 중"
  },
  "思考过程": {
    "es": "Proceso de razonamiento",
    "ko": "사고 과정"
  },
  "正在删除这个对话，请稍候。": {
    "es": "Eliminar este chat…",
    "ko": "이 채팅을 삭제하는 중..."
  },
  "邮箱": {
    "es": "Correo electrónico",
    "ko": "이메일"
  },
  "输入邮箱": {
    "es": "Introduce tu correo",
    "ko": "이메일 입력"
  },
  "验证码": {
    "es": "Código de verificación",
    "ko": "인증 코드"
  },
  "发送验证码": {
    "es": "Enviar código",
    "ko": "인증 코드 전송"
  },
  "《用户协议》": {
    "es": "Términos de servicio",
    "ko": "서비스 약관"
  },
  "和": {
    "es": "y",
    "ko": "및"
  },
  "《隐私政策》": {
    "es": "Política de privacidad",
    "ko": "개인정보 보호정책"
  },
  "登录": {
    "es": "Iniciar sesión",
    "ko": "로그인"
  },
  "验证失败": {
    "es": "Error de verificación",
    "ko": "인증 실패"
  },
  "请输入邮箱": {
    "es": "Introduce tu correo electrónico",
    "ko": "이메일 입력"
  },
  "发送中...": {
    "es": "Enviando...",
    "ko": "전송 중..."
  },
  "服务器异常": {
    "es": "Error del servidor",
    "ko": "서버 오류"
  },
  "登录成功": {
    "es": "Inicio de sesión correcto",
    "ko": "로그인 성공"
  },
  "登录异常": {
    "es": "Error de inicio de sesión",
    "ko": "로그인 오류"
  },
  "普通用户": {
    "es": "Usuario estándar",
    "ko": "일반 사용자"
  },
  "昵称": {
    "es": "Apodo",
    "ko": "닉네임"
  },
  "账号": {
    "es": "Cuenta",
    "ko": "계정"
  },
  "用户 ID": {
    "es": "ID de usuario",
    "ko": "사용자 ID"
  },
  "今日使用": {
    "es": "Uso actual",
    "ko": "오늘의 사용량"
  },
  "剩余次数": {
    "es": "Mensajes restantes",
    "ko": "남은 메시지"
  },
  "会员": {
    "es": "Suscripción",
    "ko": "멤버십"
  },
  "霜蓝 Pro": {
    "ko": "Frost Pro",
    "es": "Frost Pro"
  },
  "无限次对话": {
    "es": "Chats ilimitados",
    "ko": "무제한 채팅"
  },
  "深度思考模式": {
    "ko": "심층 사고 모드",
    "es": "Modo de razonamiento profundo"
  },
  "永久有效": {
    "es": "Acceso permanente",
    "ko": "영구 이용"
  },
  "姓名记忆": {
    "ko": "이름 기억",
    "es": "Memoria del nombre"
  },
  "清除姓名": {
    "ko": "이름 지우기",
    "es": "Borrar nombre"
  },
  "清除知识": {
    "ko": "지식 지우기",
    "es": "Borrar conocimientos"
  },
  "默认关闭": {
    "es": "Desactivado de forma predeterminada",
    "ko": "기본적으로 사용 안 함"
  },
  "正常理解": {
    "es": "Comprendido",
    "ko": "정상 이해"
  },
  "澄清": {
    "es": "Aclaración",
    "ko": "명확화"
  },
  "未理解": {
    "es": "No comprendido",
    "ko": "이해하지 못함"
  },
  "缺少知识": {
    "es": "Falta conocimiento",
    "ko": "지식 부족"
  },
  "Context 使用": {
    "es": "Contexto utilizado",
    "ko": "사용 중인 컨텍스트"
  },
  "Legacy 回退": {
    "es": "Alternativa heredada",
    "ko": "기존 대비책"
  },
  "副作用阻止": {
    "es": "Efecto secundario bloqueado",
    "ko": "부작용 차단됨"
  },
  "安全降级": {
    "es": "Alternativa segura",
    "ko": "안전한 대비책"
  },
  "性能分桶": {
    "es": "Buckets de rendimiento",
    "ko": "실적 버킷"
  },
  "指标": {
    "es": "Métrica",
    "ko": "측정항목"
  },
  "分桶计数": {
    "es": "Recuento de buckets",
    "ko": "버킷 개수"
  },
  "Semantic 耗时": {
    "es": "Tiempo semántico",
    "ko": "의미론적 시간"
  },
  "Reasoner 耗时": {
    "es": "Tiempo de razonamiento",
    "ko": "추론가 시간"
  },
  "Knowledge 数量": {
    "es": "Recuento de conocimientos",
    "ko": "지식 개수"
  },
  "Reasoner 路径": {
    "ko": "Reasoner 경로",
    "es": "Ruta de razonamiento"
  },
  "直接": {
    "ko": "직접",
    "es": "Directa"
  },
  "不可用": {
    "ko": "사용 불가",
    "es": "No disponible"
  },
  "· 不可用": {
    "ko": "· 사용 불가",
    "es": "· No disponible"
  },
  "· 无": {
    "ko": "· 없음",
    "es": "· Ninguna"
  },
  "查看导出内容": {
    "ko": "내보내기 미리보기",
    "es": "Vista previa de exportación"
  },
  "其他": {
    "es": "Otros",
    "ko": "기타"
  },
  "关闭预览": {
    "es": "Cerrar vista previa",
    "ko": "미리보기 닫기"
  },
  "头像已保存": {
    "es": "Avatar guardado",
    "ko": "아바타가 저장되었습니다"
  },
  "Pro 会员": {
    "es": "Miembro Pro",
    "ko": "프로 회원"
  },
  "确定退出登录？": {
    "es": "¿Cerrar sesión?",
    "ko": "로그아웃하시겠습니까?"
  },
  "需要重新登录": {
    "es": "Vuelve a iniciar sesión",
    "ko": "다시 로그인"
  },
  "暂时无法读取": {
    "es": "No se puede cargar",
    "ko": "불러올 수 없음"
  },
  "正在处理，请稍候。": {
    "es": "Procesando…",
    "ko": "처리 중…"
  },
  "已开启 · 仅本地": {
    "es": "Habilitado · Solo local",
    "ko": "활성화됨 · 로컬 전용"
  },
  "护福宝": {
    "es": "HuFuBao",
    "ko": "HuFuBao"
  },
  "清空上下文": {
    "ko": "컨텍스트 지우기",
    "es": "Borrar contexto"
  },
  "上传图片": {
    "es": "Subir imagen",
    "ko": "이미지 업로드"
  },
  "（点击或拖拽到这里）": {
    "es": "(Haz clic o arrastra aquí)",
    "ko": "(여기로 클릭하거나 드래그)"
  },
  "预览": {
    "es": "Vista previa",
    "ko": "미리보기"
  },
  "移除图片": {
    "es": "Eliminar imagen",
    "ko": "이미지 삭제"
  },
  "回复语气": {
    "es": "Tono de respuesta",
    "ko": "회신 어조"
  },
  "和解": {
    "es": "Conciliador",
    "ko": "화해"
  },
  "礼貌": {
    "es": "Educado",
    "ko": "정중함"
  },
  "理性": {
    "es": "Razonado",
    "ko": "이성적"
  },
  "幽默": {
    "es": "Humor",
    "ko": "유머"
  },
  "阴阳": {
    "es": "Sarcástico",
    "ko": "빈정거림"
  },
  "毒舌": {
    "es": "Mordaz",
    "ko": "독설"
  },
  "火力全开": {
    "es": "Fuerza total",
    "ko": "온전한 힘"
  },
  "弱 · 温和": {
    "es": "Leve · Suave",
    "ko": "온화함 · 부드러움"
  },
  "火力 · 强": {
    "es": "Intensidad · Fuerte",
    "ko": "강함 · 강함"
  },
  "生成建议": {
    "es": "Generar sugerencias",
    "ko": "제안 생성"
  },
  "需要先登录": {
    "es": "Es necesario iniciar sesión",
    "ko": "로그인 필요"
  },
  "前往登录": {
    "es": "Ir al inicio de sesión",
    "ko": "로그인으로 이동"
  },
  "清空上下文？": {
    "es": "¿Borrar contexto?",
    "ko": "내용을 지우시겠습니까?"
  },
  "确认清空": {
    "es": "Borrar",
    "ko": "삭제"
  },
  "建议回复": {
    "es": "Se recomienda responder",
    "ko": "답변 권장"
  },
  "建议忽略": {
    "es": "Se recomienda ignorar",
    "ko": "무시 권장"
  },
  "建议拉黑": {
    "es": "Se recomienda bloquear",
    "ko": "차단 권장"
  },
  "建议举报": {
    "es": "Se recomienda denunciar",
    "ko": "신고 권장"
  },
  "无需处理": {
    "es": "No se requiere ninguna acción",
    "ko": "조치 불필요"
  },
  "仅支持图片": {
    "es": "Solo imágenes"
  },
  "仅图片": {
    "ko": "이미지만",
    "es": "Solo imagen"
  },
  "评论分析": {
    "es": "Análisis de comentarios"
  },
  "攻击等级": {
    "es": "Nivel de ataque"
  },
  "建议": {
    "es": "Recomendación",
    "ko": "제안"
  },
  "推荐回复": {
    "ko": "추천 답변",
    "es": "Respuesta recomendada"
  },
  "复制回复": {
    "es": "Copiar respuesta"
  },
  "已复制": {
    "es": "Copiado",
    "ko": "복사됨"
  },
  "无限": {
    "es": "Ilimitada"
  },
  "待配置": {
    "es": "Sin configurar"
  },
  "额度获取失败": {
    "es": "No se puede cargar la cuota"
  },
  "分析中…": {
    "es": "Analizando…"
  },
  "今日剩余 0 次": {
    "es": "Quedan 0 usos hoy"
  },
  "捐赠支持 - 霜蓝": {
    "ko": "Frost 후원",
    "es": "Apoya a Frost"
  },
  "请你喝杯咖啡": {
    "es": "Cómprame un café",
    "ko": "커피를 사주세요"
  },
  "请你吃顿饭": {
    "es": "Cómprame una comida",
    "ko": "식대도 사주세요"
  },
  "狠狠支持一下": {
    "es": "Gran asistencia",
    "ko": "대규모 지원"
  },
  "微信支付": {
    "es": "WeChat Pay",
    "ko": "위챗 페이"
  },
  "支付宝": {
    "es": "Alipay",
    "ko": "알리페이"
  },
  "粉丝鸣谢榜": {
    "es": "Junta de seguidores",
    "ko": "서포터 보드"
  },
  "加载更多": {
    "es": "Cargar más",
    "ko": "더 보기"
  },
  "留下你的支持留言": {
    "es": "Deja un mensaje",
    "ko": "메시지 남기기"
  },
  "提交到鸣谢榜": {
    "es": "Envíalo a la junta",
    "ko": "보드에 제출하기"
  },
  "刚刚": {
    "es": "Ahora",
    "ko": "방금"
  },
  "请输入留言内容": {
    "es": "Escribe un mensaje",
    "ko": "메시지 입력하기"
  },
  "提交中...": {
    "es": "Enviando...",
    "ko": "제출 중..."
  },
  "当前金额：¥10": {
    "es": "Importe: ¥ 10",
    "ko": "금액: ¥ 10"
  },
  "当前金额：¥20": {
    "es": "Importe: ¥ 20",
    "ko": "금액: ¥ 20"
  },
  "当前金额：¥50": {
    "es": "Importe: ¥ 50",
    "ko": "금액: ¥ 50"
  },
  "天气": {
    "es": "Tiempo",
    "ko": "날씨"
  },
  "活动封面": {
    "es": "Portada del evento",
    "ko": "행사 표지"
  },
  "活动详情": {
    "es": "Detalles del evento",
    "ko": "행사 상세"
  },
  "携程住宿": {
    "es": "Alojamientos en Trip.com",
    "ko": "Trip.com 숙소"
  },
  "美团住宿": {
    "es": "Alojamientos en Meituan",
    "ko": "메이투안 숙소"
  },
  "立即下载": {
    "es": "Descarga ahora",
    "ko": "지금 다운로드"
  },
  "探索更多": {
    "es": "Descubre más",
    "ko": "자세히 알아보기"
  },
  "核心能力": {
    "es": "Capacidades básicas",
    "ko": "핵심 기능"
  },
  "不止于对话": {
    "es": "Más allá de la conversación",
    "ko": "대화 그 이상"
  },
  "智能对话": {
    "es": "Diálogo inteligente",
    "ko": "스마트 대화"
  },
  "极速响应": {
    "es": "Rápido",
    "ko": "번개처럼 빠른 속도"
  },
  "深度创作": {
    "es": "Creación profunda",
    "ko": "딥 크리에이션"
  },
  "编程助手": {
    "es": "Asistente de codificación",
    "ko": "코딩 어시스턴트"
  },
  "交互演示": {
    "es": "Demostración en directo",
    "ko": "라이브 데모"
  },
  "在线": {
    "es": "En línea",
    "ko": "온라인"
  },
  "输入消息...": {
    "es": "Escribe un mensaje...",
    "ko": "메시지 입력..."
  },
  "下载": {
    "es": "Descarga",
    "ko": "다운로드"
  },
  "Android 版下载": {
    "es": "Descarga para Android",
    "ko": "Android 다운로드"
  },
  "仅支持 Android · Android Only": {
    "es": "Solo para Android",
    "ko": "Android 전용"
  },
  "立即下载 APK": {
    "es": "Descarga el APK",
    "ko": "APK 다운로드"
  },
  "直链下载": {
    "ko": "직접 다운로드 링크",
    "es": "Enlace directo"
  },
  "安全可信": {
    "es": "Seguro y de confianza",
    "ko": "안전하고 신뢰할 수 있는"
  },
  "持续更新": {
    "es": "Actualizaciones continuas",
    "ko": "지속적인 업데이트"
  },
  "说明：": {
    "es": "Nota:",
    "ko": "참고:"
  },
  "重要提示：": {
    "es": "Importante:",
    "ko": "중요:"
  },
  "七、您的权利": {
    "es": "7. Tus derechos",
    "ko": "7. 회원님의 권리"
  },
  "您有权：": {
    "es": "Puedes:",
    "ko": "회원님은 다음을 할 수 있습니다."
  },
  "九、政策更新": {
    "es": "9. Actualizaciones de la política",
    "ko": "9. 정책 업데이트"
  },
  "十、联系我们": {
    "es": "10. Contáctanos",
    "ko": "10. 문의하기"
  },
  "一、服务说明": {
    "es": "1. Acerca del servicio",
    "ko": "1. 서비스 소개"
  },
  "二、账户与使用": {
    "es": "2. Cuentas y uso",
    "ko": "2. 계정 및 사용"
  },
  "四、使用规范": {
    "es": "4. Uso aceptable",
    "ko": "4. 허용되는 사용"
  },
  "六、数据与隐私": {
    "es": "6. Datos y privacidad",
    "ko": "6. 데이터 및 개인정보 보호"
  },
  "八、免责声明": {
    "es": "8. Descargo de responsabilidad",
    "ko": "8. 면책 조항"
  },
  "十四、联系我们": {
    "es": "14. Ponte en contacto con nosotros",
    "ko": "14. 문의하기"
  },
  "登录处理中…": {
    "es": "Inicio de sesión…",
    "ko": "로그인 중…"
  },
  "Stage 1 · 脚手架": {
    "es": "Etapa 1 · Andamio",
    "ko": "1기 · 스캐폴드"
  },
  "① 对话 / 输入": {
    "es": "① Chat / Entrada",
    "ko": "① 채팅/입력"
  },
  "② 推理过程": {
    "es": "② Proceso de razonamiento",
    "ko": "② 추론 과정"
  },
  "③ 知识图谱": {
    "es": "③ Gráfico de conocimiento",
    "ko": "③ 지식 그래프"
  },
  "④ 知识编辑器": {
    "ko": "④ 지식 편집기",
    "es": "④ Editor de conocimiento"
  },
  "← 返回首页": {
    "ko": "← 홈으로 돌아가기",
    "es": "← Volver al inicio"
  },
  "返回首页": {
    "ko": "홈으로 돌아가기",
    "es": "Volver al inicio"
  },
  "输入验证码": {
    "ko": "인증 코드 입력",
    "es": "Introduce el código"
  },
  "正在读取": {
    "ko": "불러오는 중",
    "es": "Cargando"
  },
  "想聊点什么？": {
    "ko": "무엇을 이야기할까요?",
    "es": "¿De qué te gustaría hablar?"
  },
  "激活码不存在": {
    "ko": "활성화 코드가 없습니다",
    "es": "El código de activación no existe"
  },
  "地点待公布": {
    "ko": "장소 추후 공개",
    "es": "Lugar por anunciar"
  },
  "隐私与诊断": {
    "ko": "개인정보 및 진단",
    "es": "Privacidad y diagnósticos"
  },
  "Project 2028 · 留学规划": {
    "ko": "Project 2028 · 유학 계획",
    "es": "Proyecto 2028 · Plan de estudios en el extranjero"
  },
  "个人留学战略记录": {
    "ko": "개인 유학 전략 기록",
    "es": "Registro personal de la estrategia de estudios en el extranjero"
  },
  "日语学习启动 · N5 完成": {
    "ko": "일본어 학습 시작 · N5 완료",
    "es": "Inicio del estudio de japonés · N5 completado"
  },
  "第二次学考完成": {
    "ko": "두 번째 학업 시험 완료",
    "es": "Segundo examen académico completado"
  },
  "托福强化训练 · 能力扩展": {
    "ko": "TOEFL 집중 훈련 · 역량 확장",
    "es": "Entrenamiento intensivo de TOEFL · Ampliación de capacidades"
  },
  "赴日语校 · 第三次学考": {
    "ko": "일본 어학원 진학 · 세 번째 학업 시험",
    "es": "Ingreso en una escuela de japonés · Tercer examen académico"
  },
  "第二次 EJU · 高中毕业": {
    "ko": "두 번째 EJU · 고등학교 졸업",
    "es": "Segundo EJU · Graduación de secundaria"
  },
  "第三次 EJU · 冲高分": {
    "ko": "세 번째 EJU · 고득점 도전",
    "es": "Tercer EJU · Objetivo: una puntuación alta"
  },
  "校内考": {
    "ko": "대학 자체 시험",
    "es": "Examen interno de la universidad"
  }
};
  const phoneAuthCatalog = {
  "暂未开放手机号新用户注册": {
    "zh-Hant": "暫未開放手機號碼新用戶註冊",
    "en": "New phone registrations are not available yet",
    "ja": "電話番号による新規登録はまだ利用できません",
    "ko": "전화번호 신규 가입은 아직 지원되지 않습니다",
    "es": "El registro con teléfono aún no está disponible"
  },
  "本次短信验收额度已用完": {
    "zh-Hant": "本次簡訊驗收額度已用完",
    "en": "The SMS acceptance limit has been reached",
    "ja": "SMS検証の上限に達しました",
    "ko": "SMS 검증 한도에 도달했습니다",
    "es": "Se alcanzó el límite de pruebas SMS"
  },
  "当前号码不在短信验收范围": {
    "zh-Hant": "目前號碼不在簡訊驗收範圍",
    "en": "This number is not authorized for SMS acceptance",
    "ja": "この番号はSMS検証の対象外です",
    "ko": "이 번호는 SMS 검증 대상이 아닙니다",
    "es": "Este número no está autorizado para pruebas SMS"
  },
  "手机号发布配置暂不可用": {
    "zh-Hant": "手機號碼發佈設定暫不可用",
    "en": "Phone sign-in configuration is unavailable",
    "ja": "電話番号認証の設定を利用できません",
    "ko": "전화번호 인증 설정을 사용할 수 없습니다",
    "es": "La configuración de acceso por teléfono no está disponible"
  },
  "删除账号属于高风险操作，请先验证当前登录方式。": {
    "zh-Hant": "刪除帳號屬於高風險操作，請先驗證目前登入方式。",
    "en": "Verify your current sign-in method before deleting your account.",
    "ja": "アカウント削除の前に現在のログイン方法で本人確認を行ってください。",
    "ko": "계정 삭제 전에 현재 로그인 수단으로 본인 인증을 해주세요.",
    "es": "Verifica tu método de acceso antes de eliminar la cuenta."
  },
  "删除账号属于高风险操作，请先通过短信验证码重新验证身份。": {
    "zh-Hant": "刪除帳號屬於高風險操作，請先透過簡訊驗證碼重新驗證身分。",
    "en": "Verify your identity with an SMS code before deleting your account.",
    "ja": "アカウント削除の前にSMSコードで本人確認を行ってください。",
    "ko": "계정 삭제 전에 SMS 코드로 본인 인증을 해주세요.",
    "es": "Verifica tu identidad con un código SMS antes de eliminar la cuenta."
  },
  "当前绑定的手机号": {
    "zh-Hant": "目前綁定的手機號碼",
    "en": "Currently linked phone number",
    "ja": "現在連携している電話番号",
    "ko": "현재 연결된 전화번호",
    "es": "Teléfono vinculado actualmente"
  },
  "手机号删除授权已失效，请重新验证": {
    "zh-Hant": "手機號碼刪除授權已失效，請重新驗證",
    "en": "Deletion authorization expired. Verify again.",
    "ja": "削除の認証が期限切れです。再認証してください。",
    "ko": "삭제 인증이 만료되었습니다. 다시 인증해주세요.",
    "es": "La autorización de eliminación caducó. Verifica de nuevo."
  },
  "当前身份校验失败，请重新登录": {
    "zh-Hant": "目前身分驗證失敗，請重新登入",
    "en": "Identity verification failed. Sign in again.",
    "ja": "本人確認に失敗しました。再度ログインしてください。",
    "ko": "본인 인증에 실패했습니다. 다시 로그인해주세요.",
    "es": "Falló la verificación de identidad. Vuelve a iniciar sesión."
  },
  "登录状态已变化，请重新验证身份": {
    "zh-Hant": "登入狀態已變更，請重新驗證身分",
    "en": "Your session changed. Verify your identity again.",
    "ja": "ログイン状態が変わりました。再認証してください。",
    "ko": "로그인 상태가 변경되었습니다. 다시 인증해주세요.",
    "es": "Tu sesión cambió. Verifica tu identidad de nuevo."
  },
  "正在确认账号状态…": {
    "zh-Hant": "正在確認帳號狀態…",
    "en": "Checking account status…",
    "ja": "アカウント状態を確認中…",
    "ko": "계정 상태 확인 중…",
    "es": "Comprobando el estado de la cuenta…"
  },
  "邮箱登录": {
    "zh-Hant": "郵箱登入",
    "en": "Email",
    "ja": "メール",
    "ko": "이메일",
    "es": "Correo"
  },
  "手机号登录": {
    "zh-Hant": "手機號碼登入",
    "en": "Phone",
    "ja": "電話番号",
    "ko": "전화번호",
    "es": "Teléfono"
  },
  "登录方式": {
    "zh-Hant": "登入方式",
    "en": "Sign-in method",
    "ja": "ログイン方法",
    "ko": "로그인 방법",
    "es": "Método de acceso"
  },
  "中国大陆手机号": {
    "zh-Hant": "中國大陸手機號碼",
    "en": "Mainland China mobile number",
    "ja": "中国本土の携帯電話番号",
    "ko": "중국 본토 휴대전화 번호",
    "es": "Móvil de China continental"
  },
  "短信验证码": {
    "zh-Hant": "簡訊驗證碼",
    "en": "SMS code",
    "ja": "SMS認証コード",
    "ko": "SMS 인증번호",
    "es": "Código SMS"
  },
  "邮箱验证码": {
    "zh-Hant": "郵箱驗證碼",
    "en": "Email code",
    "ja": "メール認証コード",
    "ko": "이메일 인증번호",
    "es": "Código por correo"
  },
  "登录或注册": {
    "zh-Hant": "登入或註冊",
    "en": "Sign in or register",
    "ja": "ログイン・新規登録",
    "ko": "로그인 또는 가입",
    "es": "Acceder o registrarse"
  },
  "首次验证手机号将自动注册，不会合并邮箱账号": {
    "zh-Hant": "首次驗證手機號碼將自動註冊，不會合併郵箱帳號",
    "en": "First verification creates an account. Email accounts are not merged.",
    "ja": "初回認証で登録されます。メールアカウントとは統合されません。",
    "ko": "첫 인증 시 가입됩니다. 이메일 계정과 병합되지 않습니다.",
    "es": "La primera verificación crea una cuenta sin fusionar cuentas de correo."
  },
  "秒后重新发送": {
    "zh-Hant": "秒後重新傳送",
    "en": "s until resend",
    "ja": "秒後に再送信",
    "ko": "초 후 재전송",
    "es": "s para reenviar"
  },
  "手机号管理": {
    "zh-Hant": "手機號碼管理",
    "en": "Manage phone",
    "ja": "電話番号の管理",
    "ko": "전화번호 관리",
    "es": "Gestionar teléfono"
  },
  "未绑定手机号": {
    "zh-Hant": "未綁定手機號碼",
    "en": "No phone linked",
    "ja": "電話番号は未連携です",
    "ko": "연결된 번호 없음",
    "es": "Sin teléfono vinculado"
  },
  "绑定手机号": {
    "zh-Hant": "綁定手機號碼",
    "en": "Link phone",
    "ja": "電話番号を連携",
    "ko": "전화번호 연결",
    "es": "Vincular teléfono"
  },
  "更换手机号": {
    "zh-Hant": "更換手機號碼",
    "en": "Change phone",
    "ja": "電話番号を変更",
    "ko": "전화번호 변경",
    "es": "Cambiar teléfono"
  },
  "解绑手机号": {
    "zh-Hant": "解除綁定手機號碼",
    "en": "Unlink phone",
    "ja": "電話番号の連携解除",
    "ko": "전화번호 연결 해제",
    "es": "Desvincular teléfono"
  },
  "绑定后可使用短信验证码登录": {
    "zh-Hant": "綁定後可使用簡訊驗證碼登入",
    "en": "Use SMS codes to sign in after linking.",
    "ja": "連携後はSMS認証でログインできます。",
    "ko": "연결 후 SMS 인증번호로 로그인할 수 있습니다.",
    "es": "Tras vincular, inicia sesión con códigos SMS."
  },
  "安全验证": {
    "zh-Hant": "安全驗證",
    "en": "Security verification",
    "ja": "本人確認",
    "ko": "본인 확인",
    "es": "Verificación de seguridad"
  },
  "为保护账号，请先验证现有登录方式": {
    "zh-Hant": "為保護帳號，請先驗證現有登入方式",
    "en": "Verify a current sign-in method to protect your account.",
    "ja": "安全のため、現在のログイン方法で本人確認してください。",
    "ko": "계정 보호를 위해 현재 로그인 수단을 인증하세요.",
    "es": "Verifica un método de acceso actual para proteger tu cuenta."
  },
  "使用邮箱验证": {
    "zh-Hant": "使用郵箱驗證",
    "en": "Verify with email",
    "ja": "メールで認証",
    "ko": "이메일로 인증",
    "es": "Verificar por correo"
  },
  "使用当前手机号验证": {
    "zh-Hant": "使用目前手機號碼驗證",
    "en": "Verify current phone",
    "ja": "現在の電話番号で認証",
    "ko": "현재 번호로 인증",
    "es": "Verificar teléfono actual"
  },
  "输入当前绑定的手机号": {
    "zh-Hant": "輸入目前綁定的手機號碼",
    "en": "Enter the currently linked phone",
    "ja": "現在連携中の電話番号を入力",
    "ko": "현재 연결된 전화번호 입력",
    "es": "Introduce el teléfono vinculado actual"
  },
  "验证并继续": {
    "zh-Hant": "驗證並繼續",
    "en": "Verify and continue",
    "ja": "認証して次へ",
    "ko": "인증 후 계속",
    "es": "Verificar y continuar"
  },
  "请输入新的手机号": {
    "zh-Hant": "請輸入新的手機號碼",
    "en": "Enter the new phone number",
    "ja": "新しい電話番号を入力",
    "ko": "새 전화번호를 입력하세요",
    "es": "Introduce el nuevo número"
  },
  "请输入要绑定的手机号": {
    "zh-Hant": "請輸入要綁定的手機號碼",
    "en": "Enter a phone number to link",
    "ja": "連携する電話番号を入力",
    "ko": "연결할 전화번호를 입력하세요",
    "es": "Introduce el número que deseas vincular"
  },
  "确认绑定": {
    "zh-Hant": "確認綁定",
    "en": "Confirm link",
    "ja": "連携を確定",
    "ko": "연결 확인",
    "es": "Confirmar vínculo"
  },
  "确认更换": {
    "zh-Hant": "確認更換",
    "en": "Confirm change",
    "ja": "変更を確定",
    "ko": "변경 확인",
    "es": "Confirmar cambio"
  },
  "确认解绑": {
    "zh-Hant": "確認解除綁定",
    "en": "Confirm unlink",
    "ja": "連携解除を確定",
    "ko": "연결 해제 확인",
    "es": "Confirmar desvinculación"
  },
  "我确认解绑此手机号": {
    "zh-Hant": "我確認解除綁定此手機號碼",
    "en": "I confirm unlinking this phone",
    "ja": "この電話番号の連携解除を確認します",
    "ko": "이 번호의 연결 해제를 확인합니다",
    "es": "Confirmo que deseo desvincular este teléfono"
  },
  "解绑后请使用邮箱登录": {
    "zh-Hant": "解除綁定後請使用郵箱登入",
    "en": "Use email to sign in after unlinking.",
    "ja": "解除後はメールでログインしてください。",
    "ko": "연결 해제 후 이메일로 로그인하세요.",
    "es": "Tras desvincular, accede mediante correo."
  },
  "当前账号没有其他登录方式，暂时无法解绑手机号": {
    "zh-Hant": "目前帳號沒有其他登入方式，暫時無法解除綁定手機號碼",
    "en": "This phone is your only sign-in method and cannot be unlinked.",
    "ja": "他のログイン方法がないため、電話番号を解除できません。",
    "ko": "다른 로그인 수단이 없어 번호를 해제할 수 없습니다.",
    "es": "Este teléfono es tu único método de acceso y no puede desvincularse."
  },
  "手机号绑定成功": {
    "zh-Hant": "手機號碼綁定成功",
    "en": "Phone linked",
    "ja": "電話番号を連携しました",
    "ko": "전화번호 연결 완료",
    "es": "Teléfono vinculado"
  },
  "手机号更换成功": {
    "zh-Hant": "手機號碼更換成功",
    "en": "Phone changed",
    "ja": "電話番号を変更しました",
    "ko": "전화번호 변경 완료",
    "es": "Teléfono cambiado"
  },
  "手机号解绑成功": {
    "zh-Hant": "手機號碼解除綁定成功",
    "en": "Phone unlinked",
    "ja": "電話番号の連携を解除しました",
    "ko": "전화번호 연결 해제 완료",
    "es": "Teléfono desvinculado"
  },
  "手机号状态暂时无法读取": {
    "zh-Hant": "暫時無法讀取手機號碼狀態",
    "en": "Phone status is unavailable.",
    "ja": "電話番号の状態を取得できません。",
    "ko": "전화번호 상태를 확인할 수 없습니다.",
    "es": "No se puede consultar el estado del teléfono."
  },
  "操作结果尚未确认，已重新读取手机号状态，请核对后重试": {
    "zh-Hant": "操作結果尚未確認，已重新讀取手機號碼狀態，請核對後重試",
    "en": "The result is uncertain. Phone status was reloaded; check it before retrying.",
    "ja": "結果を確認できません。電話番号の状態を再取得したので、確認してから再試行してください。",
    "ko": "결과가 불확실합니다. 새로 조회된 번호 상태를 확인 후 다시 시도하세요.",
    "es": "El resultado es incierto. Se ha recargado el estado; revísalo antes de reintentar."
  },
  "重新进行安全验证": {
    "zh-Hant": "重新進行安全驗證",
    "en": "Verify your identity again",
    "ja": "もう一度本人確認してください",
    "ko": "본인 확인을 다시 진행하세요",
    "es": "Verifica tu identidad de nuevo"
  },
  "正在处理…": {
    "zh-Hant": "正在處理…",
    "en": "Working…",
    "ja": "処理中…",
    "ko": "처리 중…",
    "es": "Procesando…"
  },
  "正在读取…": {
    "zh-Hant": "正在讀取…",
    "en": "Loading…",
    "ja": "読み込み中…",
    "ko": "불러오는 중…",
    "es": "Cargando…"
  },
  "请输入6位验证码": {
    "zh-Hant": "請輸入6位驗證碼",
    "en": "Enter the 6-digit code",
    "ja": "6桁の認証コードを入力してください",
    "ko": "6자리 인증번호를 입력하세요",
    "es": "Introduce el código de 6 dígitos"
  },
  "刷新状态": {
    "zh-Hant": "重新整理狀態",
    "en": "Refresh status",
    "ja": "状態を更新",
    "ko": "상태 새로고침",
    "es": "Actualizar estado"
  },
  "请检查手机号和6位验证码": {
    "zh-Hant": "請檢查手機號碼和6位驗證碼",
    "en": "Check the phone number and 6-digit code.",
    "ja": "電話番号と6桁のコードを確認してください。",
    "ko": "전화번호와 6자리 인증번호를 확인하세요.",
    "es": "Revisa el teléfono y el código de 6 dígitos."
  },
  "登录状态已变化，请重新进行安全验证": {
    "zh-Hant": "登入狀態已變更，請重新進行安全驗證",
    "en": "Your session changed. Verify your identity again.",
    "ja": "ログイン状態が変わりました。もう一度本人確認してください。",
    "ko": "로그인 상태가 변경되었습니다. 다시 인증하세요.",
    "es": "La sesión ha cambiado. Verifica tu identidad de nuevo."
  },
  "登录已失效，请重新登录": {
    "zh-Hant": "登入已失效，請重新登入",
    "en": "Your session expired. Sign in again.",
    "ja": "ログインの有効期限が切れました。再ログインしてください。",
    "ko": "로그인이 만료되었습니다. 다시 로그인하세요.",
    "es": "Tu sesión ha caducado. Accede de nuevo."
  },
  "账号正在注销或已注销，无法登录": {
    "zh-Hant": "帳號正在註銷或已註銷，無法登入",
    "en": "This account is being deleted or has been retired.",
    "ja": "削除処理中または削除済みのアカウントです。",
    "ko": "탈퇴 중이거나 탈퇴한 계정입니다.",
    "es": "La cuenta está en proceso de eliminación o ya está retirada."
  },
  "当前账号无法登录": {
    "zh-Hant": "目前帳號無法登入",
    "en": "This account cannot sign in.",
    "ja": "このアカウントはログインできません。",
    "ko": "현재 계정으로 로그인할 수 없습니다.",
    "es": "Esta cuenta no puede acceder."
  },
  "手机号认证暂未启用": {
    "zh-Hant": "手機號碼認證暫未啟用",
    "en": "Phone authentication is not enabled yet.",
    "ja": "電話番号認証はまだ有効になっていません。",
    "ko": "전화번호 인증이 아직 활성화되지 않았습니다.",
    "es": "La autenticación por teléfono aún no está habilitada."
  },
  "人机验证未完成，请重试": {
    "zh-Hant": "人機驗證未完成，請重試",
    "en": "Complete the security challenge and try again.",
    "ja": "認証を完了してから再試行してください。",
    "ko": "보안 인증을 완료하고 다시 시도하세요.",
    "es": "Completa el desafío de seguridad y vuelve a intentarlo."
  },
  "安全验证已失效，请重新验证": {
    "zh-Hant": "安全驗證已失效，請重新驗證",
    "en": "Security verification expired. Verify again.",
    "ja": "本人確認の有効期限が切れました。再認証してください。",
    "ko": "본인 확인이 만료되었습니다. 다시 인증하세요.",
    "es": "La verificación ha caducado. Verifica de nuevo."
  },
  "请先完成安全验证": {
    "zh-Hant": "請先完成安全驗證",
    "en": "Complete security verification first.",
    "ja": "先に本人確認を完了してください。",
    "ko": "먼저 본인 확인을 완료하세요.",
    "es": "Completa primero la verificación de seguridad."
  },
  "该手机号暂时无法绑定，请使用其他号码": {
    "zh-Hant": "此手機號碼暫時無法綁定，請使用其他號碼",
    "en": "This phone cannot be linked. Try another number.",
    "ja": "この番号は連携できません。別の番号を使用してください。",
    "ko": "이 번호를 연결할 수 없습니다. 다른 번호를 사용하세요.",
    "es": "No se puede vincular este número. Utiliza otro."
  },
  "请刷新手机号状态后重试": {
    "zh-Hant": "請重新整理手機號碼狀態後重試",
    "en": "Refresh phone status and try again.",
    "ja": "電話番号の状態を更新して再試行してください。",
    "ko": "번호 상태를 새로고침한 후 다시 시도하세요.",
    "es": "Actualiza el estado del teléfono e inténtalo de nuevo."
  },
  "请先验证其他可用登录方式": {
    "zh-Hant": "請先驗證其他可用登入方式",
    "en": "Verify another available sign-in method first.",
    "ja": "先に他のログイン方法で認証してください。",
    "ko": "먼저 다른 로그인 수단을 인증하세요.",
    "es": "Verifica primero otro método de acceso disponible."
  },
  "操作状态已变化，请刷新后重新验证": {
    "zh-Hant": "操作狀態已變更，請重新整理後重新驗證",
    "en": "The operation state changed. Refresh and verify again.",
    "ja": "操作状態が変わりました。更新して再認証してください。",
    "ko": "작업 상태가 변경되었습니다. 새로고침 후 다시 인증하세요.",
    "es": "El estado ha cambiado. Actualiza y verifica de nuevo."
  },
  "验证码错误或已过期，请重新获取": {
    "zh-Hant": "驗證碼錯誤或已過期，請重新取得",
    "en": "The code is incorrect or expired. Request a new one.",
    "ja": "コードが違うか期限切れです。再取得してください。",
    "ko": "인증번호가 잘못되었거나 만료되었습니다. 새로 요청하세요.",
    "es": "El código es incorrecto o ha caducado. Solicita otro."
  },
  "验证码已过期，请重新获取": {
    "zh-Hant": "驗證碼已過期，請重新取得",
    "en": "The code expired. Request a new one.",
    "ja": "コードの有効期限が切れました。再取得してください。",
    "ko": "인증번호가 만료되었습니다. 새로 요청하세요.",
    "es": "El código ha caducado. Solicita otro."
  },
  "验证码已使用，请重新获取": {
    "zh-Hant": "驗證碼已使用，請重新取得",
    "en": "The code was already used. Request a new one.",
    "ja": "このコードは使用済みです。再取得してください。",
    "ko": "이미 사용한 인증번호입니다. 새로 요청하세요.",
    "es": "El código ya se ha utilizado. Solicita otro."
  },
  "短信服务暂时不可用，请稍后再试": {
    "zh-Hant": "簡訊服務暫時無法使用，請稍後重試",
    "en": "SMS is temporarily unavailable. Try again later.",
    "ja": "SMSは一時的に利用できません。後ほどお試しください。",
    "ko": "SMS 서비스를 일시적으로 사용할 수 없습니다. 나중에 시도하세요.",
    "es": "Los SMS no están disponibles temporalmente. Inténtalo más tarde."
  },
  "请求超时，请重新获取验证码或刷新状态": {
    "zh-Hant": "請求逾時，請重新取得驗證碼或重新整理狀態",
    "en": "Request timed out. Request a new code or refresh status.",
    "ja": "タイムアウトしました。コードの再取得か状態の更新を行ってください。",
    "ko": "요청 시간이 초과되었습니다. 인증번호를 다시 받거나 상태를 새로고침하세요.",
    "es": "La solicitud agotó el tiempo. Solicita otro código o actualiza el estado."
  },
  "网络连接失败，请检查网络后重试": {
    "zh-Hant": "網路連線失敗，請檢查網路後重試",
    "en": "Connection failed. Check your network and try again.",
    "ja": "接続できません。ネットワークを確認して再試行してください。",
    "ko": "연결하지 못했습니다. 네트워크를 확인한 후 다시 시도하세요.",
    "es": "Error de conexión. Revisa la red e inténtalo de nuevo."
  },
  "认证服务暂时不可用，请稍后再试": {
    "zh-Hant": "認證服務暫時無法使用，請稍後重試",
    "en": "Authentication is temporarily unavailable. Try again later.",
    "ja": "認証サービスを利用できません。後ほどお試しください。",
    "ko": "인증 서비스를 일시적으로 사용할 수 없습니다. 나중에 시도하세요.",
    "es": "La autenticación no está disponible temporalmente. Inténtalo más tarde."
  }
};
  global.SiteI18nAdditionalCatalog = Object.freeze(Object.fromEntries(
    Object.entries({ ...generatedCatalog, ...phoneAuthCatalog }).map(([sourceText, translations]) => [
      sourceText,
      Object.freeze({ ...translations, ...(reviewedLabelCatalog[sourceText] || {}) }),
    ]),
  ));
})(window);
