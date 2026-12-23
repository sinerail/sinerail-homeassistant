/**
 * SineRail EM4-PoE Cockpit — Official Home Assistant Lovelace Card
 * Zero-dependency ES Module, HA Theme-Adaptive (Light/Dark), Telemetry | Energy & Billing | Alerts Tabs, HACS & Sections ready.
 * Version: 1.2.2
 */

const CARD_VERSION = '1.2.2';
const PH_COL_DARK = ['#F59E0B', '#38BDF8', '#A855F7', '#94A3B8'];
const PH_COL_LIGHT = ['#D97706', '#0284C7', '#7C3AED', '#64748B'];

const I18N = {
  en: {
    tab_tele: 'Telemetry', tab_eng: 'Energy & Billing', tab_alm: 'Alerts',
    eng_today: 'Today Bill & Usage', eng_cycle: 'Billing Cycle', eng_solar_yr: 'Solar & Annual', eng_tier: 'Progressive Tier & Rate',
    eng_cost: 'Cost', eng_cred: 'Credit', eng_sol: 'Solar Yield', eng_self: 'Self-Use', eng_yr_imp: 'Year Import',
    eng_rate: 'Rate', eng_chart: '7-Day Energy History', eng_ch_e: 'Per-Circuit Cumulative Energy', eng_no_hist: 'Waiting for 7-day history...',
    ed_m_eng: 'Energy & Billing Only',
    ed_m_tele: 'Telemetry Only', ed_m_compact: 'Compact Summary',
    dem_t: '15-Min Demand & Peak Demand', dem_15m: '15-Min Demand', dem_pk_td: 'Today Peak', dem_pk_cy: 'Cycle Peak',
    fw_upd: 'UPDATE',
    tot_pwr_scope: 'Total Power & Live Oscilloscope',
    sc_tot: 'Total', sc_ph: 'Per-Phase', load_bal: '3-Phase Load Balance',
    pf_freq: 'Power Factor & Grid Frequency', sys_pf: 'System PF', line_freq: 'Line Frequency',
    energy_acc: 'Bidirectional Energy Accumulator', e_imp: 'Energy Import', e_exp: 'Energy Export', net: 'Net',
    phasor: 'Vector Phasor Analyzer',
    dir_imp: 'IMPORT', dir_exp: 'EXPORT', st_live: 'LIVE', st_out: 'OUTAGE',
    m_v: 'Voltage', m_i: 'Current', m_pf: 'PF · Angle', m_in: 'In / Max Ph', m_pwr: 'Power / PF', m_va: 'Apparent',
    n_bal: 'Balanced', n_high: 'High', all_ok: 'ALL OK', alm_active: 'ACTIVE',
    alm_matrix: 'On-Board Electrical Alarm Matrix (7 Real-Time Monitors)',
    alm_ev_t: 'Latest Electrical Alarm Event', alm_diag_t: 'Device Diagnostics & Remote Maintenance',
    ev_type: 'Event Type', ev_sev: 'Severity', ev_ch: 'Channel', ev_val: 'Measured', ev_msg: 'Description', ev_ts: 'Triggered',
    btn_clr_e: 'Clear Energy', btn_rst_afe: 'Reset AFE', btn_reboot: 'Reboot Meter',
    cfm_act: 'Send remote command to SineRail EM4-PoE?',
    wiring: 'Wiring', diag_cal: 'Calibration', diag_spi: 'SPI Errors', diag_rst: 'AFE Resets', diag_up: 'Uptime', diag_wifi: 'Wi-Fi RSSI',
    no_ev: 'No recent alarm events recorded.',
    no_dev: 'No SineRail EM4-PoE entities found. Select a device in card settings.',
    a_outage: 'Grid Outage', a_phase_loss: 'Phase Loss', a_voltage: 'Voltage Out of Range',
    a_unbal: 'Unbalance / Neutral High', a_overload: 'Overload (I / P)',
    a_wiring: 'Wiring / Sense Fault', a_afe: 'Device AFE Fault',
    ed_dev: 'SineRail EM4-PoE Device', ed_auto: 'Auto-detect first SineRail EM4-PoE',
    ed_title: 'Custom Header Title (optional)',
    ed_theme: 'Color Theme', ed_th_auto: 'Follow Home Assistant (Recommended)', ed_th_light: 'Light', ed_th_dark: 'Dark',
    ed_mode: 'View Layout', ed_m_tabs: 'Tabs: Telemetry | Energy & Billing | Alerts (Default)', ed_m_comb: 'Combined: Telemetry + Energy + Alerts', ed_m_alm: 'Alerts Only',
    ed_lang: 'Language', ed_lang_auto: 'Follow Home Assistant',
    ed_hdr: 'Show Card Header', ed_alm: 'Show Telemetry Alarm Banner', ed_cmp: 'Compact Padding',
    ph_a: 'Phase A', ph_b: 'Phase B', ph_c: 'Phase C', ph_n: 'Neutral',
    ph_leg: 'CCW ↺ · Solid=V · Dashed=I (CW=Lag)', sc_now: 'NOW', sc_wait: 'Waiting for telemetry...',
    b_ok: 'OK', b_alm: 'ALERT', b_hi: 'HIGH', b_act: 'ACTIVE', m_rms: '— (RMS)', unb: 'Unb'
  },
  de: {
    tab_tele: 'Messwerte', tab_eng: 'Energie & Kosten', tab_alm: 'Alarme',
    eng_today: 'Heute Verbrauch & Kosten', eng_cycle: 'Abrechnungszeitraum', eng_solar_yr: 'Solar & Jahr', eng_tier: 'Staffel & Tarif',
    eng_cost: 'Kosten', eng_cred: 'Vergütung', eng_sol: 'Solarertrag', eng_self: 'Eigenverbrauch', eng_yr_imp: 'Jahresbezug',
    eng_rate: 'Tarif', eng_chart: '7-Tage-Energieverlauf', eng_ch_e: 'Kumulierte Energie je Kreis', eng_no_hist: 'Warte auf 7-Tage-Historie...',
    ed_m_eng: 'Nur Energie & Kosten',
    ed_m_tele: 'Nur Messwerte', ed_m_compact: 'Kompaktübersicht',
    dem_t: '15-Min-Bedarf & Spitzenlast', dem_15m: '15-Min-Bedarf', dem_pk_td: 'Tages-Spitze', dem_pk_cy: 'Zyklus-Spitze',
    fw_upd: 'UPDATE',
    tot_pwr_scope: 'Gesamtwirkleistung & Live-Oszilloskop',
    sc_tot: 'Gesamt', sc_ph: 'Je Phase', load_bal: 'Dreiphasen-Lastverteilung',
    pf_freq: 'Leistungsfaktor & Netzfrequenz', sys_pf: 'System-cos φ', line_freq: 'Netzfrequenz',
    energy_acc: 'Zweirichtungs-Energiezähler', e_imp: 'Bezug (Import)', e_exp: 'Einspeisung (Export)', net: 'Saldo',
    phasor: 'Zeigerdiagramm-Analysator',
    dir_imp: 'BEZUG', dir_exp: 'EINSPEISUNG', st_live: 'NETZ OK', st_out: 'NETZAUSFALL',
    m_v: 'Spannung', m_i: 'Strom', m_pf: 'cos φ · Winkel', m_in: 'In / Max Ph', m_pwr: 'Leistung / PF', m_va: 'Scheinleistung',
    n_bal: 'Symmetrisch', n_high: 'Hoch', all_ok: 'ALLES OK', alm_active: 'AKTIV',
    alm_matrix: 'Geräteinterne Elektrische Alarm-Matrix (7 Echtzeit-Wächter)',
    alm_ev_t: 'Letztes elektrisches Alarmereignis', alm_diag_t: 'Gerätediagnose & Fernwartung',
    ev_type: 'Ereignistyp', ev_sev: 'Stufe', ev_ch: 'Kanal', ev_val: 'Messwert', ev_msg: 'Meldung', ev_ts: 'Zeitpunkt',
    btn_clr_e: 'Zähler nullen', btn_rst_afe: 'AFE Reset', btn_reboot: 'Neustart',
    cfm_act: 'Fernbefehl an SineRail EM4-PoE senden?',
    wiring: 'Verdrahtung', diag_cal: 'Kalibrierung', diag_spi: 'SPI-Fehler', diag_rst: 'AFE-Resets', diag_up: 'Laufzeit', diag_wifi: 'WLAN-Signal',
    no_ev: 'Keine aktuellen Alarmereignisse aufgezeichnet.',
    no_dev: 'Keine SineRail EM4-PoE Entitäten gefunden. Gerät in den Kartenoptionen wählen.',
    a_outage: 'Netzausfall', a_phase_loss: 'Phasenausfall', a_voltage: 'Über-/Unterspannung',
    a_unbal: 'Unsymmetrie / N-Leiter', a_overload: 'Überlast (I / P)',
    a_wiring: 'Verdrahtung / Messfehler', a_afe: 'AFE-Hardwarefehler',
    ed_dev: 'SineRail EM4-PoE Gerät', ed_auto: 'Automatisch erstes SineRail-Gerät',
    ed_title: 'Benutzerdefinierter Titel (optional)',
    ed_theme: 'Farbschema', ed_th_auto: 'Home Assistant folgen (Empfohlen)', ed_th_light: 'Hell', ed_th_dark: 'Dunkel',
    ed_mode: 'Ansichtsmodus', ed_m_tabs: 'Tabs: Messwerte | Energie & Tarif | Alarme (Standard)', ed_m_comb: 'Kombiniert: Messwerte + Energie + Alarme', ed_m_alm: 'Nur Alarme',
    ed_lang: 'Sprache', ed_lang_auto: 'Home Assistant folgen',
    ed_hdr: 'Kopfzeile anzeigen', ed_alm: 'Alarm-Banner anzeigen', ed_cmp: 'Kompaktes Layout',
    ph_a: 'Phase A', ph_b: 'Phase B', ph_c: 'Phase C', ph_n: 'Neutralleiter',
    ph_leg: 'GGZ ↺ · Voll=U · Gestrichelt=I (UZS=ind.)', sc_now: 'JETZT', sc_wait: 'Warte auf Messwerte...',
    b_ok: 'OK', b_alm: 'ALARM', b_hi: 'HOCH', b_act: 'AKTIV', m_rms: '— (Eff.)', unb: 'Unsym.'
  },
  fr: {
    tab_tele: 'Télémesure', tab_eng: 'Énergie & Facture', tab_alm: 'Alertes',
    eng_today: 'Aujourd’hui', eng_cycle: 'Période de facturation', eng_solar_yr: 'Solaire & Année', eng_tier: 'Tranche & Tarif',
    eng_cost: 'Coût', eng_cred: 'Crédit', eng_sol: 'Production solaire', eng_self: 'Autoconso.', eng_yr_imp: 'Soutirage annuel',
    eng_rate: 'Tarif', eng_chart: 'Historique énergie 7 jours', eng_ch_e: 'Énergie cumulée par circuit', eng_no_hist: 'En attente d’historique 7j...',
    ed_m_eng: 'Énergie & Facture uniquement',
    ed_m_tele: 'Télémesure uniquement', ed_m_compact: 'Résumé compact',
    dem_t: 'Demande 15 min & Pics', dem_15m: 'Demande 15 min', dem_pk_td: 'Pic du jour', dem_pk_cy: 'Pic du cycle',
    fw_upd: 'MAJ',
    tot_pwr_scope: 'Puissance active totale & Oscilloscope',
    sc_tot: 'Total', sc_ph: 'Par phase', load_bal: 'Équilibrage des charges 3Φ',
    pf_freq: 'Facteur de puissance & Fréquence', sys_pf: 'cos φ système', line_freq: 'Fréquence réseau',
    energy_acc: 'Compteur d’énergie bidirectionnel', e_imp: 'Soutirage', e_exp: 'Injection', net: 'Net',
    phasor: 'Diagramme vectoriel (Phaseurs)',
    dir_imp: 'SOUTIRAGE', dir_exp: 'INJECTION', st_live: 'EN LIGNE', st_out: 'COUPURE',
    m_v: 'Tension', m_i: 'Courant', m_pf: 'FP · Angle', m_in: 'In / Ph Max', m_pwr: 'Puissance / FP', m_va: 'Apparente',
    n_bal: 'Équilibré', n_high: 'Élevé', all_ok: 'NORMAL', alm_active: 'ACTIF',
    alm_matrix: 'Matrice d’alarmes électriques embarquées (7 moniteurs)',
    alm_ev_t: 'Dernier événement électrique', alm_diag_t: 'Diagnostics & Maintenance à distance',
    ev_type: 'Type', ev_sev: 'Gravité', ev_ch: 'Canal', ev_val: 'Valeur', ev_msg: 'Description', ev_ts: 'Horodatage',
    btn_clr_e: 'RAZ Énergie', btn_rst_afe: 'Reset AFE', btn_reboot: 'Redémarrer',
    cfm_act: 'Envoyer cette commande au compteur SineRail EM4-PoE ?',
    wiring: 'Câblage', diag_cal: 'Étalonnage', diag_spi: 'Err SPI', diag_rst: 'Resets AFE', diag_up: 'Disponibilité', diag_wifi: 'Signal Wi-Fi',
    no_ev: 'Aucun événement d’alarme récent.',
    no_dev: 'Aucune entité SineRail EM4-PoE détectée. Sélectionnez un appareil.',
    a_outage: 'Coupure secteur', a_phase_loss: 'Perte de phase', a_voltage: 'Tension hors plage',
    a_unbal: 'Déséquilibre / Neutre', a_overload: 'Surcharge (I / P)',
    a_wiring: 'Défaut câblage / mesure', a_afe: 'Défaut matériel AFE',
    ed_dev: 'Appareil SineRail EM4-PoE', ed_auto: 'Détection auto du 1er SineRail',
    ed_title: 'Titre personnalisé (optionnel)',
    ed_theme: 'Thème', ed_th_auto: 'Suivre Home Assistant (Recommandé)', ed_th_light: 'Clair', ed_th_dark: 'Sombre',
    ed_mode: 'Disposition', ed_m_tabs: 'Onglets : Télémesure | Énergie & Facture | Alertes', ed_m_comb: 'Combiné : Télémesure + Énergie + Alertes', ed_m_alm: 'Alertes uniquement',
    ed_lang: 'Langue', ed_lang_auto: 'Suivre Home Assistant',
    ed_hdr: 'Afficher l’en-tête', ed_alm: 'Afficher le bandeau d’alarme', ed_cmp: 'Mode compact',
    ph_a: 'Phase A', ph_b: 'Phase B', ph_c: 'Phase C', ph_n: 'Neutre',
    ph_leg: 'Antihoraire ↺ · Plein=U · Pointillé=I (Retard)', sc_now: 'MAINT.', sc_wait: 'En attente de télémesure...',
    b_ok: 'OK', b_alm: 'ALERTE', b_hi: 'ÉLEVÉ', b_act: 'ACTIF', m_rms: '— (RMS)', unb: 'Déséq.'
  },
  es: {
    tab_tele: 'Telemetría', tab_eng: 'Energía y Factura', tab_alm: 'Alertas',
    eng_today: 'Hoy · Consumo y Coste', eng_cycle: 'Ciclo de facturación', eng_solar_yr: 'Solar y Año', eng_tier: 'Tramo y Tarifa',
    eng_cost: 'Coste', eng_cred: 'Compensación', eng_sol: 'Generación solar', eng_self: 'Autoconsumo', eng_yr_imp: 'Consumo anual',
    eng_rate: 'Precio', eng_chart: 'Historial de energía (7 días)', eng_ch_e: 'Energía acumulada por circuito', eng_no_hist: 'Esperando historial de 7 días...',
    ed_m_eng: 'Solo Energía y Factura',
    ed_m_tele: 'Solo Telemetría', ed_m_compact: 'Resumen compacto',
    dem_t: 'Demanda 15 min y Picos', dem_15m: 'Demanda 15 min', dem_pk_td: 'Pico hoy', dem_pk_cy: 'Pico ciclo',
    fw_upd: 'ACT.',
    tot_pwr_scope: 'Potencia activa total y Osciloscopio',
    sc_tot: 'Total', sc_ph: 'Por fase', load_bal: 'Equilibrio de carga trifásica',
    pf_freq: 'Factor de potencia y Frecuencia', sys_pf: 'FP sistema', line_freq: 'Frecuencia de red',
    energy_acc: 'Acumulador de energía bidireccional', e_imp: 'Importada', e_exp: 'Exportada', net: 'Neta',
    phasor: 'Analizador fasorial vectorial',
    dir_imp: 'CONSUMO', dir_exp: 'EXCEDENTE', st_live: 'EN LÍNEA', st_out: 'CORTE',
    m_v: 'Tensión', m_i: 'Corriente', m_pf: 'FP · Ángulo', m_in: 'In / Fase Máx', m_pwr: 'Potencia / FP', m_va: 'Aparente',
    n_bal: 'Equilibrado', n_high: 'Alto', all_ok: 'TODO OK', alm_active: 'ACTIVA',
    alm_matrix: 'Matriz de alarmas eléctricas integradas (7 monitores)',
    alm_ev_t: 'Último evento de alarma eléctrica', alm_diag_t: 'Diagnóstico y mantenimiento remoto',
    ev_type: 'Tipo', ev_sev: 'Nivel', ev_ch: 'Canal', ev_val: 'Valor', ev_msg: 'Mensaje', ev_ts: 'Hora',
    btn_clr_e: 'Reiniciar Energía', btn_rst_afe: 'Reiniciar AFE', btn_reboot: 'Reiniciar Medidor',
    cfm_act: '¿Enviar comando remoto a SineRail EM4-PoE?',
    wiring: 'Cableado', diag_cal: 'Calibración', diag_spi: 'Err SPI', diag_rst: 'Resets AFE', diag_up: 'Actividad', diag_wifi: 'Señal Wi-Fi',
    no_ev: 'Sin eventos de alarma recientes.',
    no_dev: 'No se encontraron entidades SineRail EM4-PoE. Seleccione un dispositivo.',
    a_outage: 'Corte de red', a_phase_loss: 'Pérdida de fase', a_voltage: 'Tensión fuera de rango',
    a_unbal: 'Desequilibrio / Neutro', a_overload: 'Sobrecarga (I / P)',
    a_wiring: 'Fallo cableado / sensor', a_afe: 'Fallo hardware AFE',
    ed_dev: 'Dispositivo SineRail EM4-PoE', ed_auto: 'Autodetectar primer SineRail',
    ed_title: 'Título personalizado (opcional)',
    ed_theme: 'Tema visual', ed_th_auto: 'Seguir Home Assistant (Recomendado)', ed_th_light: 'Claro', ed_th_dark: 'Oscuro',
    ed_mode: 'Modo de vista', ed_m_tabs: 'Pestañas: Telemetría | Energía y Factura | Alertas', ed_m_comb: 'Combinado: Telemetría + Energía + Alertas', ed_m_alm: 'Solo Alertas',
    ed_lang: 'Idioma', ed_lang_auto: 'Seguir Home Assistant',
    ed_hdr: 'Mostrar cabecera', ed_alm: 'Mostrar aviso de alarma', ed_cmp: 'Modo compacto',
    ph_a: 'Fase A', ph_b: 'Fase B', ph_c: 'Fase C', ph_n: 'Neutro',
    ph_leg: 'Antihorario ↺ · Continua=V · Discontinua=I (Retraso)', sc_now: 'AHORA', sc_wait: 'Esperando telemetría...',
    b_ok: 'OK', b_alm: 'ALERTA', b_hi: 'ALTO', b_act: 'ACTIVA', m_rms: '— (RMS)', unb: 'Des.'
  },
  ko: {
    tab_tele: '실시간 계측', tab_eng: '전력량 · 요금', tab_alm: '경보 센터',
    eng_today: '오늘 사용량 · 요금', eng_cycle: '당월 검침주기', eng_solar_yr: '태양광 · 연간', eng_tier: '누진 단계 · 단가',
    eng_cost: '요금', eng_cred: '정산/절감', eng_sol: '태양광 발전', eng_self: '자가소비', eng_yr_imp: '연간 수전',
    eng_rate: '단가', eng_chart: '최근 7일 전력량 추이', eng_ch_e: '회로별 누적 전력량', eng_no_hist: '7일 이력 데이터 대기 중...',
    ed_m_eng: '전력량 · 요금만 표시',
    ed_m_tele: '실시간 계측만 표시', ed_m_compact: '컴팩트 요약',
    dem_t: '15분 수요전력 및 최대수요', dem_15m: '15분 수요전력', dem_pk_td: '오늘 최대', dem_pk_cy: '청구 최대',
    fw_upd: '업데이트',
    tot_pwr_scope: '총 유효전력 및 실시간 파형',
    sc_tot: '합계', sc_ph: '각 상별', load_bal: '3상 부하 평형 비율',
    pf_freq: '역률 및 계통 주파수', sys_pf: '종합 역률', line_freq: '계통 주파수',
    energy_acc: '양방향 누적 전력량계', e_imp: '수전 (Import)', e_exp: '송전 (Export)', net: '순 전력량',
    phasor: '벡터 페이저 분석기',
    dir_imp: '수전', dir_exp: '송전', st_live: '정상', st_out: '정전',
    m_v: '전압', m_i: '전류', m_pf: '역률 · 위상각', m_in: '중성선 / 최대상', m_pwr: '전력 / 역률', m_va: '피상전력',
    n_bal: '평형', n_high: '과전류', all_ok: '정상', alm_active: '경보',
    alm_matrix: '온보드 실시간 전기 경보 매트릭스 (7종)',
    alm_ev_t: '최근 전기 경보 이벤트', alm_diag_t: '장치 진단 및 원격 제어',
    ev_type: '유형', ev_sev: '심각도', ev_ch: '채널', ev_val: '측정값', ev_msg: '상세 내용', ev_ts: '발생 시각',
    btn_clr_e: '전력량 초기화', btn_rst_afe: 'AFE 리셋', btn_reboot: '계량기 재부팅',
    cfm_act: 'SineRail EM4-PoE에 원격 명령을 전송하시겠습니까?',
    wiring: '배선 진단', diag_cal: '교정 상태', diag_spi: 'SPI 오류', diag_rst: 'AFE 리셋', diag_up: '가동시간', diag_wifi: 'Wi-Fi 신호',
    no_ev: '기록된 최근 경보 이벤트가 없습니다.',
    no_dev: 'SineRail EM4-PoE 엔티티를 찾을 수 없습니다. 카드 설정에서 장치를 선택하세요.',
    a_outage: '계통 정전', a_phase_loss: '결상', a_voltage: '전압 이상',
    a_unbal: '불평형 / 중성선 과전류', a_overload: '과부하 (전류/전력)',
    a_wiring: '배선 / 전압감지 이상', a_afe: 'AFE 하드웨어 오류',
    ed_dev: 'SineRail EM4-PoE 장치', ed_auto: '첫 번째 SineRail 장치 자동 감지',
    ed_title: '사용자 지정 제목 (선택)',
    ed_theme: '테마', ed_th_auto: 'Home Assistant 설정 따르기 (권장)', ed_th_light: '라이트', ed_th_dark: '다크',
    ed_mode: '화면 구성', ed_m_tabs: '탭 전환: 계측 | 전력·요금 | 경보 센터', ed_m_comb: '통합 보기: 계측 + 전력·요금 + 경보', ed_m_alm: '경보 센터만 표시',
    ed_lang: '언어', ed_lang_auto: 'Home Assistant 언어 따르기',
    ed_hdr: '헤더 표시', ed_alm: '경보 배너 표시', ed_cmp: '컴팩트 여백',
    ph_a: 'A상', ph_b: 'B상', ph_c: 'C상', ph_n: '중성선',
    ph_leg: '반시계 ↺ · 실선=전압 · 점선=전류 (시계=지상)', sc_now: '현재', sc_wait: '계측 데이터 대기 중...',
    b_ok: '정상', b_alm: '경보', b_hi: '과전류', b_act: '발생', m_rms: '— (실효값)', unb: '불평형'
  },
  ja: {
    tab_tele: 'リアルタイム計測', tab_eng: '電力量・料金', tab_alm: 'アラーム',
    eng_today: '本日の電力量・料金', eng_cycle: '請求期間', eng_solar_yr: '発電・年間', eng_tier: '段階料金・単価',
    eng_cost: '電気代', eng_cred: '売電収入', eng_sol: '太陽光発電', eng_self: '自家消費率', eng_yr_imp: '年間買電',
    eng_rate: '現在単価', eng_chart: '過去7日間の電力量推移', eng_ch_e: '回路別積算電力量', eng_no_hist: '7日間履歴データ待機中...',
    ed_m_eng: '電力量・料金のみ',
    ed_m_tele: 'リアルタイム計測のみ', ed_m_compact: 'コンパクト要約',
    dem_t: '15分デマンドと最大需要', dem_15m: '15分デマンド', dem_pk_td: '本日最大', dem_pk_cy: '期間最大',
    fw_upd: '更新',
    tot_pwr_scope: '合計有効電力 ＆ ライブ波形',
    sc_tot: '合計', sc_ph: '相別', load_bal: '三相負荷バランス',
    pf_freq: '力率 ＆ 系統周波数', sys_pf: '総合力率', line_freq: '系統周波数',
    energy_acc: '双方向積算電力量計', e_imp: '買電 (Import)', e_exp: '売電 (Export)', net: '正味',
    phasor: 'ベクトルフェーザ解析',
    dir_imp: '買電', dir_exp: '売電', st_live: '通電中', st_out: '停電',
    m_v: '電圧', m_i: '電流', m_pf: '力率 · 位相角', m_in: '中性線 / 最大相', m_pwr: '電力 / 力率', m_va: '皮相電力',
    n_bal: '平衡', n_high: '過電流', all_ok: '正常', alm_active: '発生中',
    alm_matrix: 'オンボード電気アラーム監視マトリクス (7項目)',
    alm_ev_t: '最新の電気アラームイベント', alm_diag_t: 'ハードウェア診断 ＆ リモート操作',
    ev_type: 'イベント', ev_sev: '重要度', ev_ch: 'チャネル', ev_val: '実測値', ev_msg: 'メッセージ', ev_ts: '発生時刻',
    btn_clr_e: '電力量クリア', btn_rst_afe: 'AFE リセット', btn_reboot: '本体再起動',
    cfm_act: 'SineRail EM4-PoE にリモートコマンドを送信しますか？',
    wiring: '配線診断', diag_cal: '工場校正', diag_spi: 'SPIエラー', diag_rst: 'AFEリセット', diag_up: '稼働時間', diag_wifi: 'Wi-Fi 強度',
    no_ev: '最近のアラームイベントはありません。',
    no_dev: 'SineRail EM4-PoE エンティティが見つかりません。設定でデバイスを選択してください。',
    a_outage: '系統停電', a_phase_loss: '欠相', a_voltage: '過電圧・不足電圧',
    a_unbal: '不平衡 / 中性線過電流', a_overload: '過負荷 (電流・電力)',
    a_wiring: '配線・電圧検出異常', a_afe: 'AFE ハードウェア異常',
    ed_dev: 'SineRail EM4-PoE デバイス', ed_auto: '最初の SineRail デバイスを自動検出',
    ed_title: 'カスタムタイトル (任意)',
    ed_theme: 'テーマ', ed_th_auto: 'Home Assistant に従う (推奨)', ed_th_light: 'ライト', ed_th_dark: 'ダーク',
    ed_mode: 'レイアウト', ed_m_tabs: 'タブ切替: 計測 | 電力量・料金 | アラーム', ed_m_comb: '同時表示: 計測 + 電力量 + アラーム', ed_m_alm: 'アラームのみ',
    ed_lang: '言語', ed_lang_auto: 'Home Assistant に従う',
    ed_hdr: 'ヘッダーを表示', ed_alm: 'アラームバナーを表示', ed_cmp: 'コンパクト余白',
    ph_a: 'A相', ph_b: 'B相', ph_c: 'C相', ph_n: '中性線',
    ph_leg: '反時計 ↺ · 実線=電圧 · 破線=電流 (時計=遅れ)', sc_now: '現在', sc_wait: '計測データ待機中...',
    b_ok: '正常', b_alm: '警報', b_hi: '過電流', b_act: '発生', m_rms: '— (実効値)', unb: '不平衡'
  },
  'zh-CN': {
    tab_tele: '实时遥测', tab_eng: '电量账单', tab_alm: '告警中心',
    eng_today: '今日电量与电费', eng_cycle: '本期账单统计', eng_solar_yr: '发电与年度累计', eng_tier: '阶梯进度与电价',
    eng_cost: '购电费', eng_cred: '上网收益', eng_sol: '光伏发电', eng_self: '自发自用', eng_yr_imp: '本年购电',
    eng_rate: '当前电价', eng_chart: '近 7 日电量趋势（购电 / 上网·发电）', eng_ch_e: '分相 / 分路累计电度', eng_no_hist: '等待近 7 日历史数据...',
    ed_m_eng: '仅电量账单卡片',
    ed_m_tele: '仅实时遥测', ed_m_compact: '精简概览模式',
    dem_t: '15 分钟需量与最大需量', dem_15m: '15 分钟需量', dem_pk_td: '今日最大', dem_pk_cy: '本周期最大',
    fw_upd: '有更新',
    tot_pwr_scope: '总有功功率与实时功率波形',
    sc_tot: '总功率', sc_ph: '分相', load_bal: '三相负载平衡占比',
    pf_freq: '功率因数与电网频率', sys_pf: '综合功率因数', line_freq: '电网频率',
    energy_acc: '双向累计电能计量', e_imp: '正向购电', e_exp: '反向并网', net: '净电度',
    phasor: '矢量相量分析仪',
    dir_imp: '正向用电', dir_exp: '反向并网', st_live: '市电正常', st_out: '市电停电',
    m_v: '相电压', m_i: '电流', m_pf: '功率因数 · 相角', m_in: '零线 / 最大相', m_pwr: '功率 / 因数', m_va: '视在功率',
    n_bal: '三相平衡', n_high: '零线偏高', all_ok: '运行正常', alm_active: '项告警',
    alm_matrix: '板端实时电气告警监测矩阵（7 项 Core 1 去抖保护）',
    alm_ev_t: '最新电气告警事件', alm_diag_t: '硬件健康诊断与远程维护',
    ev_type: '事件类型', ev_sev: '严重级别', ev_ch: '通道', ev_val: '实测值', ev_msg: '事件描述', ev_ts: '触发时间',
    btn_clr_e: '清零电度', btn_rst_afe: '复位 AFE', btn_reboot: '重启电表',
    cfm_act: '确定向 SineRail EM4-PoE 发送该远程操作指令？',
    wiring: '接线诊断', diag_cal: '出厂校准', diag_spi: 'SPI 误码', diag_rst: 'AFE 复位', diag_up: '运行时长', diag_wifi: 'Wi-Fi 信号',
    no_ev: '暂无近期电气告警事件。',
    no_dev: '未检测到 SineRail EM4-PoE 实体，请在卡片编辑中选择设备。',
    a_outage: '电网停电', a_phase_loss: '单相 / 两相缺相', a_voltage: '电压越限 (过/欠压)',
    a_unbal: '三相不平衡 / 零线过流', a_overload: '过流 / 过功率预警',
    a_wiring: '接线 / 电压采样异常', a_afe: '计量芯片 AFE 故障',
    ed_dev: 'SineRail EM4-PoE 设备', ed_auto: '自动匹配首台 SineRail EM4-PoE',
    ed_title: '自定义标题（可选）',
    ed_theme: '配色主题', ed_th_auto: '自动跟随 Home Assistant（推荐）', ed_th_light: '浅色主题', ed_th_dark: '深色黑金主题',
    ed_mode: '展示模式', ed_m_tabs: '页签切换：实时遥测 | 电量账单 | 告警中心（默认）', ed_m_comb: '同屏展示：遥测 + 电量账单 + 告警中心', ed_m_alm: '仅告警中心卡片',
    ed_lang: '显示语言', ed_lang_auto: '自动跟随 Home Assistant',
    ed_hdr: '显示卡片顶栏', ed_alm: '在遥测页显示紧急告警横幅', ed_cmp: '紧凑边距模式',
    ph_a: 'A 相', ph_b: 'B 相', ph_c: 'C 相', ph_n: '零线',
    ph_leg: '逆时针 ↺ · 实线=电压 · 虚线=电流 (顺时针=滞后)', sc_now: '实时', sc_wait: '等待遥测数据...',
    b_ok: '正常', b_alm: '告警', b_hi: '偏高', b_act: '触发中', m_rms: '— (有效值)', unb: '不平衡'
  },
  'zh-TW': {
    tab_tele: '即時遙測', tab_eng: '電量帳單', tab_alm: '告警中心',
    eng_today: '今日電量與電費', eng_cycle: '本期帳單統計', eng_solar_yr: '發電與年度累計', eng_tier: '階梯進度與電價',
    eng_cost: '購電費', eng_cred: '售電收益', eng_sol: '太陽能發電', eng_self: '自發自用', eng_yr_imp: '本年購電',
    eng_rate: '目前電價', eng_chart: '近 7 日電量趨勢（購電 / 售電·發電）', eng_ch_e: '分相 / 分路累計電度', eng_no_hist: '等待近 7 日歷史資料...',
    ed_m_eng: '僅電量帳單卡片',
    ed_m_tele: '僅即時遙測', ed_m_compact: '精簡概覽模式',
    dem_t: '15 分鐘需量與最大需量', dem_15m: '15 分鐘需量', dem_pk_td: '今日最大', dem_pk_cy: '本週期最大',
    fw_upd: '有更新',
    tot_pwr_scope: '總實功功率與即時波形',
    sc_tot: '總功率', sc_ph: '分相', load_bal: '三相負載平衡比例',
    pf_freq: '功率因數與電網頻率', sys_pf: '綜合功率因數', line_freq: '電網頻率',
    energy_acc: '雙向累計電能計量', e_imp: '正向購電', e_exp: '反向併網', net: '淨電度',
    phasor: '向量相量分析儀',
    dir_imp: '正向用電', dir_exp: '反向併網', st_live: '市電正常', st_out: '市電停電',
    m_v: '相電壓', m_i: '電流', m_pf: '功率因數 · 相角', m_in: '中性線 / 最大相', m_pwr: '功率 / 因數', m_va: '視在功率',
    n_bal: '三相平衡', n_high: '中性線偏高', all_ok: '運行正常', alm_active: '筆告警',
    alm_matrix: '板端即時電氣告警監測矩陣（7 項 Core 1 去彈跳保護）',
    alm_ev_t: '最新電氣告警事件', alm_diag_t: '硬體健康診斷與遠端維護',
    ev_type: '事件類型', ev_sev: '嚴重等級', ev_ch: '通道', ev_val: '實測值', ev_msg: '事件描述', ev_ts: '觸發時間',
    btn_clr_e: '歸零電度', btn_rst_afe: '重設 AFE', btn_reboot: '重啟電表',
    cfm_act: '確定要向 SineRail EM4-PoE 發送此遠端指令？',
    wiring: '接線診斷', diag_cal: '出廠校正', diag_spi: 'SPI 誤碼', diag_rst: 'AFE 重置', diag_up: '運作時長', diag_wifi: 'Wi-Fi 訊號',
    no_ev: '尚無近期電氣告警事件。',
    no_dev: '未偵測到 SineRail EM4-PoE 實體，請於卡片設定選擇裝置。',
    a_outage: '電網停電', a_phase_loss: '欠相異常', a_voltage: '電壓越限 (過/欠壓)',
    a_unbal: '三相不平衡 / 中性線過流', a_overload: '過流 / 過功率預警',
    a_wiring: '接線 / 電壓取樣異常', a_afe: '計量晶片 AFE 故障',
    ed_dev: 'SineRail EM4-PoE 裝置', ed_auto: '自動配對首台 SineRail EM4-PoE',
    ed_title: '自訂標題（選填）',
    ed_theme: '配色主題', ed_th_auto: '自動跟隨 Home Assistant（推薦）', ed_th_light: '淺色主題', ed_th_dark: '深色黑金主題',
    ed_mode: '顯示模式', ed_m_tabs: '分頁切換：即時遙測 | 電量帳單 | 告警中心（預設）', ed_m_comb: '同頁顯示：遙測 + 電量帳單 + 告警中心', ed_m_alm: '僅告警中心卡片',
    ed_lang: '顯示語言', ed_lang_auto: '自動跟隨 Home Assistant',
    ed_hdr: '顯示卡片頂欄', ed_alm: '於遙測頁顯示緊急告警橫幅', ed_cmp: '精簡邊距模式',
    ph_a: 'A 相', ph_b: 'B 相', ph_c: 'C 相', ph_n: '中性線',
    ph_leg: '逆時針 ↺ · 實線=電壓 · 虛線=電流 (順時針=滯後)', sc_now: '即時', sc_wait: '等待遙測資料...',
    b_ok: '正常', b_alm: '告警', b_hi: '偏高', b_act: '觸發中', m_rms: '— (有效值)', unb: '不平衡'
  }
};

const ALARM_DEFS = [
  { key: 'alm_outage', tk: 'a_outage', sev: 'CRIT' },
  { key: 'alm_phase_loss', tk: 'a_phase_loss', sev: 'CRIT' },
  { key: 'alm_voltage', tk: 'a_voltage', sev: 'WARN' },
  { key: 'alm_unbal', tk: 'a_unbal', sev: 'WARN' },
  { key: 'alm_overload', tk: 'a_overload', sev: 'CRIT' },
  { key: 'alm_wiring', tk: 'a_wiring', sev: 'WARN' },
  { key: 'alm_afe', tk: 'a_afe', sev: 'CRIT' }
];

const SUFFIX_RULES = [
  ['p_tot', 'sensor', ['total_active_power', '_p_tot']],
  ['q_tot', 'sensor', ['total_reactive_power', '_q_tot']],
  ['s_tot', 'sensor', ['total_apparent_power', '_s_tot']],
  ['pf_tot', 'sensor', ['total_power_factor', '_pf_tot']],
  ['freq', 'sensor', ['grid_frequency', '_freq']],
  ['e_imp', 'sensor', ['total_energy_import', '_e_imp']],
  ['e_exp', 'sensor', ['total_energy_export', '_e_exp']],
  ['e_day_imp', 'sensor', ['today_energy_import', '_e_day_imp']],
  ['e_day_exp', 'sensor', ['today_energy_export', '_e_day_exp']],
  ['e_day_sol', 'sensor', ['today_solar_generation', '_e_day_sol']],
  ['e_cyc_imp', 'sensor', ['billing_cycle_import', '_e_cyc_imp']],
  ['e_cyc_exp', 'sensor', ['billing_cycle_export', '_e_cyc_exp']],
  ['e_cyc_sol', 'sensor', ['billing_cycle_solar_generation', '_e_cyc_sol']],
  ['e_yr_imp', 'sensor', ['year_energy_import', '_e_yr_imp']],
  ['p_sol', 'sensor', ['solar_generation_power', '_p_sol']],
  ['self_pct', 'sensor', ['solar_self_consumption', '_self_pct']],
  ['c_day', 'sensor', ['today_electricity_cost', '_c_day']],
  ['c_day_rev', 'sensor', ['today_export_credit', '_c_day_rev']],
  ['c_day_net', 'sensor', ['today_net_bill', '_c_day_net']],
  ['c_cyc', 'sensor', ['billing_cycle_cost', '_c_cyc']],
  ['c_cyc_rev', 'sensor', ['billing_cycle_export_credit', '_c_cyc_rev']],
  ['c_cyc_net', 'sensor', ['billing_cycle_net_bill', '_c_cyc_net']],
  ['rate_imp', 'sensor', ['current_tariff_rate', '_rate_imp']],
  ['tier_now', 'sensor', ['current_tariff_tier', '_tier_now']],
  ['tou_now', 'sensor', ['current_tou_period', '_tou_now']],
  ['tier_pct', 'sensor', ['tariff_tier_progress', '_tier_pct']],
  ['demand_15m', 'sensor', ['15_min_demand', '_demand_15m']],
  ['peak_demand_today', 'sensor', ['today_peak_demand', '_peak_demand_today']],
  ['peak_demand_cycle', 'sensor', ['cycle_peak_demand', '_peak_demand_cycle']],
  ['ch0_cy_cost', 'sensor', ['phase_a_cycle_cost', 'main_l1_cycle_cost', 'l1_main_cycle_cost', 'grid_main_cycle_cost', '_ch0_cy_cost']],
  ['ch1_cy_cost', 'sensor', ['phase_b_cycle_cost', 'main_l2_cycle_cost', 'l2_main_cycle_cost', 'solar_pv_cycle_cost', '_ch1_cy_cost']],
  ['ch2_cy_cost', 'sensor', ['phase_c_cycle_cost', 'solar_pv_cycle_cost', 'ev_charger_cycle_cost', '_ch2_cy_cost']],
  ['ch3_cy_cost', 'sensor', ['neutral_cycle_cost', 'aux_circuit_cycle_cost', 'evse_heatpump_cycle_cost', 'aux_load_cycle_cost', '_ch3_cy_cost']],
  ['e_imp0', 'sensor', ['phase_a_energy_import', 'main_l1_energy_import', 'l1_main_energy_import', 'grid_main_energy_import', '_e_imp0']],
  ['e_imp1', 'sensor', ['phase_b_energy_import', 'main_l2_energy_import', 'l2_main_energy_import', 'solar_pv_energy_import', '_e_imp1']],
  ['e_imp2', 'sensor', ['phase_c_energy_import', 'solar_pv_energy_import', 'ev_charger_energy_import', '_e_imp2']],
  ['u0', 'sensor', ['phase_a_voltage', 'main_l1_voltage', 'l1_main_voltage', 'l1_voltage', 'grid_main_voltage', '_u0']],
  ['i0', 'sensor', ['phase_a_current', 'main_l1_current', 'l1_main_current', 'l1_current', 'grid_main_current', '_i0']],
  ['p0', 'sensor', ['phase_a_power', 'main_l1_power', 'l1_main_power', 'l1_power', 'grid_main_power', '_p0']],
  ['pf0', 'sensor', ['phase_a_power_factor', 'main_l1_power_factor', 'l1_main_power_factor', 'l1_power_factor', 'grid_main_power_factor', '_pf0']],
  ['u1', 'sensor', ['phase_b_voltage', 'main_l2_voltage', 'l2_main_voltage', 'l2_voltage', 'solar_pv_voltage', '_u1']],
  ['i1', 'sensor', ['phase_b_current', 'main_l2_current', 'l2_main_current', 'l2_current', 'solar_pv_current', '_i1']],
  ['p1', 'sensor', ['phase_b_power', 'main_l2_power', 'l2_main_power', 'l2_power', 'solar_pv_power', '_p1']],
  ['pf1', 'sensor', ['phase_b_power_factor', 'main_l2_power_factor', 'l2_main_power_factor', 'l2_power_factor', 'solar_pv_power_factor', '_pf1']],
  ['u2', 'sensor', ['phase_c_voltage', 'solar_pv_voltage', 'ev_charger_voltage', 'pv_voltage', '_u2']],
  ['i2', 'sensor', ['phase_c_current', 'solar_pv_current', 'ev_charger_current', 'pv_current', '_i2']],
  ['p2', 'sensor', ['phase_c_power', 'solar_pv_power', 'ev_charger_power', 'pv_power', '_p2']],
  ['pf2', 'sensor', ['phase_c_power_factor', 'solar_pv_power_factor', 'ev_charger_power_factor', 'pv_power_factor', '_pf2']],
  ['i3', 'sensor', ['neutral_current', 'aux_circuit_current', 'evse_heatpump_current', 'aux_evse_current', 'aux_load_current', '_i3']],
  ['s3', 'sensor', ['neutral_apparent_power', 'aux_circuit_apparent_power', 'evse_heatpump_apparent_power', 'aux_evse_apparent_power', 'aux_load_apparent_power', '_s3']],
  ['uab', 'sensor', ['line_voltage_ab', 'l1_l2_voltage', '_uab']],
  ['ubc', 'sensor', ['line_voltage_bc', '_ubc']],
  ['uca', 'sensor', ['line_voltage_ca', '_uca']],
  ['wiring', 'sensor', ['wiring_doctor', '_wiring']],
  ['cal', 'sensor', ['factory_calibration', '_cal']],
  ['spi_err', 'sensor', ['spi_errors', '_spi_err']],
  ['hw_rst', 'sensor', ['afe_hardware_resets', '_hw_rst']],
  ['uptime_s', 'sensor', ['uptime', '_uptime', 'uptime_s']],
  ['wifi_rssi', 'sensor', ['wi_fi_signal', 'wifi_signal', '_wifi_rssi']],
  ['alm_outage', 'binary_sensor', ['grid_outage', '_alm_outage']],
  ['alm_phase_loss', 'binary_sensor', ['phase_loss', '_alm_phase_loss']],
  ['alm_voltage', 'binary_sensor', ['voltage_out_of_range', '_alm_voltage']],
  ['alm_unbal', 'binary_sensor', ['phase_unbalance_or_neutral_high', '_alm_unbal']],
  ['alm_overload', 'binary_sensor', ['overload_current_or_power', '_alm_overload']],
  ['alm_wiring', 'binary_sensor', ['wiring_or_voltage_sense_fault', '_alm_wiring']],
  ['alm_afe', 'binary_sensor', ['device_afe_fault', '_alm_afe']],
  ['alarm_event', 'event', ['electrical_alarm_event', '_alarm_event']],
  ['btn_clear_energy', 'button', ['clear_energy_counters', '_btn_clear_energy']],
  ['btn_afe_reset', 'button', ['reset_metering_afe', '_btn_afe_reset']],
  ['btn_reboot', 'button', ['reboot_meter', '_btn_reboot']]
];

const UNIQUE_SLOTS = SUFFIX_RULES.map(r => r[0]);

function pickLang(hass, cfgLang) {
  const raw = (cfgLang && cfgLang !== 'auto') ? cfgLang : (hass?.language || hass?.locale?.language || 'en');
  if (I18N[raw]) return raw;
  const low = String(raw).toLowerCase();
  if (low.startsWith('zh')) {
    return (low.includes('tw') || low.includes('hk') || low.includes('mo') || low.includes('hant')) ? 'zh-TW' : 'zh-CN';
  }
  const base = low.split('-')[0];
  return I18N[base] ? base : 'en';
}

function getSineRailSourceTag(hass, d) {
  if (!d) return '';
  const mapDomain = dom => {
    const k = String(dom || '').toLowerCase();
    if (k === 'sinerail') return 'Local HTTP';
    if (k === 'mqtt') return 'MQTT';
    if (k === 'esphome') return 'ESPHome';
    return '';
  };
  if (Array.isArray(d.identifiers)) {
    for (const pair of d.identifiers) {
      if (Array.isArray(pair) && pair.length >= 1) {
        const tag = mapDomain(pair[0]);
        if (tag) return tag;
      }
    }
  }
  if (hass?.entities && d.id) {
    for (const e of Object.values(hass.entities)) {
      if (e.device_id === d.id && e.platform) {
        const tag = mapDomain(e.platform);
        if (tag) return tag;
      }
    }
  }
  return '';
}

function findSineRailDevices(hass) {
  const devs = Object.values(hass?.devices || {});
  const allEntities = hass?.entities ? Object.values(hass.entities) : [];
  return devs.filter(d => {
    if (d.entry_type === 'service') return false;
    if (Array.isArray(d.identifiers)) {
      if (d.identifiers.some(pair => Array.isArray(pair) && (pair[0] === 'marketplace' || pair[0] === 'hacs'))) {
        return false;
      }
    }
    const mdl = (d.model || '').toLowerCase();
    if (mdl === 'integration' || mdl === 'plugin' || mdl === 'theme') return false;
    if (allEntities.length && d.id) {
      const devEnts = allEntities.filter(e => e.device_id === d.id);
      if (devEnts.length && devEnts.every(e => e.platform === 'marketplace' || e.platform === 'hacs')) {
        return false;
      }
    }
    const mf = (d.manufacturer || '').toLowerCase();
    const nm = (d.name_by_user || d.name || '').toLowerCase();
    return mf.includes('sinerail') || mdl.includes('em4-poe') || nm.includes('sinerail');
  });
}

function fmtNum(v, dec) {
  return Number.isFinite(v) ? v.toFixed(dec) : '—';
}

function fmtSigned(v, dec) {
  if (!Number.isFinite(v)) return '—';
  return (v >= 0 ? '+' : '') + v.toFixed(dec);
}

function fmtUptime(sec) {
  if (!Number.isFinite(sec)) return '—';
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d > 0 ? `${d}d ${h}h` : `${h}h ${m}m`;
}

function fmtLocalTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function fmtTimeSpan(sec) {
  const s = Math.max(1, Math.round(sec));
  if (s < 60) return `-${s}s`;
  if (s < 3600) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return (m < 3 && r >= 10) ? `-${m}m${r}s` : `-${Math.round(s / 60)}m`;
  }
  return `-${(s / 3600).toFixed(1)}h`;
}

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const CARD_STYLES = `
:host{
  display:block;
  --font-ui:var(--paper-font-body1_-_font-family,system-ui,-apple-system,Segoe UI,Roboto,sans-serif);
  --font-mono:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;
  font-family:var(--font-ui);font-size:13.5px;line-height:1.42;
}
*{box-sizing:border-box;margin:0;padding:0}

/* Theme tokens: Dark follows HA Dark theme with dark-gold instrument accents */
.shell[data-theme="dark"]{
  --bg-canvas:var(--primary-background-color,#090D14);
  --bg-surface:var(--ha-card-background,var(--card-background-color,#111824));
  --bg-surface-2:rgba(19,28,44,.94);
  --bg-elevated:var(--secondary-background-color,#162033);
  --bg-well:rgba(9,13,20,.68);
  --border-hair:var(--divider-color,rgba(148,163,184,.22));
  --accent-gold:#E5B24C;--accent-cyan:#38BDF8;
  --phase-a:#F59E0B;--phase-b:#38BDF8;--phase-c:#A855F7;--phase-n:#94A3B8;
  --status-ok:#22C55E;--status-warn:#F97316;--status-err:#EF4444;
  --text-primary:var(--primary-text-color,#F1F5F9);
  --text-muted:var(--secondary-text-color,#8A9CB6);
  --dot-grid:rgba(148,163,184,.08);
  --hero-glow:rgba(28,74,142,.22);
  --card-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 4px 16px rgba(0,0,0,.22);
  --err-bg:rgba(239,68,68,.15);--err-fg:#fecaca;
  --warn-bg:rgba(249,115,22,.14);--warn-fg:#fdba74;
  --ok-bg:rgba(34,197,94,.14);
  --imp-bg:rgba(229,178,76,.16);
  --cyan-bg:rgba(56,189,248,.14);
}

/* Theme tokens: Light follows HA Light theme seamlessly with crisp contrast */
.shell[data-theme="light"]{
  --bg-canvas:var(--primary-background-color,#F3F6FA);
  --bg-surface:var(--ha-card-background,var(--card-background-color,#FFFFFF));
  --bg-surface-2:var(--ha-card-background,var(--card-background-color,#FFFFFF));
  --bg-elevated:var(--secondary-background-color,#EEF2F7);
  --bg-well:#F8FAFC;
  --border-hair:var(--divider-color,rgba(15,23,42,.13));
  --accent-gold:#B45309;--accent-cyan:#0284C7;
  --phase-a:#D97706;--phase-b:#0284C7;--phase-c:#7C3AED;--phase-n:#64748B;
  --status-ok:#16A34A;--status-warn:#EA580C;--status-err:#DC2626;
  --text-primary:var(--primary-text-color,#0F172A);
  --text-muted:var(--secondary-text-color,#475569);
  --dot-grid:rgba(15,23,42,.055);
  --hero-glow:rgba(2,132,199,.07);
  --card-shadow:0 1px 3px rgba(15,23,42,.06),0 4px 14px rgba(15,23,42,.04);
  --err-bg:rgba(220,38,38,.09);--err-fg:#B91C1C;
  --warn-bg:rgba(234,88,12,.1);--warn-fg:#C2410C;
  --ok-bg:rgba(22,163,74,.11);
  --imp-bg:rgba(180,83,9,.11);
  --cyan-bg:rgba(2,132,199,.1);
}

.shell{
  container-type:inline-size;
  background-color:var(--bg-canvas);
  background-image:
    radial-gradient(ellipse 85% 320px at 50% -110px,var(--hero-glow),transparent 72%),
    radial-gradient(var(--dot-grid) 1px,transparent 1px);
  background-size:100% 100%,24px 24px;
  border:1px solid var(--border-hair);border-radius:var(--ha-card-border-radius,14px);
  padding:14px;color:var(--text-primary);overflow:hidden;
}
.shell.compact{padding:10px}
.mono{font-family:var(--font-mono);font-variant-numeric:tabular-nums}
.hdr{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;
  padding-bottom:11px;margin-bottom:12px;border-bottom:1px solid var(--border-hair);
}
.brand{display:flex;align-items:center;gap:10px;min-width:0}
.brand-logo{width:32px;height:32px;border-radius:7px;border:1px solid var(--border-hair);flex-shrink:0}
.brand-t{font-weight:700;font-size:14.5px;letter-spacing:.25px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary)}
.brand-sub{font-size:11px;color:var(--text-muted)}
.hdr-r{display:flex;align-items:center;gap:8px;flex-wrap:wrap}

/* Segmented Header Tabs (Telemetry | Alerts) */
.view-tabs{
  display:inline-flex;background:var(--bg-elevated);border:1px solid var(--border-hair);
  border-radius:9px;padding:3px;gap:3px;
}
.vtab{
  background:none;border:none;color:var(--text-muted);padding:5px 12px;border-radius:6px;
  font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:.15s;
}
.vtab:hover{color:var(--text-primary)}
.vtab.active{background:var(--bg-surface);color:var(--text-primary);box-shadow:0 1px 4px rgba(0,0,0,.15)}
.tab-cnt{
  padding:1px 6px;border-radius:999px;font-size:10px;font-weight:700;
  background:var(--ok-bg);color:var(--status-ok);
}
.tab-cnt.warn{background:var(--warn-bg);color:var(--warn-fg)}
@keyframes pulse-alm{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.45)}50%{box-shadow:0 0 10px 2px rgba(239,68,68,.55)}}
.tab-cnt.crit{background:var(--err-bg);color:var(--err-fg);animation:pulse-alm 1.6s infinite}

.pill{
  padding:4px 10px;border-radius:999px;border:1px solid var(--border-hair);background:var(--bg-surface);
  font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:6px;color:var(--text-muted);
  cursor:pointer;transition:.15s;user-select:none;
}
.pill.ok{border-color:rgba(34,197,94,.42);color:var(--status-ok)}
.pill.warn{border-color:rgba(249,115,22,.6);color:var(--warn-fg);background:var(--warn-bg)}
.pill.crit{border-color:rgba(239,68,68,.68);color:var(--err-fg);background:var(--err-bg);animation:pulse-alm 1.6s infinite}
.dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex-shrink:0}

.alm-banner{
  display:none;margin-bottom:12px;padding:9px 12px;border-radius:8px;font-size:12px;font-weight:600;
  background:var(--err-bg);border:1px solid rgba(239,68,68,.48);color:var(--err-fg);cursor:pointer;
}
.alm-banner.warn{background:var(--warn-bg);border-color:rgba(249,115,22,.45);color:var(--warn-fg)}
.empty-box{
  padding:22px;text-align:center;border:1px dashed var(--border-hair);border-radius:10px;
  color:var(--text-muted);font-size:12.5px;display:none;
}

.grid{display:grid;gap:12px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.g-hero,.g-main{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
.g-hero{margin-bottom:12px}
@container (max-width:860px){.g-hero,.g-main{grid-template-columns:minmax(0,1fr)}}
@container (max-width:520px){.g2{grid-template-columns:minmax(0,1fr)}.kpi-hero{font-size:28px}.kpi-val{font-size:21px}}

.card{
  min-width:0;background:var(--bg-surface);border:1px solid var(--border-hair);
  border-radius:11px;padding:14px;box-shadow:var(--card-shadow);
}
.shell.compact .card{padding:11px}
.card-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;gap:8px;flex-wrap:wrap}
.card-t{font-size:11px;text-transform:uppercase;letter-spacing:.7px;color:var(--text-muted);font-weight:700;display:inline-flex;align-items:center;gap:7px}
.ph-dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex-shrink:0}
.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kpi-hero{font-size:33px;font-weight:700;letter-spacing:-.7px;line-height:1.1;cursor:pointer;color:var(--text-primary)}
.kpi-val{font-size:23px;font-weight:700;letter-spacing:-.4px;line-height:1.15;cursor:pointer;color:var(--text-primary)}
.kpi-unit{font-size:12px;color:var(--text-muted);margin-left:4px;font-weight:500}
.kpi-sub{font-size:11.5px;color:var(--text-muted);margin-top:4px}
.badge{padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:.45px;display:inline-flex;align-items:center;gap:4px}
.b-imp{background:var(--imp-bg);color:var(--accent-gold);border:1px solid rgba(229,178,76,.35)}
.b-exp{background:var(--ok-bg);color:var(--status-ok);border:1px solid rgba(34,197,94,.35)}
.b-ok{background:var(--ok-bg);color:var(--status-ok);border:1px solid rgba(34,197,94,.28)}
.b-cyan{background:var(--cyan-bg);color:var(--accent-cyan);border:1px solid rgba(56,189,248,.3)}
.b-warn{background:var(--warn-bg);color:var(--warn-fg);border:1px solid rgba(249,115,22,.35)}
.b-err{background:var(--err-bg);color:var(--err-fg);border:1px solid rgba(239,68,68,.38)}

.seg{display:inline-flex;background:var(--bg-elevated);border:1px solid var(--border-hair);border-radius:7px;padding:2px;gap:2px}
.seg button{background:none;border:none;color:var(--text-muted);padding:3px 9px;border-radius:5px;font-size:11px;font-weight:600;cursor:pointer;transition:.15s}
.seg button.active{background:var(--imp-bg);color:var(--accent-gold)}
.bal-wrap{margin:9px 0 10px}
.bal-meta{display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);margin-bottom:5px;gap:8px;flex-wrap:wrap}
.bal-track{height:6px;border-radius:99px;background:var(--bg-elevated);overflow:hidden;display:flex;gap:1px}
.bal-seg{height:100%;transition:width .35s ease}
.scope-box{background:var(--bg-well);border:1px solid var(--border-hair);border-radius:8px;padding:6px 8px 4px}
.scope-svg{width:100%;height:124px;display:block}

.ch-card{display:flex;flex-direction:column;justify-content:space-between;transition:opacity .25s ease}
.ch-hero{display:flex;align-items:baseline;justify-content:space-between;margin:2px 0 9px;gap:8px;cursor:pointer}
.ch-main{font-size:25px;font-weight:700;letter-spacing:-.5px;line-height:1.1;color:var(--text-primary)}
.ch-sub{font-size:11px;color:var(--text-muted)}
.ch-metrics{display:grid;grid-template-columns:1fr 1fr 1.38fr;gap:6px;padding:8px 0;border-top:1px solid var(--border-hair);border-bottom:1px solid var(--border-hair)}
.cm-k{font-size:10px;text-transform:uppercase;letter-spacing:.45px;color:var(--text-muted);margin-bottom:2px}
.cm-v{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;color:var(--text-primary)}
.bi-track{position:relative;height:6px;border-radius:99px;background:var(--bg-elevated);border:1px solid var(--border-hair);margin-top:9px;overflow:hidden}
.bi-zero{position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--text-muted);opacity:.45;z-index:2}
.bi-l{position:absolute;right:50%;top:0;bottom:0;background:var(--status-ok);transition:width .35s ease;width:0%}
.bi-r{position:absolute;left:50%;top:0;bottom:0;background:var(--accent-gold);transition:width .35s ease;width:0%}
.uni-fill{height:100%;border-radius:99px;transition:width .35s ease,background-color .25s ease;width:0%}

.phasor-box{display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.phasor-svg{max-width:100%;height:auto}
.ll-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%;margin-top:9px;padding-top:9px;border-top:1px solid var(--border-hair)}
.ll-cell{background:var(--bg-well);border:1px solid var(--border-hair);border-radius:7px;padding:6px 8px;text-align:center;cursor:pointer}
.ll-cell .cm-v{font-size:12.5px;color:var(--text-primary)}

/* Dedicated Alerts & Diagnostics Pane */
.alerts-pane{display:none}
.alerts-pane.show{display:block}
.combined-sep{margin-top:14px}
.alm-matrix{display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px;margin-bottom:12px}
.alm-tile{
  padding:11px 12px;border-radius:9px;border:1px solid var(--border-hair);background:var(--bg-well);
  cursor:pointer;transition:.16s;display:flex;flex-direction:column;gap:6px;
}
.alm-tile:hover{border-color:var(--accent-gold)}
.alm-tile.on-crit{border-color:rgba(239,68,68,.7);background:var(--err-bg)}
.alm-tile.on-warn{border-color:rgba(249,115,22,.65);background:var(--warn-bg)}
.alm-tile-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
.alm-tile-name{font-size:12.5px;font-weight:700;color:var(--text-primary)}
.alm-tile-sub{font-size:11px;color:var(--text-muted)}
.kv{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-hair);font-size:12.5px;gap:8px}
.kv:last-child{border-bottom:none}
.kv-k{color:var(--text-muted)}
.kv-v{color:var(--text-primary);font-weight:600;text-align:right;word-break:break-word}
.act-btn{
  background:var(--bg-elevated);border:1px solid var(--border-hair);color:var(--text-primary);
  padding:6px 11px;border-radius:7px;font-size:11.5px;font-weight:600;cursor:pointer;transition:.15s;
}
.act-btn:hover{border-color:var(--accent-gold);color:var(--accent-gold)}
.act-btn:disabled{opacity:.42;cursor:not-allowed}
.act-btn.danger:hover{border-color:var(--status-err);color:var(--status-err)}
.energy-pane{display:none}
.energy-pane.show{display:block}
.energy-pane.combined-sep{margin-top:14px;padding-top:14px;border-top:1px solid var(--border-hair)}
.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
@container (max-width:900px){.g4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (max-width:460px){.g4{grid-template-columns:1fr}}
.tier-track{height:7px;border-radius:99px;background:var(--bg-well);border:1px solid var(--border-hair);overflow:hidden;margin:8px 0 5px}
.tier-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--status-ok),var(--accent-gold),var(--status-warn));transition:width .35s ease}
.bar-box{position:relative;margin-top:9px;border:1px solid var(--border-hair);border-radius:8px;background:var(--bg-well);padding:8px}
.bar-svg{display:block;width:100%;height:155px}
.ch-e-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}
@container (max-width:520px){.ch-e-grid{grid-template-columns:1fr}}
.ch-e-cell{background:var(--bg-well);border:1px solid var(--border-hair);border-radius:8px;padding:9px 11px;cursor:pointer;transition:.15s}
.ch-e-cell:hover{border-color:var(--accent-gold)}
.compact-strip{display:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
@container (max-width:460px){.compact-strip{grid-template-columns:1fr}}
.shell.mode-compact .g-main{display:none}
.shell.mode-compact .scope-box{display:none}
.shell.mode-compact .compact-strip{display:grid}
.pill.upd{background:var(--imp-bg);color:var(--accent-gold);border-color:rgba(229,178,76,.35);cursor:pointer}
.ch-e-grid.four{grid-template-columns:repeat(4,minmax(0,1fr))}
@container (max-width:600px){.ch-e-grid.four{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ch-e-cost{font-size:11px;color:var(--accent-gold);margin-top:2px}
`;

class SineRailEm4Card extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = { show_header: true, show_alerts: true, compact: false, theme: 'auto', view_mode: 'tabs', language: 'auto' };
    this._hass = null;
    this._domReady = false;
    this._activeTab = 'tele'; // 'tele' | 'eng' | 'alm'
    this._scopeMode = 'tot';
    this._scopeHist = [];
    this._engHist = [];
    this._engHistLoadedFor = null;
    this._registryList = null;
    this._registryFetching = false;
    this._historyLoadedFor = null;
    this._lastSig = '';
    this._lastScopeTs = '';
    this._lastScopePushMs = 0;
    this._resolved = null;
    this._resolvedKey = '';
  }

  static getConfigElement() {
    return document.createElement('sinerail-em4-card-editor');
  }

  static getStubConfig() {
    return { show_header: true, show_alerts: true, compact: false, theme: 'auto', view_mode: 'tabs' };
  }

  setConfig(config) {
    const aliasMap = {
      full: 'tabs',
      tabs: 'tabs',
      combined: 'combined',
      telemetry: 'telemetry_only',
      telemetry_only: 'telemetry_only',
      billing: 'energy_only',
      energy_only: 'energy_only',
      alerts: 'alerts_only',
      alerts_only: 'alerts_only',
      compact: 'compact'
    };
    const nextCfg = {
      show_header: true,
      show_alerts: true,
      compact: false,
      theme: 'auto',
      view_mode: 'tabs',
      language: 'auto',
      ...config
    };
    if (config && config.view && !config.view_mode && aliasMap[config.view]) {
      nextCfg.view_mode = aliasMap[config.view];
    } else if (aliasMap[nextCfg.view_mode]) {
      nextCfg.view_mode = aliasMap[nextCfg.view_mode];
    }
    this._config = nextCfg;
    if (this._config.view_mode === 'alerts_only') {
      this._activeTab = 'alm';
    } else if (this._config.view_mode === 'energy_only') {
      this._activeTab = 'eng';
    } else if (this._config.view_mode === 'telemetry_only' || this._config.view_mode === 'compact') {
      this._activeTab = 'tele';
    }
    this._resolvedKey = '';
    this._lastSig = '';
    if (this._domReady) {
      this._applyLayoutConfig();
      if (this._hass) this._update();
    }
  }

  getCardSize() {
    const vm = this._config?.view_mode;
    if (vm === 'compact') return 4;
    if (vm === 'alerts_only' || vm === 'energy_only' || vm === 'telemetry_only') return 5;
    if (vm === 'combined') return 14;
    return this._config?.compact ? 6 : 8;
  }

  getGridOptions() {
    return {
      columns: 'full',
      min_columns: 6,
      rows: 'auto',
      min_rows: 4
    };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._domReady) {
      this._buildDom();
    }
    this._maybeLoadRegistry();
    this._update();
  }

  _isDark() {
    if (this._config?.theme === 'dark') return true;
    if (this._config?.theme === 'light') return false;
    if (typeof this._hass?.themes?.darkMode === 'boolean') return this._hass.themes.darkMode;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  }

  _phCols() {
    return this._isDark() ? PH_COL_DARK : PH_COL_LIGHT;
  }

  _t(k) {
    const lang = pickLang(this._hass, this._config?.language);
    return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  }

  _chLabel(raw) {
    const low = String(raw || '').trim().toLowerCase();
    if (low === 'phase a') return this._t('ph_a');
    if (low === 'phase b') return this._t('ph_b');
    if (low === 'phase c') return this._t('ph_c');
    if (low === 'neutral') return this._t('ph_n');
    return raw;
  }

  _$(id) {
    return this.shadowRoot.getElementById(id);
  }

  _fireMoreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', {
      bubbles: true,
      composed: true,
      detail: { entityId }
    }));
  }

  _pressButton(slot) {
    const eid = this._resolved?.map?.[slot];
    if (!eid || !this._hass?.callService) return;
    if (!window.confirm(this._t('cfm_act'))) return;
    this._hass.callService('button', 'press', { entity_id: eid });
  }

  async _maybeLoadRegistry() {
    if (this._registryList !== null || this._registryFetching || !this._hass?.callWS) return;
    this._registryFetching = true;
    try {
      const list = await this._hass.callWS({ type: 'config/entity_registry/list' });
      if (Array.isArray(list)) {
        this._registryList = list;
        this._resolvedKey = '';
        this._lastSig = '';
        this._update();
      } else {
        this._registryList = [];
      }
    } catch (_) {
      this._registryList = [];
    } finally {
      this._registryFetching = false;
    }
  }

  _resolveEntities() {
    const hass = this._hass;
    if (!hass) return { device: null, map: {}, labels: ['Phase A', 'Phase B', 'Phase C', 'Neutral'] };

    let targetDevId = this._config.device_id || '';
    const devices = hass.devices || {};
    let devObj = targetDevId ? devices[targetDevId] : null;
    if (!devObj) {
      const srDevs = findSineRailDevices(hass);
      if (srDevs.length) {
        devObj = srDevs[0];
        targetDevId = devObj.id;
      }
    }

    const cacheKey = `${targetDevId}|${this._registryList ? this._registryList.length : -1}|${JSON.stringify(this._config.entities || {})}`;
    if (this._resolved && this._resolvedKey === cacheKey) {
      return this._resolved;
    }

    const map = {};
    const overrides = this._config.entities || {};
    for (const slot of UNIQUE_SLOTS) {
      if (overrides[slot]) map[slot] = overrides[slot];
    }

    // Priority 2: Immutable unique_id suffix + domain match via entity registry (prevents 'wiring' vs 'alm_wiring' collision!)
    if (Array.isArray(this._registryList) && this._registryList.length && targetDevId) {
      const devEntries = this._registryList.filter(e => e.device_id === targetDevId && !e.disabled_by);
      for (const entry of devEntries) {
        const uid = String(entry.unique_id || '');
        const eid = String(entry.entity_id || '');
        if (!hass.states[eid]) continue;
        for (const [slot, domain] of SUFFIX_RULES) {
          if (map[slot]) continue;
          if (eid.startsWith(domain + '.') && uid.endsWith('_' + slot)) {
            map[slot] = eid;
          }
        }
      }
    }

    // Priority 3: hass.entities (by device_id) or hass.states suffix fallback
    let candidateIds = [];
    if (targetDevId && hass.entities) {
      candidateIds = Object.values(hass.entities)
        .filter(e => e.device_id === targetDevId)
        .map(e => e.entity_id)
        .filter(id => !!hass.states[id]);
    }
    if (!candidateIds.length) {
      candidateIds = Object.keys(hass.states || {}).filter(id => id.includes('sinerail'));
    }

    const used = new Set(Object.values(map));
    for (const [slot, domain, suffixes] of SUFFIX_RULES) {
      if (map[slot]) continue;
      const prefix = domain + '.';
      let hit = null;
      for (const sfx of suffixes) {
        hit = candidateIds.find(id => {
          if (used.has(id) || !id.startsWith(prefix)) return false;
          const body = id.slice(prefix.length);
          return body === sfx || body.endsWith(sfx) || body.endsWith('_' + sfx);
        });
        if (hit) break;
      }
      if (hit) {
        map[slot] = hit;
        used.add(hit);
      }
    }

    const devName = (devObj?.name_by_user || devObj?.name || '').trim();
    const defaultLabels = ['Phase A', 'Phase B', 'Phase C', 'Neutral'];
    const labels = [0, 1, 2, 3].map(idx => {
      const probeId = idx < 3 ? (map['p' + idx] || map['i' + idx] || map['u' + idx]) : (map.i3 || map.s3);
      const fn = probeId ? (hass.states[probeId]?.attributes?.friendly_name || '') : '';
      if (!fn) return defaultLabels[idx];
      let s = fn;
      if (devName && s.toLowerCase().startsWith(devName.toLowerCase())) {
        s = s.slice(devName.length).trim();
      }
      s = s.replace(/\s*(Active\s+Power|Apparent\s+Power|Power\s+Factor|Power|Voltage|Current|有功功率|视在功率|功率因数|功率|相电压|电压|电流)$/i, '').trim();
      return s || defaultLabels[idx];
    });

    this._resolved = { device: devObj, deviceId: targetDevId, map, labels };
    this._resolvedKey = cacheKey;
    return this._resolved;
  }

  async _backfillHistory(map) {
    const ids = [map.p_tot, map.p0, map.p1, map.p2].filter(Boolean);
    const key = ids.join(',');
    if (!ids.length || !this._hass?.callApi || this._historyLoadedFor === key) return;
    this._historyLoadedFor = key;

    try {
      const start = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const url = `history/period/${encodeURIComponent(start)}?filter_entity_id=${encodeURIComponent(key)}&minimal_response&no_attributes`;
      const res = await this._hass.callApi('GET', url);
      if (!Array.isArray(res) || !res.length) return;

      const byEntity = {};
      for (const series of res) {
        if (!Array.isArray(series) || !series.length) continue;
        const eid = series[0].entity_id;
        byEntity[eid] = series
          .map(pt => ({
            t: typeof pt.lu === 'number' ? pt.lu * 1000
              : (typeof pt.lc === 'number' ? pt.lc * 1000
                : (Date.parse(pt.last_updated || pt.last_changed || '') || 0)),
            v: parseFloat(pt.s ?? pt.state)
          }))
          .filter(pt => Number.isFinite(pt.v) && pt.t > 0);
      }

      const totSeries = byEntity[map.p_tot] || [];
      if (!totSeries.length) return;

      const valAt = (arr, t) => {
        if (!arr || !arr.length) return 0;
        let out = arr[0].v;
        for (let i = 0; i < arr.length; i++) {
          if (arr[i].t <= t) out = arr[i].v; else break;
        }
        return out;
      };

      const step = Math.max(1, Math.floor(totSeries.length / 90));
      const pts = [];
      for (let i = 0; i < totSeries.length; i += step) {
        const t = totSeries[i].t;
        pts.push({
          ts: t,
          tot: totSeries[i].v,
          p0: valAt(byEntity[map.p0], t),
          p1: valAt(byEntity[map.p1], t),
          p2: valAt(byEntity[map.p2], t)
        });
      }
      if (pts.length) {
        this._scopeHist = pts.slice(-90);
        this._drawScope();
      }
    } catch (_) {
      // Recorder disabled or unavailable; live streaming continues smoothly
    }
  }

  _buildDom() {
    const chHtml = [0, 1, 2, 3].map(i => {
      const bar = i < 3
        ? `<div class="bi-track"><div class="bi-zero"></div><div class="bi-l" id="cc-bl-${i}"></div><div class="bi-r" id="cc-br-${i}"></div></div>`
        : `<div class="bi-track"><div class="uni-fill" id="cc-bu-3"></div></div>`;
      const varCol = ['var(--phase-a)', 'var(--phase-b)', 'var(--phase-c)', 'var(--phase-n)'][i];
      return `<div class="card ch-card" id="cc-${i}">
        <div class="card-h" style="margin-bottom:5px">
          <span class="card-t"><span class="ph-dot" style="background:${varCol};box-shadow:0 0 7px ${varCol}"></span><span id="cc-lbl-${i}">CH${i}</span></span>
          <span id="cc-flg-${i}"><span class="badge b-ok">OK</span></span>
        </div>
        <div class="ch-hero" id="cc-hero-${i}">
          <div class="ch-main mono"><span id="cc-main-${i}">—</span><span class="kpi-unit" id="cc-unit-${i}">${i < 3 ? 'W' : 'A'}</span></div>
          <div class="ch-sub mono" id="cc-sub-${i}">—</div>
        </div>
        <div class="ch-metrics">
          <div><div class="cm-k" id="cc-m1k-${i}">Voltage</div><div class="cm-v mono" id="cc-m1v-${i}">—</div></div>
          <div><div class="cm-k" id="cc-m2k-${i}">Current</div><div class="cm-v mono" id="cc-m2v-${i}">—</div></div>
          <div><div class="cm-k" id="cc-m3k-${i}">PF · Angle</div><div class="cm-v mono" id="cc-m3v-${i}">—</div></div>
        </div>
        ${bar}
      </div>`;
    }).join('');

    this.shadowRoot.innerHTML = `<style>${CARD_STYLES}</style>
      <div class="shell" id="shell" data-theme="dark">
        <div class="hdr" id="hdr">
          <div class="brand">
            <svg class="brand-logo" viewBox="0 0 512 512" aria-label="SineRail">
              <defs><linearGradient id="srG" gradientUnits="userSpaceOnUse" x1="120" y1="220" x2="480" y2="90"><stop offset="0%" stop-color="#F8FAFC"/><stop offset="45%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#00D2FF"/></linearGradient></defs>
              <rect width="512" height="512" fill="#0E1726"/>
              <g transform="translate(256,256) translate(-300,-155)">
                <path d="M 135 145 L 273.8 145 L 265.5 165 L 135 165 Z" fill="url(#srG)"/>
                <path d="M 334.5 145 L 465 145 L 465 165 L 326.2 165 Z" fill="url(#srG)"/>
                <path d="M 120 155 L 136.5 155 C 151.5 155, 168.64 166.27, 174.56 180.05 C 194.09 225.48, 211.6 259, 232 259 C 256 259, 276 212.6, 300 155 C 324 97.4, 344 51, 368 51 C 388.4 51, 405.91 84.52, 425.44 129.95 C 431.36 143.73, 448.5 155, 463.5 155 L 480 155" fill="none" stroke="url(#srG)" stroke-width="20" stroke-linecap="butt" stroke-linejoin="round"/>
              </g>
            </svg>
            <div>
              <div class="brand-t" id="hdr-title">SineRail <span style="color:var(--accent-gold)">EM4-PoE</span></div>
              <div class="brand-sub mono" id="hdr-sub">Precision Power Analyzer</div>
            </div>
          </div>
          <div class="hdr-r">
            <div class="view-tabs" id="view-tabs">
              <button type="button" class="vtab active" id="vtab-tele"><span id="lbl-vtab-tele">Telemetry</span></button>
              <button type="button" class="vtab" id="vtab-eng"><span id="lbl-vtab-eng">Energy &amp; Billing</span></button>
              <button type="button" class="vtab" id="vtab-alm"><span id="lbl-vtab-alm">Alerts</span><span class="tab-cnt mono" id="vtab-cnt">0</span></button>
            </div>
            <span class="pill upd mono" id="fw-upd-pill" style="display:none"><span id="fw-upd-t">UPDATE</span></span>
            <span class="pill ok" id="alm-pill" style="display:none"><span class="dot"></span><span id="alm-pill-t">ALL OK</span></span>
          </div>
        </div>

        <div class="alm-banner" id="alm-banner"></div>
        <div class="empty-box" id="empty-box"></div>

        <!-- TELEMETRY COCKPIT PANE -->
        <div id="cockpit-body">
          <div class="grid g-hero">
            <div class="card">
              <div class="card-h">
                <div class="row">
                  <span class="card-t" id="lbl-scope">Total Power &amp; Live Oscilloscope</span>
                  <span class="badge b-imp" id="kpi-dir">IMPORT</span>
                </div>
                <div class="seg">
                  <button id="sc-btn-tot" class="active">Total</button>
                  <button id="sc-btn-ph">Per-Phase</button>
                </div>
              </div>
              <div class="row" style="justify-content:space-between;align-items:baseline">
                <div class="kpi-hero mono" id="kpi-ptot-wrap"><span id="kpi-ptot">—</span><span class="kpi-unit">W</span></div>
                <div class="kpi-sub mono">Q: <span id="kpi-qtot">—</span> Var &nbsp;&middot;&nbsp; S: <span id="kpi-stot">—</span> VA</div>
              </div>
              <div class="bal-wrap">
                <div class="bal-meta mono">
                  <span id="lbl-bal">3-Phase Load Balance</span>
                  <span><span style="color:var(--phase-a)">L1 <b id="bal-t0">0%</b></span> &middot; <span style="color:var(--phase-b)">L2 <b id="bal-t1">0%</b></span> &middot; <span style="color:var(--phase-c)">L3 <b id="bal-t2">0%</b></span></span>
                </div>
                <div class="bal-track">
                  <div class="bal-seg" id="bal-s0" style="width:33.3%;background:var(--phase-a)"></div>
                  <div class="bal-seg" id="bal-s1" style="width:33.3%;background:var(--phase-b)"></div>
                  <div class="bal-seg" id="bal-s2" style="width:33.4%;background:var(--phase-c)"></div>
                </div>
              </div>
              <div class="scope-box"><svg id="scope-svg" class="scope-svg" viewBox="0 0 600 130" preserveAspectRatio="none"></svg></div>
            </div>

            <div class="grid" style="gap:12px">
              <div class="card">
                <div class="card-h"><span class="card-t" id="lbl-pff">Power Factor &amp; Grid Frequency</span><span class="badge b-ok" id="kpi-live">LIVE</span></div>
                <div class="grid g2" style="align-items:end">
                  <div><div class="cm-k" id="lbl-syspf">System PF</div><div class="kpi-val mono" id="kpi-pf">—</div></div>
                  <div><div class="cm-k" id="lbl-freq">Line Frequency</div><div class="kpi-val mono" id="kpi-freq-wrap"><span id="kpi-freq">—</span><span class="kpi-unit">Hz</span></div></div>
                </div>
                <div class="kpi-sub mono" style="margin-top:8px" id="kpi-wiring-sub">Wiring: OK</div>
              </div>

              <div class="card">
                <div class="card-h"><span class="card-t" id="lbl-eng">Bidirectional Energy Accumulator</span><span class="mono" style="font-size:11px;color:var(--text-muted)">kWh</span></div>
                <div class="grid g2">
                  <div>
                    <div class="cm-k" id="lbl-eimp">Energy Import</div>
                    <div class="kpi-val mono" style="color:var(--accent-gold)" id="kpi-eimp-wrap"><span id="kpi-eimp">—</span><span class="kpi-unit">kWh</span></div>
                  </div>
                  <div>
                    <div class="cm-k" id="lbl-eexp">Energy Export</div>
                    <div class="kpi-val mono" style="color:var(--status-ok)" id="kpi-eexp-wrap"><span id="kpi-eexp">—</span><span class="kpi-unit">kWh</span></div>
                    <div class="kpi-sub mono"><span id="lbl-net">Net</span>: <span id="kpi-enet">—</span> kWh</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="compact-strip" id="compact-strip">
            <div class="ch-e-cell" id="cmp-dem-c"><div class="cm-k" id="lbl-cmp-dem">15-Min Demand</div><div class="kpi-val mono" style="font-size:16px;color:var(--accent-cyan)" id="cmp-dem-v">—</div></div>
            <div class="ch-e-cell" id="cmp-bill-c"><div class="cm-k" id="lbl-cmp-bill">Today</div><div class="kpi-val mono" style="font-size:16px;color:var(--accent-gold)" id="cmp-bill-v">—</div></div>
            <div class="ch-e-cell" id="cmp-rate-c"><div class="cm-k" id="lbl-cmp-rate">Rate</div><div class="kpi-val mono" style="font-size:16px" id="cmp-rate-v">—</div></div>
          </div>

          <div class="grid g-main">
            <div class="grid g2" id="ch-cards">${chHtml}</div>
            <div class="card phasor-box">
              <div class="card-h" style="width:100%">
                <span class="card-t" id="lbl-phasor">Vector Phasor Analyzer</span>
                <div class="row" style="gap:5px"><span class="badge b-ok" id="ph-seq">SEQ ABC</span><span class="badge b-cyan mono" id="ph-unb">Unb 0.0%</span></div>
              </div>
              <svg id="phasor-svg" class="phasor-svg" width="268" height="268" viewBox="-138 -138 276 276"></svg>
              <div class="row" style="font-size:10.5px;color:var(--text-muted);margin-top:4px;justify-content:center">
                <span style="color:var(--phase-a)">&mdash; L1/A</span>
                <span style="color:var(--phase-b)">&mdash; L2/B</span>
                <span style="color:var(--phase-c)">&mdash; L3/C</span>
                <span id="phasor-leg">CCW &olarr; &middot; Solid=V &middot; Dashed=I (CW=Lag)</span>
              </div>
              <div class="ll-grid">
                <div class="ll-cell" id="ll-ab-c"><div class="cm-k">UAB (L1-L2)</div><div class="cm-v mono" id="ll-ab">—</div></div>
                <div class="ll-cell" id="ll-bc-c"><div class="cm-k">UBC (L2-L3)</div><div class="cm-v mono" id="ll-bc">—</div></div>
                <div class="ll-cell" id="ll-ca-c"><div class="cm-k">UCA (L3-L1)</div><div class="cm-v mono" id="ll-ca">—</div></div>
              </div>
            </div>
          </div>
        </div>

        <!-- DEDICATED ENERGY, SOLAR & BILLING PANE -->
        <div class="energy-pane" id="energy-pane">
          <div class="grid g4" style="margin-bottom:12px">
            <div class="card" id="eg-c-today" style="cursor:pointer">
              <div class="card-h"><span class="card-t" id="lbl-eg-today">Today Bill &amp; Usage</span><span class="badge b-cyan mono" id="eg-tou">—</span></div>
              <div class="kpi-val mono" style="color:var(--accent-gold)" id="eg-d-net">—</div>
              <div class="kpi-sub mono" style="margin-top:6px"><span id="lbl-eg-dimp">Import</span>: <b id="eg-d-imp">—</b> kWh</div>
              <div class="kpi-sub mono"><span id="lbl-eg-dout">Export</span>: <b style="color:var(--status-ok)" id="eg-d-out">—</b> kWh</div>
            </div>

            <div class="card" id="eg-c-cycle" style="cursor:pointer">
              <div class="card-h"><span class="card-t" id="lbl-eg-cycle">Billing Cycle</span><span class="badge b-imp mono" id="eg-cur-b">—</span></div>
              <div class="kpi-val mono" style="color:var(--accent-gold)" id="eg-c-net">—</div>
              <div class="kpi-sub mono" style="margin-top:6px"><span id="lbl-eg-cimp">Import</span>: <b id="eg-c-imp">—</b> kWh &middot; <span id="lbl-eg-cost">Cost</span>: <span id="eg-c-cost">—</span></div>
              <div class="kpi-sub mono"><span id="lbl-eg-cout">Export</span>: <b style="color:var(--status-ok)" id="eg-c-out">—</b> kWh &middot; <span id="lbl-eg-cred">Credit</span>: <span id="eg-c-rev">—</span></div>
            </div>

            <div class="card" id="eg-c-sol" style="cursor:pointer">
              <div class="card-h"><span class="card-t" id="lbl-eg-sol">Solar &amp; Annual</span><span class="badge b-ok mono" id="eg-sol-b">YEAR</span></div>
              <div class="kpi-val mono" style="color:var(--status-ok)" id="eg-sol-val">—</div>
              <div class="kpi-sub mono" style="margin-top:6px" id="eg-sol-s1">—</div>
              <div class="kpi-sub mono" id="eg-sol-s2">—</div>
            </div>

            <div class="card" id="eg-c-tier" style="cursor:pointer">
              <div class="card-h"><span class="card-t" id="lbl-eg-tier">Progressive Tier &amp; Rate</span><span class="badge b-imp mono" id="eg-tier-b">Tier 1</span></div>
              <div class="kpi-val mono" id="eg-rate-val">—</div>
              <div class="tier-track"><div class="tier-fill" id="eg-tier-fill" style="width:0%"></div></div>
              <div class="kpi-sub mono" id="eg-tier-sub">—</div>
            </div>
          </div>

          <div class="card" style="margin-bottom:12px">
            <div class="card-h">
              <span class="card-t" id="lbl-eg-chart">7-Day Energy History</span>
              <div class="row" style="gap:10px;font-size:11px;color:var(--text-muted)">
                <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--accent-gold);margin-right:4px"></span><span id="lbl-eg-l1">Import</span></span>
                <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--status-ok);margin-right:4px"></span><span id="lbl-eg-l2">Export / Solar</span></span>
              </div>
            </div>
            <div class="bar-box"><svg id="eg-bar-svg" class="bar-svg" viewBox="0 0 640 155" preserveAspectRatio="none"></svg></div>
          </div>

          <div class="card" id="eg-dem-card" style="margin-bottom:12px;cursor:pointer">
            <div class="card-h"><span class="card-t" id="lbl-eg-dem">15-Min Demand &amp; Peak Demand</span><span class="mono" style="font-size:11px;color:var(--text-muted)">kW</span></div>
            <div class="ch-e-grid">
              <div class="ch-e-cell"><div class="cm-k" id="lbl-eg-dem-now">15-Min Demand</div><div class="kpi-val mono" style="font-size:17px;color:var(--accent-cyan)" id="eg-dem-now">—</div></div>
              <div class="ch-e-cell"><div class="cm-k" id="lbl-eg-dem-td">Today Peak</div><div class="kpi-val mono" style="font-size:17px;color:var(--accent-gold)" id="eg-dem-td">—</div></div>
              <div class="ch-e-cell"><div class="cm-k" id="lbl-eg-dem-cy">Cycle Peak</div><div class="kpi-val mono" style="font-size:17px" id="eg-dem-cy">—</div></div>
            </div>
          </div>

          <div class="card">
            <div class="card-h"><span class="card-t" id="lbl-eg-che">Per-Circuit Cumulative Energy</span><span class="mono" style="font-size:11px;color:var(--text-muted)">kWh</span></div>
            <div class="ch-e-grid" id="eg-ph-grid">
              <div class="ch-e-cell" id="eg-ph0"><div class="cm-k" id="eg-ph0-k">Phase A</div><div class="kpi-val mono" style="font-size:17px;color:var(--phase-a)" id="eg-ph0-v">—</div><div class="ch-e-cost mono" id="eg-ph0-cost">—</div></div>
              <div class="ch-e-cell" id="eg-ph1"><div class="cm-k" id="eg-ph1-k">Phase B</div><div class="kpi-val mono" style="font-size:17px;color:var(--phase-b)" id="eg-ph1-v">—</div><div class="ch-e-cost mono" id="eg-ph1-cost">—</div></div>
              <div class="ch-e-cell" id="eg-ph2"><div class="cm-k" id="eg-ph2-k">Phase C</div><div class="kpi-val mono" style="font-size:17px;color:var(--phase-c)" id="eg-ph2-v">—</div><div class="ch-e-cost mono" id="eg-ph2-cost">—</div></div>
              <div class="ch-e-cell" id="eg-ph3" style="display:none"><div class="cm-k" id="eg-ph3-k">Aux / Ch3</div><div class="kpi-val mono" style="font-size:17px;color:var(--phase-n)" id="eg-ph3-v">—</div><div class="ch-e-cost mono" id="eg-ph3-cost">—</div></div>
            </div>
          </div>
        </div>

        <!-- DEDICATED ALERTS & DIAGNOSTICS PANE -->
        <div class="alerts-pane" id="alerts-pane">
          <div class="card" style="margin-bottom:12px">
            <div class="card-h">
              <span class="card-t" id="lbl-alm-matrix">On-Board Electrical Alarm Matrix</span>
              <span class="badge b-ok mono" id="alm-sum-badge">ALL OK</span>
            </div>
            <div class="alm-matrix" id="alm-matrix"></div>
          </div>

          <div class="grid g2">
            <div class="card" id="ev-card" style="cursor:pointer">
              <div class="card-h">
                <span class="card-t" id="lbl-alm-ev">Latest Electrical Alarm Event</span>
                <span class="badge b-cyan mono" id="ev-sev-badge">—</span>
              </div>
              <div id="ev-body"></div>
            </div>

            <div class="card">
              <div class="card-h">
                <span class="card-t" id="lbl-alm-diag">Device Diagnostics &amp; Maintenance</span>
              </div>
              <div id="diag-body"></div>
              <div class="row" style="margin-top:11px;padding-top:10px;border-top:1px solid var(--border-hair)">
                <button type="button" class="act-btn" id="btn-clr-e">Clear Energy</button>
                <button type="button" class="act-btn" id="btn-rst-afe">Reset AFE</button>
                <button type="button" class="act-btn danger" id="btn-reboot">Reboot Meter</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    this._$('vtab-tele').addEventListener('click', () => this._switchView('tele'));
    this._$('vtab-eng').addEventListener('click', () => this._switchView('eng'));
    this._$('vtab-alm').addEventListener('click', () => this._switchView('alm'));
    this._$('eg-c-today').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.c_day_net || this._resolved?.map?.e_day_imp));
    this._$('eg-c-cycle').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.c_cyc_net || this._resolved?.map?.e_cyc_imp));
    this._$('eg-c-sol').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.e_cyc_sol || this._resolved?.map?.e_yr_imp));
    this._$('eg-c-tier').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.rate_imp || this._resolved?.map?.tier_now));
    this._$('eg-ph0').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.e_imp0));
    this._$('eg-ph1').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.e_imp1));
    this._$('eg-ph2').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.e_imp2));
    this._$('eg-ph3').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.ch3_cy_cost));
    this._$('eg-dem-card').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.demand_15m));
    this._$('cmp-dem-c').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.demand_15m));
    this._$('cmp-bill-c').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.c_day_net));
    this._$('cmp-rate-c').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.rate_imp));
    this._$('fw-upd-pill').addEventListener('click', () => this._fireMoreInfo(this._updEntityId));
    this._$('alm-banner').addEventListener('click', () => {
      if ((this._config.view_mode || 'tabs') === 'tabs') this._switchView('alm');
    });
    this._$('alm-pill').addEventListener('click', () => {
      const mode = this._config.view_mode || 'tabs';
      if (mode === 'combined') {
        this._$('alerts-pane')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        this._fireMoreInfo(this._resolved?.map?.alarm_event || this._resolved?.map?.alm_outage);
      }
    });
    this._$('sc-btn-tot').addEventListener('click', () => this._setScopeMode('tot'));
    this._$('sc-btn-ph').addEventListener('click', () => this._setScopeMode('ph'));
    this._$('ev-card').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.alarm_event));
    this._$('btn-clr-e').addEventListener('click', () => this._pressButton('btn_clear_energy'));
    this._$('btn-rst-afe').addEventListener('click', () => this._pressButton('btn_afe_reset'));
    this._$('btn-reboot').addEventListener('click', () => this._pressButton('btn_reboot'));

    this._$('kpi-ptot-wrap').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.p_tot));
    this._$('kpi-pf').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.pf_tot));
    this._$('kpi-freq-wrap').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.freq));
    this._$('kpi-eimp-wrap').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.e_imp));
    this._$('kpi-eexp-wrap').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.e_exp));
    this._$('ll-ab-c').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.uab));
    this._$('ll-bc-c').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.ubc));
    this._$('ll-ca-c').addEventListener('click', () => this._fireMoreInfo(this._resolved?.map?.uca));
    for (let i = 0; i < 4; i++) {
      this._$('cc-hero-' + i).addEventListener('click', () => this._fireMoreInfo(i < 3 ? this._resolved?.map?.['p' + i] : this._resolved?.map?.i3));
      this._$('cc-m1v-' + i).addEventListener('click', () => this._fireMoreInfo(i < 3 ? this._resolved?.map?.['u' + i] : this._resolved?.map?.i3));
      this._$('cc-m2v-' + i).addEventListener('click', () => this._fireMoreInfo(i < 3 ? this._resolved?.map?.['i' + i] : this._resolved?.map?.s3));
      this._$('cc-m3v-' + i).addEventListener('click', () => this._fireMoreInfo(i < 3 ? this._resolved?.map?.['pf' + i] : this._resolved?.map?.s3));
    }

    this._domReady = true;
    this._applyLayoutConfig();
  }

  _switchView(tab) {
    this._activeTab = tab;
    this._lastSig = '';
    this._applyLayoutConfig();
    if (this._hass) this._update();
  }

  _applyLayoutConfig() {
    if (!this._domReady) return;
    const shell = this._$('shell');
    const dark = this._isDark();
    shell.setAttribute('data-theme', dark ? 'dark' : 'light');
    shell.classList.toggle('compact', !!this._config.compact);
    this._$('hdr').style.display = this._config.show_header === false ? 'none' : 'flex';

    const mode = this._config.view_mode || 'tabs';
    shell.classList.toggle('mode-compact', mode === 'compact');
    const tabsEl = this._$('view-tabs');
    const pillEl = this._$('alm-pill');
    const telePane = this._$('cockpit-body');
    const engPane = this._$('energy-pane');
    const almPane = this._$('alerts-pane');

    if (mode === 'tabs') {
      tabsEl.style.display = 'inline-flex';
      pillEl.style.display = 'none';
      this._$('vtab-tele').classList.toggle('active', this._activeTab === 'tele');
      this._$('vtab-eng').classList.toggle('active', this._activeTab === 'eng');
      this._$('vtab-alm').classList.toggle('active', this._activeTab === 'alm');
      telePane.style.display = this._activeTab === 'tele' ? 'block' : 'none';
      engPane.classList.toggle('show', this._activeTab === 'eng');
      engPane.classList.remove('combined-sep');
      almPane.classList.toggle('show', this._activeTab === 'alm');
      almPane.classList.remove('combined-sep');
    } else if (mode === 'combined') {
      tabsEl.style.display = 'none';
      pillEl.style.display = 'inline-flex';
      telePane.style.display = 'block';
      engPane.classList.add('show', 'combined-sep');
      almPane.classList.add('show', 'combined-sep');
    } else if (mode === 'telemetry_only' || mode === 'compact') {
      tabsEl.style.display = 'none';
      pillEl.style.display = 'inline-flex';
      telePane.style.display = 'block';
      engPane.classList.remove('show');
      almPane.classList.remove('show');
    } else if (mode === 'energy_only') {
      tabsEl.style.display = 'none';
      pillEl.style.display = 'inline-flex';
      telePane.style.display = 'none';
      engPane.classList.add('show');
      engPane.classList.remove('combined-sep');
      almPane.classList.remove('show');
    } else {
      tabsEl.style.display = 'none';
      pillEl.style.display = 'inline-flex';
      telePane.style.display = 'none';
      engPane.classList.remove('show');
      almPane.classList.add('show');
      almPane.classList.remove('combined-sep');
    }

    if (this._config.show_alerts === false) {
      this._$('alm-banner').style.display = 'none';
    }
  }

  _setScopeMode(m) {
    this._scopeMode = m;
    this._$('sc-btn-tot').classList.toggle('active', m === 'tot');
    this._$('sc-btn-ph').classList.toggle('active', m === 'ph');
    this._drawScope();
  }

  _num(eid) {
    if (!eid) return NaN;
    const st = this._hass?.states?.[eid];
    if (!st || st.state === 'unavailable' || st.state === 'unknown') return NaN;
    const v = parseFloat(st.state);
    return Number.isFinite(v) ? v : NaN;
  }

  _str(eid) {
    if (!eid) return '';
    const st = this._hass?.states?.[eid];
    if (!st || st.state === 'unavailable' || st.state === 'unknown') return '';
    return String(st.state);
  }

  _findUpdateEntity(res) {
    const devId = res?.device?.id;
    const entReg = this._hass?.entities || {};
    for (const [eid, meta] of Object.entries(entReg)) {
      if (eid.startsWith('update.') && devId && meta?.device_id === devId) return eid;
    }
    for (const eid of Object.keys(this._hass?.states || {})) {
      if (eid.startsWith('update.') && (eid.includes('sinerail') || eid.includes('em4')) && eid.includes('firmware')) return eid;
    }
    return '';
  }

  _update() {
    if (!this._domReady || !this._hass) return;
    const res = this._resolveEntities();
    const m = res.map;

    const dark = this._isDark();
    const lang = pickLang(this._hass, this._config?.language);
    let sig = `${dark ? 'D' : 'L'}|${lang}|${this._config.title || ''}|${this._config.show_alerts}|${this._config.view_mode}|`;
    let boundCount = 0;
    for (const k of UNIQUE_SLOTS) {
      const eid = m[k];
      if (!eid) continue;
      boundCount++;
      const st = this._hass.states[eid];
      sig += `${k}=${st ? st.state + '@' + st.last_updated : 'x'};`;
    }
    if (sig === this._lastSig) return;
    const prevThemeDark = this._$('shell').getAttribute('data-theme') === 'dark';
    const langChanged = this._lastLang !== lang;
    this._lastLang = lang;
    this._lastSig = sig;
    if (prevThemeDark !== dark) {
      this._applyLayoutConfig();
    }

    // i18n labels
    this._$('lbl-vtab-tele').textContent = this._t('tab_tele');
    this._$('lbl-vtab-eng').textContent = this._t('tab_eng');
    this._$('lbl-vtab-alm').textContent = this._t('tab_alm');
    this._$('lbl-scope').textContent = this._t('tot_pwr_scope');
    this._$('sc-btn-tot').textContent = this._t('sc_tot');
    this._$('sc-btn-ph').textContent = this._t('sc_ph');
    this._$('lbl-bal').textContent = this._t('load_bal');
    this._$('lbl-pff').textContent = this._t('pf_freq');
    this._$('lbl-syspf').textContent = this._t('sys_pf');
    this._$('lbl-freq').textContent = this._t('line_freq');
    this._$('lbl-eng').textContent = this._t('energy_acc');
    this._$('lbl-eimp').textContent = this._t('e_imp');
    this._$('lbl-eexp').textContent = this._t('e_exp');
    this._$('lbl-net').textContent = this._t('net');
    this._$('lbl-phasor').textContent = this._t('phasor');
    this._$('phasor-leg').textContent = this._t('ph_leg');
    this._$('lbl-alm-matrix').textContent = this._t('alm_matrix');
    this._$('lbl-alm-ev').textContent = this._t('alm_ev_t');
    this._$('lbl-alm-diag').textContent = this._t('alm_diag_t');
    this._$('btn-clr-e').textContent = this._t('btn_clr_e');
    this._$('btn-rst-afe').textContent = this._t('btn_rst_afe');
    this._$('btn-reboot').textContent = this._t('btn_reboot');

    if (boundCount === 0) {
      this._$('empty-box').textContent = this._t('no_dev');
      this._$('empty-box').style.display = 'block';
      this._$('cockpit-body').style.display = 'none';
      this._$('energy-pane').classList.remove('show');
      this._$('alerts-pane').classList.remove('show');
      return;
    }
    this._$('empty-box').style.display = 'none';
    this._applyLayoutConfig();

    // Header
    const dev = res.device;
    if (this._config.title) {
      this._$('hdr-title').textContent = this._config.title;
    } else if (dev) {
      const dn = dev.name_by_user || dev.name || 'SineRail EM4-PoE';
      this._$('hdr-title').innerHTML = escHtml(dn).replace(/(EM4-PoE)/, '<span style="color:var(--accent-gold)">$1</span>');
    }
    const subParts = [];
    if (dev?.sw_version) subParts.push(`FW ${dev.sw_version}`);
    if (dev?.hw_version) subParts.push(`HW ${dev.hw_version}`);
    this._$('hdr-sub').textContent = subParts.length ? subParts.join(' · ') : 'Precision Power Analyzer';

    this._backfillHistory(m);

    // Core Telemetry KPIs
    const ptot = this._num(m.p_tot);
    const qtot = this._num(m.q_tot);
    const stot = this._num(m.s_tot);
    const pfTot = this._num(m.pf_tot);
    const freq = this._num(m.freq);
    const eimp = this._num(m.e_imp);
    const eexp = this._num(m.e_exp);
    const wiringStr = this._str(m.wiring) || 'OK';

    const isOutage = this._str(m.alm_outage) === 'on' || (Number.isFinite(freq) && freq < 10);
    const isExport = Number.isFinite(ptot) && ptot < -0.5;

    this._$('kpi-ptot').textContent = fmtNum(ptot, 1);
    this._$('kpi-qtot').textContent = fmtNum(qtot, 1);
    this._$('kpi-stot').textContent = fmtNum(stot, 1);
    this._$('kpi-dir').textContent = isExport ? this._t('dir_exp') : this._t('dir_imp');
    this._$('kpi-dir').className = 'badge ' + (isExport ? 'b-exp' : 'b-imp');

    this._$('kpi-pf').textContent = fmtSigned(pfTot, 3);
    this._$('kpi-freq').textContent = fmtNum(freq, 2);
    this._$('kpi-live').textContent = isOutage ? this._t('st_out') : this._t('st_live');
    this._$('kpi-live').className = 'badge ' + (isOutage ? 'b-err' : 'b-ok');
    this._$('kpi-wiring-sub').textContent = `${this._t('wiring')}: ${wiringStr}`;

    this._$('kpi-eimp').textContent = fmtNum(eimp, 4);
    this._$('kpi-eexp').textContent = fmtNum(eexp, 4);
    this._$('kpi-enet').textContent = (Number.isFinite(eimp) && Number.isFinite(eexp)) ? (eimp - eexp).toFixed(4) : '—';

    const u = [0, 1, 2].map(i => this._num(m['u' + i]));
    const cur = [0, 1, 2].map(i => this._num(m['i' + i]));
    const p = [0, 1, 2].map(i => this._num(m['p' + i]));
    const pf = [0, 1, 2].map(i => this._num(m['pf' + i]));

    const ap = p.map(x => Number.isFinite(x) ? Math.abs(x) : 0);
    const pSum = ap[0] + ap[1] + ap[2];
    const pct = pSum > 1 ? ap.map(x => (x / pSum) * 100) : [33.3, 33.3, 33.4];
    for (let i = 0; i < 3; i++) {
      this._$('bal-s' + i).style.width = pct[i].toFixed(1) + '%';
      this._$('bal-t' + i).textContent = (pSum > 1 ? Math.round(pct[i]) : 0) + '%';
    }

    const pTotState = m.p_tot ? this._hass.states[m.p_tot] : null;
    const lu = pTotState?.last_updated || '';
    const nowMs = Date.now();
    if (Number.isFinite(ptot) && (lu !== this._lastScopeTs || !this._scopeHist.length) && (nowMs - this._lastScopePushMs >= 700 || !this._scopeHist.length)) {
      this._lastScopeTs = lu;
      this._lastScopePushMs = nowMs;
      const ptTs = Date.parse(lu) || nowMs;
      this._scopeHist.push({
        ts: ptTs,
        tot: ptot,
        p0: Number.isFinite(p[0]) ? p[0] : 0,
        p1: Number.isFinite(p[1]) ? p[1] : 0,
        p2: Number.isFinite(p[2]) ? p[2] : 0
      });
      if (this._scopeHist.length > 120) this._scopeHist.shift();
      this._drawScope();
    } else if (!this._scopeHist.length || prevThemeDark !== dark || langChanged) {
      this._drawScope();
    }

    // Channel 0..2 cards
    const maxP = Math.max(1000, ...ap);
    const almVolt = this._str(m.alm_voltage) === 'on';
    const almOver = this._str(m.alm_overload) === 'on';
    const almLoss = this._str(m.alm_phase_loss) === 'on';

    for (let i = 0; i < 3; i++) {
      const hasAny = Number.isFinite(u[i]) || Number.isFinite(cur[i]) || Number.isFinite(p[i]);
      this._$('cc-' + i).style.opacity = hasAny ? '1' : '0.42';
      this._$('cc-lbl-' + i).textContent = `CH${i} · ${this._chLabel(res.labels[i]).toUpperCase()}`;

      const phaseAlert = hasAny && ((Number.isFinite(u[i]) && u[i] < 50 && (almLoss || isOutage)) || almOver || almVolt);
      this._$('cc-flg-' + i).innerHTML = hasAny
        ? (phaseAlert ? `<span class="badge b-warn">${escHtml(this._t('b_alm'))}</span>` : `<span class="badge b-ok">${escHtml(this._t('b_ok'))}</span>`)
        : '<span class="badge b-cyan">—</span>';

      this._$('cc-main-' + i).textContent = fmtSigned(p[i], 1);
      this._$('cc-unit-' + i).textContent = 'W';
      const va = (Number.isFinite(u[i]) && Number.isFinite(cur[i])) ? (u[i] * cur[i]) : NaN;
      this._$('cc-sub-' + i).textContent = Number.isFinite(va) ? `${va.toFixed(0)} VA` : '—';

      this._$('cc-m1k-' + i).textContent = this._t('m_v');
      this._$('cc-m2k-' + i).textContent = this._t('m_i');
      this._$('cc-m3k-' + i).textContent = this._t('m_pf');
      this._$('cc-m1v-' + i).textContent = Number.isFinite(u[i]) ? `${u[i].toFixed(2)} V` : '—';
      this._$('cc-m2v-' + i).textContent = Number.isFinite(cur[i]) ? `${cur[i].toFixed(3)} A` : '—';
      if (Number.isFinite(pf[i])) {
        const noLoad = Math.abs(pf[i]) < 0.001 && (!Number.isFinite(cur[i]) || Math.abs(cur[i]) < 0.05);
        const clamped = Math.max(-1, Math.min(1, Math.abs(pf[i])));
        const ang = noLoad ? 0 : (Math.acos(clamped) * 180 / Math.PI);
        this._$('cc-m3v-' + i).textContent = `${fmtSigned(pf[i], 3)} · ${ang.toFixed(0)}°`;
      } else {
        this._$('cc-m3v-' + i).textContent = '—';
      }

      const pctBar = Number.isFinite(p[i]) ? Math.min(50, Math.abs(p[i]) / maxP * 50) : 0;
      const isExpCh = Number.isFinite(p[i]) && p[i] < -0.5;
      this._$('cc-bl-' + i).style.width = isExpCh ? pctBar.toFixed(1) + '%' : '0%';
      this._$('cc-br-' + i).style.width = (!isExpCh && Number.isFinite(p[i]) && p[i] > 0.5) ? pctBar.toFixed(1) + '%' : '0%';
    }

    // Channel 3
    const i3 = this._num(m.i3);
    const s3 = this._num(m.s3);
    const hasCh3 = Number.isFinite(i3) || Number.isFinite(s3);
    const isAux4th = Number.isFinite(s3);
    this._$('cc-3').style.opacity = hasCh3 ? '1' : '0.42';
    this._$('cc-lbl-3').textContent = `CH3 · ${this._chLabel(res.labels[3]).toUpperCase()}`;
    const maxPhI = Math.max(0.1, ...cur.filter(Number.isFinite));
    const nRatio = Number.isFinite(i3) ? (i3 / maxPhI) * 100 : 0;
    const nHigh = this._str(m.alm_unbal) === 'on' || (Number.isFinite(i3) && i3 >= 16);

    if (isAux4th) {
      this._$('cc-main-3').textContent = fmtNum(s3, 1);
      this._$('cc-unit-3').textContent = 'VA';
      this._$('cc-sub-3').textContent = this._t('m_va');
      this._$('cc-flg-3').innerHTML = '<span class="badge b-cyan">AUX</span>';
      this._$('cc-m1k-3').textContent = this._t('m_i');
      this._$('cc-m1v-3').textContent = Number.isFinite(i3) ? `${i3.toFixed(3)} A` : '—';
      this._$('cc-m2k-3').textContent = this._t('m_v');
      this._$('cc-m2v-3').textContent = this._t('m_rms');
      this._$('cc-m3k-3').textContent = this._t('m_pwr');
      this._$('cc-m3v-3').textContent = `${fmtNum(s3, 0)} VA`;
      const fill = this._$('cc-bu-3');
      fill.style.width = Math.min(100, (Math.abs(s3) / Math.max(1000, maxP)) * 100).toFixed(1) + '%';
      fill.style.backgroundColor = 'var(--accent-cyan)';
    } else {
      this._$('cc-main-3').textContent = fmtNum(i3, 3);
      this._$('cc-unit-3').textContent = 'A';
      this._$('cc-sub-3').textContent = hasCh3 ? (nHigh ? this._t('n_high') : this._t('n_bal')) : '—';
      this._$('cc-flg-3').innerHTML = hasCh3
        ? (nHigh ? `<span class="badge b-warn">${escHtml(this._t('b_hi'))}</span>` : `<span class="badge b-ok">${escHtml(this._t('b_ok'))}</span>`)
        : '<span class="badge b-cyan">—</span>';
      this._$('cc-m1k-3').textContent = this._t('m_in');
      this._$('cc-m1v-3').textContent = Number.isFinite(i3) ? `${Math.min(999, nRatio).toFixed(1)}%` : '—';
      this._$('cc-m2k-3').textContent = this._t('m_v');
      this._$('cc-m2v-3').textContent = this._t('m_rms');
      this._$('cc-m3k-3').textContent = this._t('m_pwr');
      this._$('cc-m3v-3').textContent = this._t('m_rms');
      const fill = this._$('cc-bu-3');
      fill.style.width = Math.min(100, nRatio).toFixed(1) + '%';
      fill.style.backgroundColor = nHigh ? 'var(--status-warn)' : 'var(--phase-n)';
    }

    // Line-to-Line Voltages
    const uab = this._num(m.uab);
    const ubc = this._num(m.ubc);
    const uca = this._num(m.uca);
    this._$('ll-ab').textContent = Number.isFinite(uab) ? `${uab.toFixed(1)} V` : '—';
    this._$('ll-bc').textContent = Number.isFinite(ubc) ? `${ubc.toFixed(1)} V` : '—';
    this._$('ll-ca').textContent = Number.isFinite(uca) ? `${uca.toFixed(1)} V` : '—';

    this._drawPhasor(u, cur, p, pf, wiringStr);
    this._updateAlertsPane(m, wiringStr, res);
  }

  _updateAlertsPane(m, wiringStr, res) {
    const active = [];
    let hasCrit = false;
    let matrixHtml = '';

    for (const def of ALARM_DEFS) {
      const eid = m[def.key];
      const stObj = eid ? this._hass.states[eid] : null;
      const on = stObj?.state === 'on';
      if (on) {
        active.push({ ...def, eid });
        if (def.sev === 'CRIT') hasCrit = true;
      }
      const cls = on ? (def.sev === 'CRIT' ? 'on-crit' : 'on-warn') : '';
      const badge = on
        ? `<span class="badge ${def.sev === 'CRIT' ? 'b-err' : 'b-warn'}">${def.sev}</span>`
        : `<span class="badge b-ok">${escHtml(this._t('b_ok'))}</span>`;
      const ts = stObj?.last_changed ? fmtLocalTime(stObj.last_changed) : '—';
      matrixHtml += `<div class="alm-tile ${cls}" data-eid="${escHtml(eid || '')}">
        <div class="alm-tile-top"><span class="alm-tile-name">${escHtml(this._t(def.tk))}</span>${badge}</div>
        <div class="alm-tile-sub mono">${eid ? (on ? escHtml(this._t('b_act')) + ' · ' + ts : escHtml(this._t('b_ok')) + ' · ' + ts) : '—'}</div>
      </div>`;
    }

    const evState = m.alarm_event ? this._hass.states[m.alarm_event] : null;
    const evAttr = evState?.attributes || {};
    const evMsg = evAttr.message || '';
    const evType = evAttr.event_type || '';

    // Update Alerts tab badge, summary pill, and emergency banner
    const tabCnt = this._$('vtab-cnt');
    tabCnt.textContent = String(active.length);
    tabCnt.className = 'tab-cnt mono' + (active.length ? (hasCrit ? ' crit' : ' warn') : '');

    const pill = this._$('alm-pill');
    const pillT = this._$('alm-pill-t');
    const sumBadge = this._$('alm-sum-badge');
    const banner = this._$('alm-banner');

    if (active.length === 0) {
      pill.className = 'pill ok';
      pillT.textContent = this._t('all_ok');
      sumBadge.className = 'badge b-ok mono';
      sumBadge.textContent = this._t('all_ok');
      banner.style.display = 'none';
    } else {
      pill.className = 'pill ' + (hasCrit ? 'crit' : 'warn');
      const firstName = this._t(active[0].tk);
      pillT.textContent = active.length === 1 ? firstName : `${active.length} ${this._t('alm_active')}`;
      sumBadge.className = 'badge mono ' + (hasCrit ? 'b-err' : 'b-warn');
      sumBadge.textContent = `${active.length} ${this._t('alm_active')}`;
      if (this._config.show_alerts !== false && this._activeTab === 'tele' && (this._config.view_mode || 'tabs') === 'tabs') {
        banner.style.display = 'block';
        banner.className = 'alm-banner' + (hasCrit ? '' : ' warn');
        const names = active.map(a => this._t(a.tk)).join(' / ');
        banner.textContent = evMsg ? `⚠ ${names} — ${evMsg}` : `⚠ ${names}`;
      } else {
        banner.style.display = 'none';
      }
    }

    const matEl = this._$('alm-matrix');
    matEl.innerHTML = matrixHtml;
    matEl.querySelectorAll('.alm-tile').forEach(el => {
      el.addEventListener('click', () => this._fireMoreInfo(el.getAttribute('data-eid')));
    });

    // Latest Event Card
    const sevBadge = this._$('ev-sev-badge');
    const sev = String(evAttr.severity || '').toUpperCase();
    sevBadge.textContent = sev || 'INFO';
    sevBadge.className = 'badge mono ' + (sev === 'CRIT' ? 'b-err' : (sev === 'WARN' ? 'b-warn' : 'b-cyan'));

    if (evType || evMsg) {
      const chStr = Number.isFinite(evAttr.channel) ? (evAttr.channel < 0 ? 'SYS' : `CH${evAttr.channel}`) : '—';
      const valStr = Number.isFinite(evAttr.value) ? String(evAttr.value) : '—';
      const tsStr = evState?.state && evState.state !== 'unknown' ? fmtLocalTime(evState.state) : '—';
      this._$('ev-body').innerHTML =
        `<div class="kv"><span class="kv-k">${escHtml(this._t('ev_type'))}</span><span class="kv-v mono">${escHtml(evType || '—')}</span></div>` +
        `<div class="kv"><span class="kv-k">${escHtml(this._t('ev_ch'))}</span><span class="kv-v mono">${escHtml(chStr)}</span></div>` +
        `<div class="kv"><span class="kv-k">${escHtml(this._t('ev_val'))}</span><span class="kv-v mono">${escHtml(valStr)}</span></div>` +
        `<div class="kv"><span class="kv-k">${escHtml(this._t('ev_ts'))}</span><span class="kv-v mono">${escHtml(tsStr)}</span></div>` +
        `<div class="kv"><span class="kv-k">${escHtml(this._t('ev_msg'))}</span><span class="kv-v">${escHtml(evMsg || '—')}</span></div>`;
    } else {
      this._$('ev-body').innerHTML = `<div style="padding:18px 0;color:var(--text-muted);font-size:12.5px">${escHtml(this._t('no_ev'))}</div>`;
    }

    // Diagnostics & Maintenance Card
    const cal = this._str(m.cal) || '—';
    const spi = this._str(m.spi_err) || '0';
    const rst = this._str(m.hw_rst) || '0';
    const up = fmtUptime(this._num(m.uptime_s));
    const rssi = this._str(m.wifi_rssi);
    let diagHtml =
      `<div class="kv"><span class="kv-k">${escHtml(this._t('wiring'))}</span><span class="kv-v mono">${escHtml(wiringStr)}</span></div>` +
      `<div class="kv"><span class="kv-k">${escHtml(this._t('diag_cal'))}</span><span class="kv-v mono">${escHtml(cal)}</span></div>` +
      `<div class="kv"><span class="kv-k">${escHtml(this._t('diag_spi'))}</span><span class="kv-v mono">${escHtml(spi)}</span></div>` +
      `<div class="kv"><span class="kv-k">${escHtml(this._t('diag_rst'))}</span><span class="kv-v mono">${escHtml(rst)}</span></div>` +
      `<div class="kv"><span class="kv-k">${escHtml(this._t('diag_up'))}</span><span class="kv-v mono">${escHtml(up)}</span></div>`;
    if (rssi) {
      diagHtml += `<div class="kv"><span class="kv-k">${escHtml(this._t('diag_wifi'))}</span><span class="kv-v mono">${escHtml(rssi)} dBm</span></div>`;
    }
    this._$('diag-body').innerHTML = diagHtml;

    this._$('btn-clr-e').disabled = !m.btn_clear_energy;
    this._$('btn-rst-afe').disabled = !m.btn_afe_reset;
    this._$('btn-reboot').disabled = !m.btn_reboot;

    const updEid = this._findUpdateEntity(res);
    this._updEntityId = updEid;
    const updSt = updEid ? this._hass?.states?.[updEid] : null;
    if (updSt && updSt.state === 'on') {
      const lv = updSt.attributes?.latest_version || '';
      this._$('fw-upd-t').textContent = `${this._t('fw_upd')}${lv ? ' v' + lv : ''}`;
      this._$('fw-upd-pill').style.display = 'inline-flex';
    } else {
      this._$('fw-upd-pill').style.display = 'none';
    }

    this._updateEnergyPane(m, res);
  }

  _curPrefix(eid) {
    const u = eid ? (this._hass?.states?.[eid]?.attributes?.unit_of_measurement || '') : '';
    const map = { USD: '$', EUR: '€', GBP: '£', CNY: '¥', JPY: '¥', AUD: 'A$', KRW: '₩', TWD: 'NT$', CAD: 'C$', CHF: 'CHF ' };
    return map[u] || (u ? u + ' ' : '$');
  }

  _fmtMoney(v, cur) {
    if (!Number.isFinite(v)) return '—';
    if (Math.abs(v) < 0.005) return `${cur}0.00`;
    return `${v < 0 ? '-' : ''}${cur}${Math.abs(v).toFixed(2)}`;
  }

  _updateEnergyPane(m, res) {
    this._$('lbl-eg-today').textContent = this._t('eng_today');
    this._$('lbl-eg-cycle').textContent = this._t('eng_cycle');
    this._$('lbl-eg-sol').textContent = this._t('eng_solar_yr');
    this._$('lbl-eg-tier').textContent = this._t('eng_tier');
    this._$('lbl-eg-dimp').textContent = this._t('e_imp');
    this._$('lbl-eg-cimp').textContent = this._t('e_imp');
    this._$('lbl-eg-cost').textContent = this._t('eng_cost');
    this._$('lbl-eg-cred').textContent = this._t('eng_cred');
    this._$('lbl-eg-chart').textContent = this._t('eng_chart');
    this._$('lbl-eg-che').textContent = this._t('eng_ch_e');
    this._$('lbl-eg-l1').textContent = this._t('e_imp');

    const cur = this._curPrefix(m.c_day_net || m.c_cyc_net || m.c_day);
    const curUnit = (m.c_day_net && this._hass?.states?.[m.c_day_net]?.attributes?.unit_of_measurement) ||
                    (m.c_cyc_net && this._hass?.states?.[m.c_cyc_net]?.attributes?.unit_of_measurement) || '—';
    const hasSol = Boolean(m.e_day_sol || m.e_cyc_sol || m.p_sol);

    this._$('lbl-eg-dout').textContent = hasSol ? this._t('eng_sol') : this._t('e_exp');
    this._$('lbl-eg-cout').textContent = hasSol ? this._t('eng_sol') : this._t('e_exp');
    this._$('lbl-eg-l2').textContent = hasSol ? this._t('eng_sol') : this._t('e_exp');

    const dNet = this._num(m.c_day_net), dImp = this._num(m.e_day_imp);
    const dOut = this._num(hasSol ? m.e_day_sol : m.e_day_exp);
    this._$('eg-tou').textContent = this._str(m.tou_now) || '—';
    this._$('eg-d-net').textContent = this._fmtMoney(dNet, cur);
    this._$('eg-d-net').style.color = (Number.isFinite(dNet) && dNet < -0.005) ? 'var(--status-ok)' : 'var(--accent-gold)';
    this._$('eg-d-imp').textContent = fmtNum(dImp, 3);
    this._$('eg-d-out').textContent = fmtNum(dOut, 3);

    const cNet = this._num(m.c_cyc_net), cImp = this._num(m.e_cyc_imp), cCost = this._num(m.c_cyc), cRev = this._num(m.c_cyc_rev);
    const cOut = this._num(hasSol ? m.e_cyc_sol : m.e_cyc_exp);
    this._$('eg-cur-b').textContent = curUnit;
    this._$('eg-c-net').textContent = this._fmtMoney(cNet, cur);
    this._$('eg-c-net').style.color = (Number.isFinite(cNet) && cNet < -0.005) ? 'var(--status-ok)' : 'var(--accent-gold)';
    this._$('eg-c-imp').textContent = fmtNum(cImp, 3);
    this._$('eg-c-cost').textContent = this._fmtMoney(cCost, cur);
    this._$('eg-c-out').textContent = fmtNum(cOut, 3);
    this._$('eg-c-rev').textContent = this._fmtMoney(cRev, cur);

    const yrImp = this._num(m.e_yr_imp);
    if (hasSol) {
      const cycSol = this._num(m.e_cyc_sol), pSol = this._num(m.p_sol), selfPct = this._num(m.self_pct);
      this._$('eg-sol-b').textContent = 'SOLAR PV';
      this._$('eg-sol-val').innerHTML = `${fmtNum(cycSol, 2)} <span class="kpi-unit">kWh</span>`;
      this._$('eg-sol-s1').textContent = Number.isFinite(selfPct)
        ? `${this._t('eng_sol')}: ${fmtNum(pSol, 0)} W · ${this._t('eng_self')}: ${fmtNum(selfPct, 1)}%`
        : `${this._t('eng_sol')}: ${fmtNum(pSol, 0)} W`;
      this._$('eg-sol-s2').textContent = `${this._t('eng_yr_imp')}: ${fmtNum(yrImp, 2)} kWh`;
    } else {
      const eImp = this._num(m.e_imp), eExp = this._num(m.e_exp);
      this._$('eg-sol-b').textContent = 'YEAR';
      this._$('eg-sol-val').innerHTML = `${fmtNum(yrImp, 2)} <span class="kpi-unit">kWh</span>`;
      this._$('eg-sol-s1').textContent = `${this._t('e_imp')}: ${fmtNum(eImp, 2)} kWh`;
      this._$('eg-sol-s2').textContent = `${this._t('e_exp')}: ${fmtNum(eExp, 2)} kWh`;
    }

    const rate = this._num(m.rate_imp), tierPct = this._num(m.tier_pct);
    const tierStr = this._str(m.tier_now) || 'FLAT';
    const isTiered = /^Tier\s+\d/i.test(tierStr) && Number.isFinite(tierPct);
    this._$('eg-tier-b').textContent = tierStr;
    this._$('eg-rate-val').innerHTML = Number.isFinite(rate) ? `${cur}${rate.toFixed(4)}<span class="kpi-unit">/kWh</span>` : '—';
    const pctClamped = isTiered ? Math.min(100, Math.max(0, tierPct)) : 0;
    this._$('eg-tier-fill').style.width = `${pctClamped.toFixed(1)}%`;
    this._$('eg-tier-sub').textContent = isTiered
      ? `${tierStr} · ${pctClamped.toFixed(1)}% · ${this._str(m.tou_now) || '—'}`
      : `${tierStr} · ${this._str(m.tou_now) || '—'}`;

    this._$('lbl-eg-dem').textContent = this._t('dem_t');
    this._$('lbl-eg-dem-now').textContent = this._t('dem_15m');
    this._$('lbl-eg-dem-td').textContent = this._t('dem_pk_td');
    this._$('lbl-eg-dem-cy').textContent = this._t('dem_pk_cy');
    this._$('lbl-cmp-dem').textContent = this._t('dem_15m');
    this._$('lbl-cmp-bill').textContent = this._t('eng_today');
    this._$('lbl-cmp-rate').textContent = this._t('eng_rate');

    const demNow = this._num(m.demand_15m), demTd = this._num(m.peak_demand_today), demCy = this._num(m.peak_demand_cycle);
    this._$('eg-dem-now').textContent = Number.isFinite(demNow) ? `${demNow.toFixed(3)} kW` : '—';
    this._$('eg-dem-td').textContent = Number.isFinite(demTd) ? `${demTd.toFixed(3)} kW` : '—';
    this._$('eg-dem-cy').textContent = Number.isFinite(demCy) ? `${demCy.toFixed(3)} kW` : '—';
    this._$('cmp-dem-v').textContent = Number.isFinite(demNow) ? `${demNow.toFixed(2)} kW` : '—';
    this._$('cmp-bill-v').textContent = this._fmtMoney(dNet, cur);
    this._$('cmp-rate-v').textContent = Number.isFinite(rate) ? `${cur}${rate.toFixed(3)}` : '—';

    for (let i = 0; i < 3; i++) {
      this._$('eg-ph' + i + '-k').textContent = this._chLabel(res.labels[i]);
      const v = this._num(m['e_imp' + i]);
      this._$('eg-ph' + i + '-v').textContent = Number.isFinite(v) ? `${v.toFixed(2)} kWh` : '—';
      const cc = this._num(m['ch' + i + '_cy_cost']);
      this._$('eg-ph' + i + '-cost').textContent = Number.isFinite(cc) ? this._fmtMoney(cc, cur) : '—';
    }
    const showCh3 = Boolean(m.ch3_cy_cost);
    this._$('eg-ph3').style.display = showCh3 ? 'block' : 'none';
    this._$('eg-ph-grid').classList.toggle('four', showCh3);
    if (showCh3) {
      this._$('eg-ph3-k').textContent = this._chLabel(res.labels[3] || 'Aux / Ch3');
      const v3 = this._num(m.i3);
      this._$('eg-ph3-v').textContent = Number.isFinite(v3) ? `${v3.toFixed(2)} A` : '—';
      const cc3 = this._num(m.ch3_cy_cost);
      this._$('eg-ph3-cost').textContent = Number.isFinite(cc3) ? this._fmtMoney(cc3, cur) : '—';
    }

    this._backfillEnergyHistory(m, hasSol);
    this._drawEnergyChart(dImp, dOut);
  }

  async _backfillEnergyHistory(m, hasSol) {
    const e1 = m.e_day_imp, e2 = hasSol ? m.e_day_sol : m.e_day_exp;
    const ids = [e1, e2].filter(Boolean);
    const nowD = new Date();
    const dayTag = `${nowD.getFullYear()}-${nowD.getMonth() + 1}-${nowD.getDate()}`;
    const key = `${ids.join(',')}|${dayTag}`;
    if (!ids.length || !this._hass?.callApi || this._engHistLoadedFor === key) return;
    this._engHistLoadedFor = key;
    try {
      const start = new Date(Date.now() - 7 * 86400 * 1000).toISOString();
      const url = `history/period/${encodeURIComponent(start)}?filter_entity_id=${encodeURIComponent(ids.join(','))}&minimal_response&no_attributes`;
      const res = await this._hass.callApi('GET', url);
      if (!Array.isArray(res)) return;
      const byDay = {};
      const ingest = (series, field) => {
        if (!Array.isArray(series)) return;
        for (const pt of series) {
          const ts = typeof pt.lu === 'number' ? pt.lu * 1000
            : (typeof pt.lc === 'number' ? pt.lc * 1000
              : (Date.parse(pt.last_updated || pt.last_changed || '') || 0));
          const v = parseFloat(pt.s ?? pt.state);
          if (!ts || !Number.isFinite(v)) continue;
          const d = new Date(ts);
          const dk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          if (!byDay[dk]) byDay[dk] = { dk, lbl: `${d.getMonth() + 1}/${d.getDate()}`, imp: 0, out: 0 };
          if (v > byDay[dk][field]) byDay[dk][field] = v;
        }
      };
      for (const s of res) {
        if (!Array.isArray(s) || !s.length) continue;
        if (s[0].entity_id === e1) ingest(s, 'imp');
        if (s[0].entity_id === e2) ingest(s, 'out');
      }
      this._engHist = Object.values(byDay).sort((a, b) => a.dk.localeCompare(b.dk)).slice(-7);
      this._drawEnergyChart(this._num(e1), this._num(e2));
    } catch (_) {}
  }

  _drawEnergyChart(todayImp, todayOut) {
    const svg = this._$('eg-bar-svg');
    if (!svg) return;
    let arr = this._engHist.slice();
    const now = new Date();
    const todayDk = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const todayLbl = `${now.getMonth() + 1}/${now.getDate()}`;
    if (Number.isFinite(todayImp) || Number.isFinite(todayOut)) {
      const ti = Number.isFinite(todayImp) ? todayImp : 0;
      const to = Number.isFinite(todayOut) ? todayOut : 0;
      const idx = arr.findIndex(x => x.dk === todayDk);
      if (idx >= 0) { arr[idx] = { ...arr[idx], imp: ti, out: to }; }
      else arr.push({ dk: todayDk, lbl: todayLbl, imp: ti, out: to });
      arr = arr.slice(-7);
    }
    const W = 640, H = 155, P = 20, B = 22, ch = H - P - B;
    const dark = this._isDark();
    const gridCol = dark ? 'rgba(148,163,184,.14)' : 'rgba(15,23,42,.10)';
    const lblCol = dark ? '#8A9CB6' : '#475569';
    if (!arr.length) {
      svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="${lblCol}" font-size="11.5" font-family="monospace">${escHtml(this._t('eng_no_hist'))}</text>`;
      return;
    }
    const maxV = Math.max(0.1, ...arr.flatMap(x => [x.imp, x.out]));
    const cImp = dark ? '#E5B24C' : '#D97706';
    const cOut = dark ? '#22C55E' : '#16A34A';
    let h = `<line x1="0" y1="${P}" x2="${W}" y2="${P}" stroke="${gridCol}"/>` +
            `<line x1="0" y1="${P + ch / 2}" x2="${W}" y2="${P + ch / 2}" stroke="${gridCol}"/>` +
            `<line x1="0" y1="${P + ch}" x2="${W}" y2="${P + ch}" stroke="${gridCol}"/>` +
            `<text x="4" y="${P - 5}" fill="${lblCol}" font-size="9.5" font-family="monospace">${maxV.toFixed(2)} kWh</text>`;
    const step = W / arr.length;
    const bw = Math.max(10, Math.min(24, step * 0.28));
    arr.forEach((d, idx) => {
      const cx = idx * step + step / 2;
      const h1 = Math.max(d.imp > 0 ? 2 : 0, (d.imp / maxV) * ch);
      const h2 = Math.max(d.out > 0 ? 2 : 0, (d.out / maxV) * ch);
      h += `<rect x="${(cx - bw - 2).toFixed(1)}" y="${(P + ch - h1).toFixed(1)}" width="${bw.toFixed(1)}" height="${h1.toFixed(1)}" rx="3" fill="${cImp}" opacity=".9"><title>${d.lbl}: ${d.imp.toFixed(2)} kWh</title></rect>`;
      h += `<rect x="${(cx + 2).toFixed(1)}" y="${(P + ch - h2).toFixed(1)}" width="${bw.toFixed(1)}" height="${h2.toFixed(1)}" rx="3" fill="${cOut}" opacity=".88"><title>${d.lbl}: ${d.out.toFixed(2)} kWh</title></rect>`;
      h += `<text x="${cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="${lblCol}" font-size="10" font-family="monospace">${escHtml(d.lbl)}</text>`;
    });
    svg.innerHTML = h;
  }

  _drawScope() {
    const svg = this._$('scope-svg');
    const dark = this._isDark();
    const cols = this._phCols();
    const impCol = dark ? '#E5B24C' : '#B45309';
    const expCol = dark ? '#22C55E' : '#16A34A';
    const gridCol = dark ? 'rgba(148,163,184,.2)' : 'rgba(15,23,42,.12)';
    const zeroCol = dark ? 'rgba(148,163,184,.45)' : 'rgba(15,23,42,.32)';
    const txtCol = dark ? '#7E91AB' : '#475569';
    const dotStroke = dark ? '#090D14' : '#FFFFFF';

    const W = 600, H = 130, padL = 4, padR = 48, padT = 10, padB = 16;
    const pw = W - padL - padR, ph = H - padT - padB;
    const pts = this._scopeHist;
    if (!pts.length) {
      svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="${txtCol}" font-size="11" font-family="monospace">${escHtml(this._t('sc_wait'))}</text>`;
      return;
    }

    let vMin = 0, vMax = 100;
    pts.forEach(p => {
      const vals = this._scopeMode === 'tot' ? [p.tot] : [p.p0, p.p1, p.p2];
      vals.forEach(v => { if (v > vMax) vMax = v; if (v < vMin) vMin = v; });
    });
    const span = Math.max(100, vMax - vMin);
    vMax += span * 0.12;
    if (vMin < 0) vMin -= span * 0.12;

    const yOf = v => padT + ((vMax - v) / (vMax - vMin)) * ph;
    const y0 = Math.max(padT, Math.min(padT + ph, yOf(0)));
    const denom = Math.max(1, pts.length - 1);
    const xOf = idx => padL + (pts.length === 1 ? pw : (idx / denom) * pw);
    const fmtW = v => Math.abs(v) >= 1000 ? (v / 1000).toFixed(1) + 'k' : v.toFixed(0) + 'W';

    let h = `<defs>
      <linearGradient id="scImp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${impCol}" stop-opacity="${dark ? '.40' : '.28'}"/><stop offset="100%" stop-color="${impCol}" stop-opacity=".02"/></linearGradient>
      <linearGradient id="scExp" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="${expCol}" stop-opacity="${dark ? '.40' : '.28'}"/><stop offset="100%" stop-color="${expCol}" stop-opacity=".02"/></linearGradient>
      <clipPath id="cpImp"><rect x="${padL}" y="${padT}" width="${pw}" height="${Math.max(0, y0 - padT)}"/></clipPath>
      <clipPath id="cpExp"><rect x="${padL}" y="${y0}" width="${pw}" height="${Math.max(0, padT + ph - y0)}"/></clipPath>
    </defs>`;

    for (let g = 0; g <= 3; g++) {
      const gy = padT + (ph * g / 3);
      h += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${padL + pw}" y2="${gy.toFixed(1)}" stroke="${gridCol}" stroke-dasharray="2 3"/>`;
    }
    for (let k = 0; k <= 4; k++) {
      const gx = padL + (k / 4) * pw;
      h += `<line x1="${gx.toFixed(1)}" y1="${padT}" x2="${gx.toFixed(1)}" y2="${padT + ph}" stroke="${gridCol}"/>`;
    }
    const firstTs = pts[0]?.ts || 0;
    const lastTs = pts[pts.length - 1]?.ts || 0;
    const spanSec = (pts.length >= 2 && firstTs > 0 && lastTs > firstTs) ? Math.round((lastTs - firstTs) / 1000) : 0;
    const leftTick = spanSec >= 2 ? fmtTimeSpan(spanSec) : 'LIVE';
    const midTick = spanSec >= 4 ? fmtTimeSpan(spanSec / 2) : '';
    const rightTick = escHtml(this._t('sc_now'));

    h += `<line x1="${padL}" y1="${y0.toFixed(1)}" x2="${padL + pw}" y2="${y0.toFixed(1)}" stroke="${zeroCol}"/>` +
      `<text x="${W - 3}" y="${padT + 8}" text-anchor="end" fill="${txtCol}" font-size="9.5" font-family="monospace">${fmtW(vMax)}</text>` +
      `<text x="${W - 3}" y="${(y0 + 3).toFixed(1)}" text-anchor="end" fill="${txtCol}" font-size="9" font-family="monospace">0W</text>` +
      `<text x="${padL + 2}" y="${H - 3}" fill="${txtCol}" font-size="9" font-family="monospace">${leftTick}</text>` +
      (midTick ? `<text x="${(padL + pw / 2).toFixed(1)}" y="${H - 3}" text-anchor="middle" fill="${txtCol}" font-size="9" font-family="monospace">${midTick}</text>` : '') +
      `<text x="${padL + pw}" y="${H - 3}" text-anchor="end" fill="${txtCol}" font-size="9" font-family="monospace">${rightTick}</text>`;
    if (vMin < -5) {
      h += `<text x="${W - 3}" y="${padT + ph}" text-anchor="end" fill="${expCol}" font-size="9.5" font-family="monospace">${fmtW(vMin)}</text>`;
    }

    if (this._scopeMode === 'tot') {
      const coords = pts.map((p, i) => [xOf(i), yOf(p.tot)]);
      const lineD = 'M' + coords.map(c => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join('L');
      const areaD = lineD + `L${coords[coords.length - 1][0].toFixed(1)},${y0.toFixed(1)}L${coords[0][0].toFixed(1)},${y0.toFixed(1)}Z`;
      const last = pts[pts.length - 1];
      const lx = coords[coords.length - 1][0], ly = coords[coords.length - 1][1];
      const col = last.tot < -0.5 ? expCol : impCol;
      h += `<path d="${areaD}" fill="url(#scImp)" clip-path="url(#cpImp)"/>` +
        `<path d="${areaD}" fill="url(#scExp)" clip-path="url(#cpExp)"/>` +
        `<path d="${lineD}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>` +
        `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" fill="${col}" stroke="${dotStroke}" stroke-width="1.4"/>`;
    } else {
      ['p0', 'p1', 'p2'].forEach((k, idx) => {
        const coords = pts.map((p, i) => [xOf(i), yOf(p[k])]);
        const lineD = 'M' + coords.map(c => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join('L');
        h += `<path d="${lineD}" fill="none" stroke="${cols[idx]}" stroke-width="1.8" stroke-linejoin="round" opacity=".92"/>` +
          `<circle cx="${coords[coords.length - 1][0].toFixed(1)}" cy="${coords[coords.length - 1][1].toFixed(1)}" r="2.8" fill="${cols[idx]}"/>`;
      });
    }
    svg.innerHTML = h;
  }

  _drawPhasor(u, cur, p, pf, wiringStr) {
    const svg = this._$('phasor-svg');
    const seqEl = this._$('ph-seq');
    const unbEl = this._$('ph-unb');
    const dark = this._isDark();
    const cols = this._phCols();
    const dialBg = dark ? 'rgba(9,13,20,.6)' : '#F8FAFC';
    const ringCol = dark ? 'rgba(100,116,139,.4)' : 'rgba(15,23,42,.22)';
    const subRing = dark ? 'rgba(51,65,85,.45)' : 'rgba(15,23,42,.13)';
    const tickMaj = dark ? 'rgba(148,163,184,.5)' : 'rgba(15,23,42,.32)';
    const tickMin = dark ? 'rgba(100,116,139,.3)' : 'rgba(15,23,42,.18)';
    const txtCol = dark ? '#7E91AB' : '#475569';
    const centerDot = dark ? '#E2E8F0' : '#0F172A';

    const validV = u.filter(v => Number.isFinite(v) && v >= 50);
    const anyPhasePresent = u.filter(Number.isFinite).length;

    const unbLbl = this._t('unb');
    if (validV.length === 3) {
      const swap = wiringStr.includes('PHASE_SWAP');
      seqEl.textContent = swap ? 'PHASE SWAP' : 'SEQ ABC';
      seqEl.className = 'badge ' + (swap ? 'b-warn' : 'b-ok');
      const avg = (u[0] + u[1] + u[2]) / 3;
      const unb = avg > 1 ? (Math.max(Math.abs(u[0] - avg), Math.abs(u[1] - avg), Math.abs(u[2] - avg)) / avg * 100) : 0;
      unbEl.textContent = `${unbLbl} ${unb.toFixed(1)}%`;
      unbEl.className = 'badge mono ' + (unb > 2 ? 'b-warn' : 'b-cyan');
    } else if (anyPhasePresent === 3 && validV.length > 0) {
      seqEl.textContent = 'PHASE LOSS';
      seqEl.className = 'badge b-err';
      unbEl.textContent = `${unbLbl} FAULT`;
      unbEl.className = 'badge b-err mono';
    } else if (validV.length === 2) {
      seqEl.textContent = 'SPLIT 2Φ';
      seqEl.className = 'badge b-cyan';
      const avg = (validV[0] + validV[1]) / 2;
      const unb = avg > 1 ? (Math.abs(validV[0] - avg) / avg * 100) : 0;
      unbEl.textContent = `${unbLbl} ${unb.toFixed(1)}%`;
      unbEl.className = 'badge b-cyan mono';
    } else if (validV.length === 1) {
      seqEl.textContent = '1Φ LIVE';
      seqEl.className = 'badge b-cyan';
      unbEl.textContent = `${unbLbl} —`;
      unbEl.className = 'badge b-cyan mono';
    } else {
      seqEl.textContent = 'NO VOLT';
      seqEl.className = 'badge b-err';
      unbEl.textContent = `${unbLbl} —`;
      unbEl.className = 'badge b-err mono';
    }

    let h = '<defs>';
    for (let i = 0; i < 3; i++) {
      h += `<marker id="av${i}" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="${cols[i]}"/></marker>` +
        `<marker id="ai${i}" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1.2 L7,4 L0,6.8 Z" fill="${cols[i]}" opacity=".85"/></marker>`;
    }
    h += '</defs>' +
      `<circle cx="0" cy="0" r="102" fill="${dialBg}" stroke="${ringCol}"/>` +
      `<circle cx="0" cy="0" r="68" fill="none" stroke="${subRing}" stroke-dasharray="2 3"/>` +
      `<circle cx="0" cy="0" r="34" fill="none" stroke="${subRing}" stroke-dasharray="2 3"/>`;

    for (let deg = 0; deg < 360; deg += 30) {
      const rad = deg * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad), maj = (deg % 60 === 0), r0 = maj ? 94 : 98;
      h += `<line x1="${(r0 * c).toFixed(1)}" y1="${(r0 * s).toFixed(1)}" x2="${(102 * c).toFixed(1)}" y2="${(102 * s).toFixed(1)}" stroke="${maj ? tickMaj : tickMin}"/>`;
      if (maj) h += `<line x1="0" y1="0" x2="${(102 * c).toFixed(1)}" y2="${(102 * s).toFixed(1)}" stroke="${subRing}"/>`;
    }
    [[0, '0°'], [-60, '+60°'], [-120, '+120°'], [180, '180°'], [120, '-120°'], [60, '-60°']].forEach(([d0, txt]) => {
      const rad = d0 * Math.PI / 180;
      h += `<text x="${(118 * Math.cos(rad)).toFixed(1)}" y="${(118 * Math.sin(rad) + 3.5).toFixed(1)}" text-anchor="middle" fill="${txtCol}" font-size="9.5" font-family="monospace">${txt}</text>`;
    });

    const isSplit2 = (validV.length === 2 && !Number.isFinite(u[2]));
    const baseSvgDeg = isSplit2 ? [0, 180, 0] : [0, 120, -120];
    const maxV = Math.max(120, ...u.filter(Number.isFinite));
    const maxI = Math.max(5, ...cur.filter(Number.isFinite));
    const vn = ['Ua', 'Ub', 'Uc'], inm = ['Ia', 'Ib', 'Ic'];

    for (let i = 0; i < 3; i++) {
      const vVal = u[i], iVal = cur[i];
      const uDeg = baseSvgDeg[i];
      if (Number.isFinite(vVal) && vVal >= 50) {
        const r = Math.min(92, (vVal / maxV) * 88);
        const rad = uDeg * Math.PI / 180;
        h += `<line x1="0" y1="0" x2="${(r * Math.cos(rad)).toFixed(1)}" y2="${(r * Math.sin(rad)).toFixed(1)}" stroke="${cols[i]}" stroke-width="2.3" stroke-linecap="round" marker-end="url(#av${i})"/>` +
          `<text x="${((r + 10) * Math.cos(rad)).toFixed(1)}" y="${((r + 10) * Math.sin(rad) + 3).toFixed(1)}" text-anchor="middle" fill="${cols[i]}" font-size="9.5" font-weight="700" font-family="monospace">${vn[i]}</text>`;
      } else if (Number.isFinite(vVal) && vVal > 0 && vVal < 50) {
        const r = 30, rad = uDeg * Math.PI / 180;
        h += `<line x1="0" y1="0" x2="${(r * Math.cos(rad)).toFixed(1)}" y2="${(r * Math.sin(rad)).toFixed(1)}" stroke="${cols[i]}" stroke-width="1.4" stroke-dasharray="2 3" opacity=".35"/>`;
      }

      if (Number.isFinite(iVal) && iVal > 0.05 && Number.isFinite(vVal) && vVal >= 50) {
        const r = Math.min(72, (iVal / maxI) * 68);
        const pfClamped = Number.isFinite(pf[i]) ? Math.max(-1, Math.min(1, Math.abs(pf[i]))) : 1;
        const lagDeg = Math.acos(pfClamped) * 180 / Math.PI;
        const exportFlip = (Number.isFinite(p[i]) && p[i] < -0.5) ? 180 : 0;
        const iRad = (uDeg + lagDeg + exportFlip) * Math.PI / 180;
        h += `<line x1="0" y1="0" x2="${(r * Math.cos(iRad)).toFixed(1)}" y2="${(r * Math.sin(iRad)).toFixed(1)}" stroke="${cols[i]}" stroke-width="1.7" stroke-dasharray="4 3" stroke-linecap="round" marker-end="url(#ai${i})"/>` +
          `<text x="${((r + 9) * Math.cos(iRad)).toFixed(1)}" y="${((r + 9) * Math.sin(iRad) + 3).toFixed(1)}" text-anchor="middle" fill="${cols[i]}" font-size="8.5" opacity=".9" font-family="monospace">${inm[i]}</text>`;
      }
    }
    svg.innerHTML = h + `<circle cx="0" cy="0" r="2.8" fill="${centerDot}"/>`;
  }
}

/* --- Visual Card Configurator (Zero-YAML Setup) --- */
class SineRailEm4CardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
    this._hass = null;
  }

  setConfig(config) {
    this._config = { show_header: true, show_alerts: true, compact: false, theme: 'auto', view_mode: 'tabs', language: 'auto', ...config };
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._render();
  }

  _t(k) {
    const lang = pickLang(this._hass, this._config?.language);
    return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  }

  _chLabel(raw) {
    const low = String(raw || '').trim().toLowerCase();
    if (low === 'phase a') return this._t('ph_a');
    if (low === 'phase b') return this._t('ph_b');
    if (low === 'phase c') return this._t('ph_c');
    if (low === 'neutral') return this._t('ph_n');
    return raw;
  }

  _emit(patch) {
    const next = { ...this._config, ...patch };
    if (!next.device_id) delete next.device_id;
    if (!next.title) delete next.title;
    this._config = next;
    this.dispatchEvent(new CustomEvent('config-changed', {
      bubbles: true,
      composed: true,
      detail: { config: next }
    }));
  }

  _render() {
    const devs = findSineRailDevices(this._hass);
    const devOpts = `<option value="">${escHtml(this._t('ed_auto'))}</option>` + devs.map(d => {
      const srcTag = getSineRailSourceTag(this._hass, d);
      const metaParts = [srcTag, d.sw_version ? 'FW ' + d.sw_version : ''].filter(Boolean);
      const label = `${d.name_by_user || d.name || d.id}${metaParts.length ? ' [' + metaParts.join(' · ') + ']' : ''}`;
      return `<option value="${escHtml(d.id)}"${this._config.device_id === d.id ? ' selected' : ''}>${escHtml(label)}</option>`;
    }).join('');

    const themeOpts = [
      ['auto', this._t('ed_th_auto')],
      ['light', this._t('ed_th_light')],
      ['dark', this._t('ed_th_dark')]
    ].map(([v, l]) => `<option value="${v}"${(this._config.theme || 'auto') === v ? ' selected' : ''}>${escHtml(l)}</option>`).join('');

    const modeOpts = [
      ['tabs', this._t('ed_m_tabs')],
      ['combined', this._t('ed_m_comb')],
      ['telemetry_only', this._t('ed_m_tele')],
      ['energy_only', this._t('ed_m_eng')],
      ['alerts_only', this._t('ed_m_alm')],
      ['compact', this._t('ed_m_compact')]
    ].map(([v, l]) => `<option value="${v}"${(this._config.view_mode || 'tabs') === v ? ' selected' : ''}>${escHtml(l)}</option>`).join('');

    const langOpts = [
      ['auto', this._t('ed_lang_auto')],
      ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
      ['ko', '한국어'], ['ja', '日本語'], ['zh-CN', '简体中文'], ['zh-TW', '繁體中文']
    ].map(([v, l]) => `<option value="${v}"${(this._config.language || 'auto') === v ? ' selected' : ''}>${escHtml(l)}</option>`).join('');

    this.shadowRoot.innerHTML = `<style>
      .ed{display:flex;flex-direction:column;gap:12px;padding:6px 0;font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif)}
      .row{display:flex;flex-direction:column;gap:4px}
      label{font-size:12px;font-weight:600;color:var(--secondary-text-color,#64748b)}
      select,input[type=text]{padding:8px 10px;border-radius:6px;border:1px solid var(--divider-color,#cbd5e1);background:var(--card-background-color,#fff);color:var(--primary-text-color,#0f172a);font-size:13px}
      .chk{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--primary-text-color,#0f172a);cursor:pointer}
      .chk input{width:16px;height:16px;accent-color:var(--primary-color,#E5B24C)}
    </style>
    <div class="ed">
      <div class="row"><label>${escHtml(this._t('ed_dev'))}</label><select id="ed-dev">${devOpts}</select></div>
      <div class="row"><label>${escHtml(this._t('ed_title'))}</label><input type="text" id="ed-title" value="${escHtml(this._config.title || '')}" placeholder="SineRail EM4-PoE"></div>
      <div class="row"><label>${escHtml(this._t('ed_theme'))}</label><select id="ed-theme">${themeOpts}</select></div>
      <div class="row"><label>${escHtml(this._t('ed_mode'))}</label><select id="ed-mode">${modeOpts}</select></div>
      <div class="row"><label>${escHtml(this._t('ed_lang'))}</label><select id="ed-lang">${langOpts}</select></div>
      <label class="chk"><input type="checkbox" id="ed-hdr"${this._config.show_header !== false ? ' checked' : ''}><span>${escHtml(this._t('ed_hdr'))}</span></label>
      <label class="chk"><input type="checkbox" id="ed-alm"${this._config.show_alerts !== false ? ' checked' : ''}><span>${escHtml(this._t('ed_alm'))}</span></label>
      <label class="chk"><input type="checkbox" id="ed-cmp"${this._config.compact ? ' checked' : ''}><span>${escHtml(this._t('ed_cmp'))}</span></label>
    </div>`;

    this.shadowRoot.getElementById('ed-dev').addEventListener('change', e => this._emit({ device_id: e.target.value }));
    this.shadowRoot.getElementById('ed-title').addEventListener('change', e => this._emit({ title: e.target.value.trim() }));
    this.shadowRoot.getElementById('ed-theme').addEventListener('change', e => this._emit({ theme: e.target.value }));
    this.shadowRoot.getElementById('ed-mode').addEventListener('change', e => this._emit({ view_mode: e.target.value }));
    this.shadowRoot.getElementById('ed-lang').addEventListener('change', e => this._emit({ language: e.target.value }));
    this.shadowRoot.getElementById('ed-hdr').addEventListener('change', e => this._emit({ show_header: e.target.checked }));
    this.shadowRoot.getElementById('ed-alm').addEventListener('change', e => this._emit({ show_alerts: e.target.checked }));
    this.shadowRoot.getElementById('ed-cmp').addEventListener('change', e => this._emit({ compact: e.target.checked }));
  }
}

if (!customElements.get('sinerail-em4-card')) {
  customElements.define('sinerail-em4-card', SineRailEm4Card);
}
if (!customElements.get('sinerail-em4-card-editor')) {
  customElements.define('sinerail-em4-card-editor', SineRailEm4CardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === 'sinerail-em4-card')) {
  window.customCards.push({
    type: 'sinerail-em4-card',
    name: 'SineRail EM4-PoE Cockpit',
    description: 'Precision Power Analyzer Cockpit & Alarm Center for SineRail EM4-PoE (HA Light/Dark Theme Adaptive)',
    preview: true,
    documentationURL: 'https://github.com/SineRail/sinerail-em4-card'
  });
}

console.info(`%c SINERAIL EM4-POE COCKPIT v${CARD_VERSION} `, 'background:#E5B24C;color:#090D14;font-weight:700;padding:2px 6px;border-radius:3px');
