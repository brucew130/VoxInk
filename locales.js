const languages={'zh-Hans':'简体中文','zh-Hant':'繁體中文',en:'English',fr:'Français',es:'Español',ja:'日本語',de:'Deutsch'}
const codes=Object.keys(languages)
function preferred(){
 try{const saved=localStorage.getItem('shengjian.ui');if(codes.includes(saved))return saved}catch{}
 for(const tag of navigator.languages||[navigator.language]){
  const code=tag.split('-')[0]
  if(code==='zh')return /Hant|TW|HK|MO/i.test(tag)?'zh-Hant':'zh-Hans'
  if(codes.includes(code))return code
 }
 return 'en'
}
let ui=preferred()
const messages={
 brand:'声笺|聲箋|VoxNote|VoxNote|VoxNote|VoxNote|VoxNote',
 language:'界面语言|介面語言|Interface language|Langue de l’interface|Idioma de la interfaz|表示言語|Anzeigesprache',
 script:'普通话转写格式|國語轉寫格式|Mandarin output|Écriture du mandarin|Escritura del mandarín|中国語の表記|Mandarin-Schrift',
 simple:'简体中文|簡體中文|Simplified Chinese|Chinois simplifié|Chino simplificado|中国語（簡体字）|Chinesisch (vereinfacht)',
 traditional:'繁体中文|繁體中文|Traditional Chinese|Chinois traditionnel|Chino tradicional|中国語（繁体字）|Chinesisch (traditionell)',
 history:'历史记录|歷史紀錄|History|Historique|Historial|履歴|Verlauf',
 install:'安装应用|安裝應用程式|Install app|Installer l’application|Instalar aplicación|アプリをインストール|App installieren',
 phone:'手机扫码安装|手機掃碼安裝|Install on phone|Installer sur mobile|Instalar en el móvil|スマホにインストール|Auf dem Handy installieren',
 scan:'用手机相机扫码|使用手機相機掃描|Scan with your phone camera|Scannez avec votre téléphone|Escanea con la cámara del móvil|スマホのカメラで読み取る|Mit der Handykamera scannen',
 apple:'Safari → 分享 → 添加到主屏幕|Safari → 分享 → 加入主畫面|Safari → Share → Add to Home Screen|Safari → Partager → Sur l’écran d’accueil|Safari → Compartir → Añadir a pantalla de inicio|Safari → 共有 → ホーム画面に追加|Safari → Teilen → Zum Home-Bildschirm',
 android:'Chrome → 菜单 → 安装应用|Chrome → 選單 → 安裝應用程式|Chrome → Menu → Install app|Chrome → Menu → Installer l’application|Chrome → Menú → Instalar aplicación|Chrome → メニュー → アプリをインストール|Chrome → Menü → App installieren',
 setup:'首次联网加载约 40 MB。每台设备单独保存记录。|首次連網載入約 40 MB。每台裝置各自儲存紀錄。|The first download is about 40 MB. History stays on each device.|Premier téléchargement d’environ 40 Mo. Chaque appareil conserve son historique.|La primera descarga ocupa unos 40 MB. Cada dispositivo guarda su propio historial.|初回は約40 MBをダウンロードします。履歴は端末ごとに保存されます。|Erster Download ca. 40 MB. Jedes Gerät speichert seinen eigenen Verlauf.',
 mic:'录音|錄音|Record|Micro|Grabar|録音|Aufnahme',
 file:'导入|匯入|Import|Importer|Importar|読み込み|Import',
 start:'开始录音|開始錄音|Record|Enregistrer|Grabar|録音開始|Aufnehmen',
 append:'追加录音|接續錄音|Append audio|Poursuivre|Añadir audio|追加録音|Weiter aufnehmen',
 stop:'结束录音|結束錄音|Stop|Arrêter|Detener|停止|Stopp',
 pause:'暂停|暫停|Pause|Pause|Pausar|一時停止|Pause',
 resume:'继续|繼續|Resume|Reprendre|Reanudar|再開|Fortsetzen',
 drop:'选择或拖入音频|選取或拖入音訊|Choose or drop audio|Choisir ou déposer un fichier audio|Elige o arrastra un audio|音声ファイルを選択またはドロップ|Audiodatei wählen oder ablegen',
 text:'转写文本|轉寫文字|Transcript|Transcription|Transcripción|文字起こし|Transkript',
 placeholder:'录音或导入音频后，文字会显示在这里…|錄音或匯入音訊後，文字會顯示在這裡…|Record or import audio to see your transcript here…|Enregistrez ou importez un fichier audio pour afficher le texte…|Graba o importa audio para ver la transcripción aquí…|録音または音声を読み込むと、ここに文字が表示されます…|Audio aufnehmen oder importieren, um den Text hier zu sehen…',
 chars:'字|字|characters|caractères|caracteres|文字|Zeichen',
 copy:'复制|複製|Copy|Copier|Copiar|コピー|Kopieren',
 save:'导出 TXT|匯出 TXT|Export TXT|Exporter en TXT|Exportar TXT|TXT で保存|TXT exportieren',
 fresh:'新建转写|新增轉寫|New transcript|Nouvelle transcription|Nueva transcripción|新規作成|Neues Transkript',
 close:'关闭|關閉|Close|Fermer|Cerrar|閉じる|Schließen',
 remove:'删除|刪除|Delete|Supprimer|Eliminar|削除|Löschen',
 confirm:'永久删除这篇转写？|要永久刪除這篇轉寫嗎？|Permanently delete this transcript?|Supprimer définitivement cette transcription ?|¿Eliminar esta transcripción definitivamente?|この文字起こしを完全に削除しますか？|Dieses Transkript endgültig löschen?',
 empty:'暂无转写记录|尚無轉寫紀錄|No transcripts yet|Aucune transcription|Aún no hay transcripciones|まだ履歴がありません|Noch keine Transkripte',
 private:'音频在本机处理，记录仅保存在此浏览器|音訊在本機處理，紀錄僅存於此瀏覽器|Audio stays on this device. History is saved in this browser.|Audio traité sur cet appareil. Historique conservé dans ce navigateur.|El audio se procesa en este dispositivo. El historial se guarda en este navegador.|音声は端末内で処理し、履歴はこのブラウザに保存します。|Audio bleibt auf diesem Gerät. Der Verlauf wird im Browser gespeichert.',
 ready:'普通话模型已就绪|國語模型已就緒|Mandarin model ready|Modèle de mandarin prêt|Modelo de mandarín listo|中国語（標準語）の認識準備完了|Mandarin-Modell bereit',
 loading:'正在加载本地模型…|正在載入本機模型…|Loading local model…|Chargement du modèle…|Cargando modelo local…|モデルを読み込み中…|Lokales Modell wird geladen…',
 recording:'正在录音|錄音中|Recording|Enregistrement en cours|Grabando|録音中|Aufnahme läuft',
 paused:'已暂停|已暫停|Paused|En pause|En pausa|一時停止中|Pausiert',
 decoding:'正在读取音频…|正在讀取音訊…|Reading audio…|Lecture du fichier…|Leyendo audio…|音声を読み込み中…|Audio wird geladen…',
 working:'正在转写|轉寫中|Transcribing|Transcription en cours|Transcribiendo|文字起こし中|Transkription läuft',
 finalizing:'正在整理文本…|正在整理文字…|Finishing transcript…|Finalisation du texte…|Finalizando transcripción…|仕上げ中…|Text wird fertiggestellt…',
 connecting:'正在连接麦克风…|正在連接麥克風…|Connecting microphone…|Connexion au micro…|Conectando el micrófono…|マイクに接続中…|Mikrofon wird verbunden…',
 copied:'已复制|已複製|Copied|Copié|Copiado|コピーしました|Kopiert',
 manual:'请手动复制选中文本|請手動複製所選文字|Copy the selected text manually|Copiez le texte sélectionné|Copia el texto seleccionado|選択したテキストをコピーしてください|Markierten Text manuell kopieren',
 noSpeech:'未检测到语音|未偵測到語音|No speech detected|Aucune voix détectée|No se detectó voz|音声が検出されませんでした|Keine Sprache erkannt',
 permission:'请允许使用麦克风后重试|請允許使用麥克風後再試|Allow microphone access and try again|Autorisez le micro et réessayez|Permite el acceso al micrófono y vuelve a intentarlo|マイクを許可して再試行してください|Mikrofonzugriff erlauben und erneut versuchen',
 unavailable:'麦克风不可用，请检查设备和 HTTPS 连接|無法使用麥克風，請檢查裝置和 HTTPS 連線|Check your microphone and HTTPS connection|Vérifiez le micro et la connexion HTTPS|Comprueba el micrófono y la conexión HTTPS|マイクと HTTPS 接続を確認してください|Mikrofon und HTTPS-Verbindung prüfen',
 fail:'识别失败，请刷新重试|辨識失敗，請重新整理|Transcription failed. Reload and retry.|Échec de la transcription. Actualisez la page.|Error al transcribir. Recarga la página.|認識できません。再読み込みしてください。|Transkription fehlgeschlagen. Seite neu laden.',
 modelError:'模型加载失败，请刷新重试|模型載入失敗，請重新整理|Model unavailable. Reload to retry.|Modèle indisponible. Actualisez la page.|No se cargó el modelo. Recarga la página.|モデルを読み込めません。再読み込みしてください。|Modell nicht verfügbar. Seite neu laden.',
 format:'无法读取音频，请尝试 WAV 或 MP3|無法讀取音訊，請改用 WAV 或 MP3|Cannot read audio. Try WAV or MP3.|Audio illisible. Essayez WAV ou MP3.|No se pudo leer el audio. Prueba con WAV o MP3.|音声を読み込めません。WAV または MP3 をお試しください。|Audio unlesbar. WAV oder MP3 versuchen.',
 storage:'无法保存，请导出文本|無法儲存，請匯出文字|Could not save. Export your text.|Échec de la sauvegarde. Exportez le texte.|No se pudo guardar. Exporta el texto.|保存できません。テキストを書き出してください。|Speichern fehlgeschlagen. Text exportieren.',
 deleteError:'无法删除，请检查存储权限|無法刪除，請檢查儲存權限|Cannot delete. Check storage permissions.|Suppression impossible. Vérifiez les autorisations de stockage.|No se pudo eliminar. Revisa los permisos de almacenamiento.|削除できません。保存権限を確認してください。|Löschen fehlgeschlagen. Speicherzugriff prüfen.',
 offline:'离线缓存不可用|無法離線快取|Offline cache unavailable|Cache hors ligne indisponible|Caché sin conexión no disponible|オフライン保存ができません|Offline-Speicher nicht verfügbar',
 insecure:'实时录音需 HTTPS|即時錄音需要 HTTPS|Live recording requires HTTPS|Enregistrement en direct via HTTPS uniquement|La grabación en vivo requiere HTTPS|録音には HTTPS が必要です|Live-Aufnahme erfordert HTTPS'
}
const t=k=>messages[k].split('|')[codes.indexOf(ui)]
