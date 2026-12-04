const copy = {
  title: ["成就中心", "成就中心", "Achievements", "実績センター", "업적 센터", "Logros"],
  entry: ["收藏徽章、查看解锁进度", "收藏徽章、查看解鎖進度", "Collect badges and track your progress", "バッジと達成状況を見る", "배지와 달성 진행률 보기", "Colecciona insignias y consulta tu progreso"],
  tagline: ["每一次探索，都值得收藏。", "每一次探索，都值得收藏。", "Every little discovery is worth keeping.", "小さな発見も、大切なコレクションに。", "작은 발견 하나하나를 소중히.", "Cada pequeño descubrimiento merece guardarse."],
  collection: ["徽章收藏", "徽章收藏", "Badge collection", "バッジコレクション", "배지 컬렉션", "Colección de insignias"],
  back: ["返回设置", "返回設定", "Back to settings", "設定に戻る", "설정으로 돌아가기", "Volver a ajustes"],
  count: ["已解锁 {earned} / {total}", "已解鎖 {earned} / {total}", "{earned} / {total} unlocked", "解除済み {earned} / {total}", "{earned} / {total}개 잠금 해제", "{earned} / {total} desbloqueados"],
  all: ["全部", "全部", "All", "すべて", "전체", "Todos"],
  recent: ["最近解锁", "最近解鎖", "Recent unlocks", "最近解除", "최근 잠금 해제", "Desbloqueados recientemente"],
  next: ["即将解锁", "即將解鎖", "Up next", "もうすぐ解除", "곧 잠금 해제", "Próximos"],
  category: ["分类", "分類", "Category", "カテゴリー", "카테고리", "Categoría"],
  conversation: ["对话", "對話", "Conversations", "会話", "대화", "Conversación"],
  exploration: ["探索", "探索", "Exploration", "探索", "탐험", "Exploración"],
  companionship: ["陪伴", "陪伴", "Companionship", "交流", "동행", "Compañía"],
  membership: ["会员", "會員", "Membership", "メンバーシップ", "멤버십", "Membresía"],
  limited: ["限时", "限時", "Limited", "期間限定", "기간 한정", "Limitado"],
  hidden: ["隐藏", "隱藏", "Hidden", "隠し実績", "숨은 업적", "Ocultos"],
  mystery: ["尚未揭晓", "尚未揭曉", "Still a mystery", "まだ秘密", "아직 비밀", "Aún es un misterio"],
  hiddenCount: ["{count} 项隐藏成就", "{count} 項隱藏成就", "{count} hidden achievements", "隠し実績 {count} 件", "숨은 업적 {count}개", "Logros ocultos: {count}"],
  unlocked: ["已解锁", "已解鎖", "Unlocked", "解除済み", "달성", "Desbloqueado"],
  locked: ["未解锁", "未解鎖", "Locked", "未解除", "잠김", "Bloqueado"],
  in_progress: ["进行中", "進行中", "In progress", "進行中", "진행 중", "En progreso"],
  upcoming: ["尚未开始", "尚未開始", "Upcoming", "開始前", "예정", "Próximamente"],
  ended: ["已结束", "已結束", "Ended", "終了", "종료됨", "Finalizado"],
  loading: ["正在读取成就…", "正在讀取成就…", "Loading achievements…", "実績を読み込み中…", "업적을 불러오는 중…", "Cargando logros…"],
  signIn: ["登录后查看成就", "登入後查看成就", "Sign in to see your achievements", "ログインして実績を見る", "로그인하여 업적 보기", "Inicia sesión para ver tus logros"],
  empty: ["这里暂时没有成就。", "這裡暫時沒有成就。", "No achievements here yet.", "この実績一覧はまだ空です。", "아직 업적이 없어요.", "Todavía no hay logros aquí."],
  offline: ["暂时无法同步成就。", "暫時無法同步成就。", "Achievements couldn't sync.", "実績を同期できませんでした。", "업적을 동기화할 수 없어요.", "No se pudieron sincronizar los logros."],
  retry: ["重试", "重試", "Retry", "再試行", "다시 시도", "Reintentar"],
  notifications: ["成就通知", "成就通知", "Achievement notifications", "実績のお知らせ", "업적 알림", "Notificaciones de logros"],
  preference: ["把新成就与补发成就汇总到同一封站内信。此设置会同步到你的账号。", "把新成就與補發成就彙總到同一封站內信。此設定會同步到你的帳號。", "Get one in-app letter for new and backfilled unlocks. This setting syncs to your account.", "新規・遡及実績をアプリ内の手紙にまとめます。設定はアカウントに同期されます。", "새 업적과 소급 업적을 편지 하나로 받아요. 계정에 설정이 동기화됩니다.", "Recibe una sola carta en la app con logros nuevos y retroactivos. El ajuste se sincroniza con tu cuenta."],
  saving: ["正在保存…", "正在儲存…", "Saving…", "保存中…", "저장 중…", "Guardando…"],
  saveError: ["未能保存，请重试。", "未能儲存，請重試。", "Couldn't save. Try again.", "保存できませんでした。", "저장할 수 없어요. 다시 시도해 주세요.", "No se pudo guardar. Inténtalo otra vez."],
  condition: ["解锁条件", "解鎖條件", "How to unlock", "解除条件", "잠금 해제 조건", "Cómo desbloquearlo"],
  earned: ["解锁时间", "解鎖時間", "Unlocked on", "解除日時", "잠금 해제 날짜", "Fecha de desbloqueo"],
  event: ["活动时间", "活動時間", "Event period", "開催期間", "이벤트 기간", "Período del evento"],
  close: ["关闭", "關閉", "Close", "閉じる", "닫기", "Cerrar"],
  drag: ["拖动徽章探索立体视角", "拖曳徽章探索立體視角", "Drag the badge to tilt it", "バッジをドラッグして傾ける", "배지를 드래그해 기울이세요", "Arrastra la insignia para inclinarla"],
  artLoading: ["正在加载徽章图案…", "正在載入徽章圖案…", "Loading badge artwork…", "バッジ画像を読み込み中…", "배지 이미지를 불러오는 중…", "Cargando la ilustración…"],
  artUnavailable: ["徽章图案暂不可用", "徽章圖案暫不可用", "Badge artwork unavailable", "バッジ画像を表示できません", "배지 이미지가 없어요", "Ilustración no disponible"],
  share: ["制作分享图", "製作分享圖", "Create share image", "共有画像を作成", "공유 이미지 만들기", "Crear imagen para compartir"],
  shareHint: ["分享图只包含徽章、名称与解锁时间，可选择保存或系统分享。", "分享圖只包含徽章、名稱與解鎖時間，可選擇儲存或系統分享。", "Includes only the badge, name, and unlock date. Save it or share through your device.", "バッジ・名称・解除日のみ含まれます。端末に保存するか共有できます。", "배지, 이름, 해제 날짜만 포함돼요. 저장하거나 기기의 공유 기능을 사용하세요.", "Solo incluye la insignia, el nombre y la fecha. Guárdala o usa la función de compartir de tu dispositivo."],
  preview: ["分享图预览", "分享圖預覽", "Share image preview", "共有画像のプレビュー", "공유 이미지 미리보기", "Vista previa de la imagen"],
  download: ["保存图片", "儲存圖片", "Save image", "画像を保存", "이미지 저장", "Guardar imagen"],
  systemShare: ["系统分享", "系統分享", "Share", "共有", "공유", "Compartir"],
  shareError: ["暂时无法分享，请尝试保存图片。", "暫時無法分享，請試著儲存圖片。", "Couldn't share. Try saving the image.", "共有できませんでした。画像の保存をお試しください。", "공유할 수 없어요. 이미지를 저장해 보세요.", "No se pudo compartir. Prueba a guardar la imagen."],
  letter: ["你有一封成就来信", "你有一封成就來信", "A letter about your achievements", "実績のお手紙が届きました", "업적 편지가 도착했어요", "Tienes una carta sobre tus logros"],
  gift: ["甬兽聚纪念成就已解锁", "甬獸聚紀念成就已解鎖", "Young Furever keepsake unlocked", "Young Furever 記念実績を解除", "Young Furever 기념 업적 달성", "Recuerdo de Young Furever desbloqueado"],
  giftConfirmed: ["兑换成功", "兌換成功", "Redeemed", "引き換え完了", "교환 완료", "Canje completado"],
  newCount: ["新解锁 {count} 项成就", "新解鎖 {count} 項成就", "New unlocks: {count}", "新規実績 {count} 件", "새 업적 {count}개", "Nuevos logros: {count}"],
  historical: ["补发 {count} 项历史成就", "補發 {count} 項歷史成就", "Backfilled unlocks: {count}", "遡及実績 {count} 件", "소급 업적 {count}개", "Logros retroactivos: {count}"],
  view: ["查看成就", "查看成就", "View achievements", "実績を見る", "업적 보기", "Ver logros"],
};

const languages = ["zh", "zh-Hant", "en", "ja", "ko", "es"];
const language = () => globalThis.SiteI18n?.getLanguage() ?? "zh";

export function achievementText(key, values = {}) {
  const index = languages.indexOf(language());
  return (copy[key]?.[index] ?? copy[key]?.[0] ?? "").replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

export function achievementContent(item) {
  const lang = language();
  const translated = lang === "zh-Hant" ? "zh" : lang;
  return item.texts?.[translated] ?? item.texts?.en ?? item.texts?.zh ?? {};
}

export function localizeAchievements(root) {
  root.querySelectorAll("[data-ach-i18n]").forEach(node => { node.textContent = achievementText(node.dataset.achI18n); });
}
