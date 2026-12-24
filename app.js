/* Verlof Kaatje — Main App Controller */
(function () {
  'use strict';

  const STORAGE_KEY = 'verlof_kaatje_data_v1';
  const DIRTY_KEY = 'verlof_kaatje_dirty_v1';
  const LAST_SYNC_KEY = 'verlof_kaatje_last_sync_v1';
  const CLOUD_TS_KEY = 'verlof_kaatje_cloud_ts_v1';
  const S = window.VerlofSchedule;
  const Sync = window.VerlofSync;

  const I18N = {
    nl: {
      appTitle: 'Verlof Kaatje',
      languageTitle: 'Taal',
      unit: 'u',
      remainingLeave: 'Resterend verlof',
      remainingOvertime: 'Resterend overuren',
      takeLeaveBtn: 'Verlof nemen',
      logOvertimeBtn: 'Overuren',
      singleDay: '1 dag',
      multiDay: 'Meerdere dagen',
      pickDate: 'Kies datum',
      used: 'Opgenomen',
      overtime: 'Overuren',
      today: 'Vandaag',
      legLeave: 'Verlof',
      legLeavePartial: 'Deels verlof',
      legOtOff: 'Vrij (overuren)',
      legLeaveOt: 'Verlof + overuren',
      legOtAdd: '+ Overuren',
      legWorkSat: 'Werkzat.',
      legHolWork: 'Feestdag',
      planVacation: 'Vakantie / reeks plannen',
      leaveHours: 'Verlofuren',
      addOvertime: 'Overuren toevoegen',
      holidayRuleNote: 'Valt een Belgische feestdag op woensdag of een vrije zaterdag, dan vervalt ze. Uitzondering: valt een feestdag op een zondag, dan mag ze op een andere werkdag worden opgenomen!',
      pc313Disclaimer: 'Let op: de exacte regels voor deeltijds werk en vervangingsdagen kunnen afhangen van je apotheekovereenkomst (PC 313). Stem bij twijfel af met je werkgever of sociaal secretariaat.',
      holidaySundayAlert: 'Belgische feestdag op een zondag — je mag deze vervangingsfeestdag op een andere werkdag opnemen!',
      holidayReplAlert: (name, origDate) => `Vervangingsfeestdag voor ${name} (${origDate}) — je bent automatisch vrij (0 u verlof).`,
      replDateLabel: 'Opnemen op (vervangingsdag)',
      saveRepl: 'Vervangingsdag opslaan',
      clearRepl: 'Vervangingsdag wissen',
      useSundayHol: (name) => `★ Vervangingsfeestdag: ${name} (0 u)`,
      replShort: '★ Verv.',
      holBadgeSundayPlanned: (dt) => `Verv. ${dt}`,
      holBadgeSundayOpen: 'Zondag · Te plannen',
      holSummary: (workCnt, savedH, sunCnt, freeCnt) =>
        `${workCnt} op werkdagen (${fmtH(savedH)} vrij) · ${sunCnt} op zondag (opneembaar) · ${freeCnt} op vrije dagen`,
      yearSettings: 'Jaarinstellingen',
      annualBudget: 'Jaarlijks verlofbudget (uren)',
      overtimeCarry: 'Overuren uit vorig jaar (uren)',
      rolloverBtn: (yr, h) => `Overuren overdragen uit ${yr} (${h >= 0 ? '+' : ''}${fmtH(h)})`,
      workSchedule: 'Werkrooster (uren per dag)',
      mon: 'Maandag', tue: 'Dinsdag', wed: 'Woensdag', thu: 'Donderdag', fri: 'Vrijdag', workSat: 'Werkzaterdag',
      satAnchor: 'Startdatum om-de-week zaterdag',
      saveSettings: 'Instellingen opslaan',
      backupTitle: 'Back-up & Export',
      exportCsv: 'Exporteer jaar naar Excel (CSV)',
      exportIcs: 'Exporteer agenda (.ics)',
      exportJson: 'Download volledige back-up (JSON)',
      importJson: 'Herstel back-up (JSON)',
      resetSeed: 'Alle gegevens wissen',
      installTitle: 'Op je gsm installeren',
      installIosLabel: 'iPhone (Safari):',
      installIos: 'Tik op het Deel-icoon onderaan en kies Zet op beginscherm.',
      installAndroidLabel: 'Android (Chrome):',
      installAndroid: 'Tik op het menu (⋮) en kies App installeren of Toevoegen aan startscherm.',
      tabCalendar: 'Kalender',
      tabOverview: 'Overzicht',
      tabHolidays: 'Feestdagen',
      tabSettings: 'Instellingen',
      weekdaysShort: ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'],
      weekdaysLong: ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'],
      months: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'],
      workDaySub: 'Werkdag',
      workSatSub: 'Werkzaterdag',
      freeDaySub: 'Vrije dag',
      freeSatSub: 'Vrije zaterdag',
      holidayWorkAlert: 'Belgische feestdag op een werkdag — je bent automatisch vrij (0 u verlof nodig).',
      holidayFreeAlert: 'Belgische feestdag op een vrije dag — deze vervalt en kan niet op een andere dag worden opgenomen.',
      fullDayLeave: 'Volledige dag verlof',
      partialHours: 'Of aangepast aantal uren (bv. halve dag)',
      leaveTypeLabel: 'Type verlof',
      leaveTypes: {
        verlof: 'Wettelijk verlof',
        adv: 'ADV / anciënniteit',
        ziekte: 'Ziekteverlof',
        klein_verlet: 'Klein verlet',
        onbetaald: 'Onbetaald verlof'
      },
      leaveTypesShort: {
        verlof: 'Verlof',
        adv: 'ADV',
        ziekte: 'Ziekte',
        klein_verlet: 'Klein v.',
        onbetaald: 'Onbet.'
      },
      nonBudgetNote: 'Telt niet af van het jaarlijkse verlofbudget.',
      noteOptional: 'Notitie (optioneel)',
      saveLeave: 'Verlof opslaan',
      removeLeave: 'Verlof verwijderen',
      otWorked: '+ Gewerkt',
      otTaken: '- Opgenomen',
      otHoursLabel: 'Aantal uren',
      saveOt: 'Overuren opslaan',
      delete: 'Verwijderen',
      cancel: 'Annuleren',
      confirm: 'Bevestigen',
      startDate: 'Startdatum',
      endDate: 'Einddatum',
      bookRange: 'Vakantie inplannen',
      rangeEmpty: 'Kies een geldige periode.',
      daysCount: (n) => `${n} ${n === 1 ? 'dag' : 'dagen'}`,
      noLeaves: 'Nog geen verlofdagen gepland in dit jaar.',
      noOvertime: 'Nog geen overuren geregistreerd in dit jaar.',
      carryLabel: (h) => h !== 0 ? `Overdracht: ${h > 0 ? '+' : ''}${fmtH(h)}` : '',
      holBadgeWork: (h) => `Vrij (${fmtH(h)})`,
      holBadgeFree: 'Op vrije dag',
      toastSaved: 'Opgeslagen',
      toastDeleted: 'Verwijderd',
      toastSettingsSaved: 'Instellingen opgeslagen',
      toastRangeBooked: (n, h) => `${n} dagen gepland (-${fmtH(h)})`,
      toastImportOk: 'Back-up hersteld!',
      toastImportErr: 'Ongeldig back-upbestand',
      toastIcsOk: 'Agenda (.ics) geëxporteerd',
      confirmResetTitle: 'Alle gegevens wissen?',
      confirmReset: 'Alle wijzigingen worden gewist en vervangen door een leeg overzicht.',
      confirmOverwriteTitle: 'Bestaand verlof overschrijven?',
      confirmOverwriteMsg: (oldH, newH) => `Er staat al ${fmtH(oldH)} verlof gepland op deze dag. Wil je dit aanpassen naar ${fmtH(newH)}?`,
      errInvalidHours: 'Vul een geldig aantal uren in (tussen 0,1 en 24).',
      errInvalidDate: 'Kies een geldige datum.',
      errReplNotWorkDay: 'Kies een werkdag (woensdag, zondag en vrije zaterdagen kunnen niet).',
      errReplIsHoliday: 'Deze dag is al een officiële feestdag.',
      errReplAlreadyUsed: 'Deze dag is al gebruikt als vervangingsdag voor een andere feestdag.',
      partialTag: 'Deels',
      authSub: 'Log in om je verlofuren en overuren te bekijken en te synchroniseren.',
      emailLabel: 'E-mailadres',
      passwordLabel: 'Wachtwoord',
      signInBtn: 'Inloggen',
      signingIn: 'Bezig met inloggen...',
      authPrivacy: 'Privé & beveiligd — alleen zichtbaar na inloggen.',
      cloudSyncTitle: 'Cloud Sync & Privacy',
      syncNowBtn: 'Nu synchroniseren',
      signOutBtn: 'Uitloggen',
      syncLocalOnly: 'Lokale modus (opgeslagen op dit toestel). Vul config.js in met je Supabase gegevens voor privé-login en automatische sync tussen gsm’s.',
      syncConnected: (email, lastSync) =>
        `Ingelogd als ${email}. Wijzigingen synchroniseren automatisch.` + (lastSync ? ` Laatst gesynct: ${lastSync}.` : ''),
      bookedBanner: (h) => `✓ Verlof gepland op deze dag (-${fmtH(h)})`,
      syncDone: 'Gesynchroniseerd ✓',
      syncOffline: 'Offline — lokaal opgeslagen',
      syncLabel: 'Synchroniseren',
      syncLabelBusy: 'Bezig met synchroniseren',
      syncLabelError: 'Synchronisatie mislukt — tik om opnieuw te proberen',
      authFailed: 'Inloggen mislukt',
      otNotePlaceholder: 'Workshop, extra zaterdag...',
      rangeNotePlaceholder: 'Zomervakantie...',
      confirmSignOutTitle: 'Toch uitloggen?',
      confirmSignOutDirty: 'Je hebt nog niet-gesynchroniseerde wijzigingen. Toch uitloggen?',
      updateReady: 'Update beschikbaar — wordt toegepast na sluiten',
      nextWorkSatLabel: 'Volgende werkzat.',
      nextLeaveLabel: 'Volgend verlof',
      burnRateReminder: (h, wk) => `Nog ${fmtH(h)} over (${wk} wk over)`,
      monthlyInsightsTitle: 'Maandoverzicht & inzichten',
      monthlyInsightsSummary: (total, otherTotal) =>
        `Wettelijk verlof gepland: ${fmtH(total)}` + (otherTotal > 0 ? ` · Overig: ${fmtH(otherTotal)}` : ''),
      conflictTitle: 'Sync-conflict gedetecteerd',
      conflictMsg: 'Er zijn zowel op dit toestel als in de cloud nieuwe wijzigingen gemaakt. Kies hoe je dit wilt oplossen:',
      conflictMerge: 'Slim samenvoegen (aanbevolen)',
      conflictKeepLocal: 'Dit toestel behouden',
      conflictKeepCloud: 'Cloudversie overnemen',
      csvHeaders: ['Type', 'Categorie', 'Datum', 'Dag', 'Uren', 'Notitie'],
      csvTypeLeave: 'Verlof',
      csvTypeOt: 'Overuren',
      csvTypeRepl: 'Vervangingsfeestdag',
      csvSummaryBudget: 'Totaal verlofuren',
      csvSummaryUsed: 'Opgenomen verlofuren',
      csvSummaryRemaining: 'Resterend verlofuren',
      csvSummaryOt: 'Resterend overuren',
      icsSummaryLeave: (lbl, h) => `${lbl} (-${fmtH(h)})`,
      icsSummaryWorkSat: (h) => `Werkzaterdag (${fmtH(h)})`,
      icsSummaryRepl: (name) => `Vervangingsfeestdag: ${name}`,
      rangeLabelTotal: (hrs, days) => `${fmtH(hrs)} verlof (${days} werkdagen)`,
      rangeLabelHols: (n) => `Incl. ${n} feestdag(en) (0 u aangerekend)`,
      rangeLabelRem: (rem) => `Resterend na boeking: `,
      rangeLabelRemYear: (yr, rem) => `Resterend ${yr}: `
    },
    fr: {
      appTitle: 'Verlof Kaatje',
      languageTitle: 'Langue',
      unit: 'h',
      remainingLeave: 'Congés restants',
      remainingOvertime: 'Heures sup. restantes',
      takeLeaveBtn: 'Prendre congé',
      logOvertimeBtn: 'Heures sup.',
      singleDay: '1 jour',
      multiDay: 'Plusieurs jours',
      pickDate: 'Choisir une date',
      used: 'Pris',
      overtime: 'Heures sup.',
      today: "Aujourd'hui",
      legLeave: 'Congé',
      legLeavePartial: 'Congé partiel',
      legOtOff: 'Repos (h. sup.)',
      legLeaveOt: 'Congé + h. sup.',
      legOtAdd: '+ Heures sup.',
      legWorkSat: 'Sam. trav.',
      legHolWork: 'Jour férié',
      planVacation: 'Planifier vacances / période',
      leaveHours: 'Heures de congé',
      addOvertime: 'Ajouter des heures sup.',
      holidayRuleNote: 'Si un jour férié belge tombe un mercredi ou un samedi libre, il est perdu. Exception : s’il tombe un dimanche, il peut être récupéré un autre jour ouvrable !',
      pc313Disclaimer: 'Attention : les règles exactes pour le temps partiel et les jours de remplacement dépendent de votre accord de pharmacie (CP 313). Vérifiez auprès de votre employeur ou secrétariat social.',
      holidaySundayAlert: 'Jour férié belge un dimanche — ce jour de remplacement peut être pris un autre jour ouvrable !',
      holidayReplAlert: (name, origDate) => `Jour de remplacement pour ${name} (${origDate}) — automatiquement libre (0 h).`,
      replDateLabel: 'Prendre le (jour de remplacement)',
      saveRepl: 'Enregistrer le remplacement',
      clearRepl: 'Supprimer le remplacement',
      useSundayHol: (name) => `★ Remplacement : ${name} (0 h)`,
      replShort: '★ Remp.',
      holBadgeSundayPlanned: (dt) => `Remp. ${dt}`,
      holBadgeSundayOpen: 'Dimanche · À planifier',
      holSummary: (workCnt, savedH, sunCnt, freeCnt) =>
        `${workCnt} jours ouvrables (${fmtH(savedH)} libres) · ${sunCnt} dimanche (récupérable) · ${freeCnt} jours libres`,
      yearSettings: "Paramètres de l'année",
      annualBudget: 'Budget annuel de congés (heures)',
      overtimeCarry: 'Report heures sup. année préc. (heures)',
      rolloverBtn: (yr, h) => `Reporter les heures sup. de ${yr} (${h >= 0 ? '+' : ''}${fmtH(h)})`,
      workSchedule: 'Horaire de travail (heures/jour)',
      mon: 'Lundi', tue: 'Mardi', wed: 'Mercredi', thu: 'Jeudi', fri: 'Vendredi', workSat: 'Samedi trav.',
      satAnchor: 'Date de début samedi alterné',
      saveSettings: 'Enregistrer les paramètres',
      backupTitle: 'Sauvegarde & Export',
      exportCsv: "Exporter l'année en Excel (CSV)",
      exportIcs: 'Exporter calendrier (.ics)',
      exportJson: 'Télécharger sauvegarde complète (JSON)',
      importJson: 'Restaurer sauvegarde (JSON)',
      resetSeed: 'Effacer toutes les données',
      installTitle: 'Installer sur votre téléphone',
      installIosLabel: 'iPhone (Safari) :',
      installIos: "Touchez Partager puis Sur l'écran d'accueil.",
      installAndroidLabel: 'Android (Chrome) :',
      installAndroid: "Touchez le menu (⋮) puis Installer l'application.",
      tabCalendar: 'Calendrier',
      tabOverview: 'Aperçu',
      tabHolidays: 'Jours fériés',
      tabSettings: 'Paramètres',
      weekdaysShort: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
      weekdaysLong: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
      months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
      workDaySub: 'Jour ouvrable',
      workSatSub: 'Samedi travaillé',
      freeDaySub: 'Jour libre',
      freeSatSub: 'Samedi libre',
      holidayWorkAlert: 'Jour férié belge un jour ouvrable — libre automatiquement (0 h de congé).',
      holidayFreeAlert: 'Jour férié belge un jour libre — ne peut pas être récupéré.',
      fullDayLeave: 'Journée complète de congé',
      partialHours: 'Ou heures personnalisées (ex. demi-journée)',
      leaveTypeLabel: 'Type de congé',
      leaveTypes: {
        verlof: 'Congé légal',
        adv: 'RTT / ancienneté',
        ziekte: 'Maladie',
        klein_verlet: 'Petit chômage',
        onbetaald: 'Congé sans solde'
      },
      leaveTypesShort: {
        verlof: 'Congé',
        adv: 'RTT',
        ziekte: 'Mal.',
        klein_verlet: 'P. chôm.',
        onbetaald: 'S. solde'
      },
      nonBudgetNote: 'Ne déduit pas le budget annuel de congés légaux.',
      noteOptional: 'Note (optionnel)',
      saveLeave: 'Enregistrer le congé',
      removeLeave: 'Supprimer le congé',
      otWorked: '+ Prestations',
      otTaken: '- Récupéré',
      otHoursLabel: 'Heures',
      saveOt: 'Enregistrer',
      delete: 'Supprimer',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      startDate: 'Date de début',
      endDate: 'Date de fin',
      bookRange: 'Planifier la période',
      rangeEmpty: 'Choisissez une période valide.',
      daysCount: (n) => `${n} ${n === 1 ? 'jour' : 'jours'}`,
      noLeaves: 'Aucun congé planifié cette année.',
      noOvertime: 'Aucune heure supplémentaire cette année.',
      carryLabel: (h) => h !== 0 ? `Report : ${h > 0 ? '+' : ''}${fmtH(h)}` : '',
      holBadgeWork: (h) => `Libre (${fmtH(h)})`,
      holBadgeFree: 'Jour libre',
      toastSaved: 'Enregistré',
      toastDeleted: 'Supprimé',
      toastSettingsSaved: 'Paramètres enregistrés',
      toastRangeBooked: (n, h) => `${n} jours planifiés (-${fmtH(h)})`,
      toastImportOk: 'Sauvegarde restaurée !',
      toastImportErr: 'Fichier de sauvegarde invalide',
      toastIcsOk: 'Calendrier (.ics) exporté',
      confirmResetTitle: 'Effacer toutes les données ?',
      confirmReset: 'Toutes les modifications seront effacées et remplacées par une vue vide.',
      confirmOverwriteTitle: 'Remplacer le congé existant ?',
      confirmOverwriteMsg: (oldH, newH) => `${fmtH(oldH)} sont déjà planifiées ce jour. Remplacer par ${fmtH(newH)} ?`,
      errInvalidHours: "Entrez un nombre d'heures valide (entre 0,1 et 24).",
      errInvalidDate: 'Choisissez une date valide.',
      errReplNotWorkDay: 'Choisissez un jour ouvrable (mercredi, dimanche et samedis libres exclus).',
      errReplIsHoliday: 'Ce jour est déjà un jour férié officiel.',
      errReplAlreadyUsed: 'Ce jour remplace déjà un autre jour férié.',
      partialTag: 'Partiel',
      authSub: 'Connectez-vous pour consulter et synchroniser vos congés et heures sup.',
      emailLabel: 'Adresse e-mail',
      passwordLabel: 'Mot de passe',
      signInBtn: 'Se connecter',
      signingIn: 'Connexion...',
      authPrivacy: 'Privé & sécurisé — visible uniquement après connexion.',
      cloudSyncTitle: 'Sync Cloud & Confidentialité',
      syncNowBtn: 'Synchroniser maintenant',
      signOutBtn: 'Se déconnecter',
      syncLocalOnly: 'Mode local (enregistré sur cet appareil). Renseignez config.js avec Supabase pour la connexion privée et la sync.',
      syncConnected: (email, lastSync) =>
        `Connecté en tant que ${email}. Synchronisation automatique.` + (lastSync ? ` Dernière sync : ${lastSync}.` : ''),
      bookedBanner: (h) => `✓ Congé planifié ce jour (-${fmtH(h)})`,
      syncDone: 'Synchronisé ✓',
      syncOffline: 'Hors ligne — enregistré localement',
      syncLabel: 'Synchroniser',
      syncLabelBusy: 'Synchronisation',
      syncLabelError: 'Échec sync — touchez pour réessayer',
      authFailed: 'Échec de connexion',
      otNotePlaceholder: 'Atelier, samedi extra...',
      rangeNotePlaceholder: "Vacances d'été...",
      confirmSignOutTitle: 'Se déconnecter ?',
      confirmSignOutDirty: 'Vous avez des modifications non synchronisées. Se déconnecter quand même ?',
      updateReady: 'Mise à jour prête — appliquée à la fermeture',
      nextWorkSatLabel: 'Prochain sam. trav.',
      nextLeaveLabel: 'Prochain congé',
      burnRateReminder: (h, wk) => `Reste ${fmtH(h)} (${wk} sem. rest.)`,
      monthlyInsightsTitle: 'Aperçu mensuel & tendances',
      monthlyInsightsSummary: (total, otherTotal) =>
        `Congé légal planifié : ${fmtH(total)}` + (otherTotal > 0 ? ` · Autre : ${fmtH(otherTotal)}` : ''),
      conflictTitle: 'Conflit de synchronisation',
      conflictMsg: 'Des modifications existent sur cet appareil ET dans le cloud. Choisissez la résolution :',
      conflictMerge: 'Fusion intelligente (recommandé)',
      conflictKeepLocal: 'Garder cet appareil',
      conflictKeepCloud: 'Utiliser la version cloud',
      csvHeaders: ['Type', 'Catégorie', 'Date', 'Jour', 'Heures', 'Note'],
      csvTypeLeave: 'Congé',
      csvTypeOt: 'Heures sup.',
      csvTypeRepl: 'Remplacement férié',
      csvSummaryBudget: 'Budget congés',
      csvSummaryUsed: 'Congés pris',
      csvSummaryRemaining: 'Congés restants',
      csvSummaryOt: 'Heures sup. restantes',
      icsSummaryLeave: (lbl, h) => `${lbl} (-${fmtH(h)})`,
      icsSummaryWorkSat: (h) => `Samedi travaillé (${fmtH(h)})`,
      icsSummaryRepl: (name) => `Remplacement : ${name}`,
      rangeLabelTotal: (hrs, days) => `${fmtH(hrs)} de congé (${days} jours ouvrables)`,
      rangeLabelHols: (n) => `Incl. ${n} jour(s) férié(s) (0 h)`,
      rangeLabelRem: () => `Restant après réservation : `,
      rangeLabelRemYear: (yr) => `Restant ${yr} : `
    },
    en: {
      appTitle: 'Verlof Kaatje',
      languageTitle: 'Language',
      unit: 'h',
      remainingLeave: 'Remaining leave',
      remainingOvertime: 'Remaining overtime',
      takeLeaveBtn: 'Take leave',
      logOvertimeBtn: 'Overtime',
      singleDay: 'Single day',
      multiDay: 'Date range',
      pickDate: 'Select date',
      used: 'Planned',
      overtime: 'Overtime',
      today: 'Today',
      legLeave: 'Leave',
      legLeavePartial: 'Partial leave',
      legOtOff: 'Off (overtime)',
      legLeaveOt: 'Leave + overtime',
      legOtAdd: '+ Overtime',
      legWorkSat: 'Work Sat',
      legHolWork: 'Holiday',
      planVacation: 'Plan vacation / range',
      leaveHours: 'Leave hours',
      addOvertime: 'Add overtime',
      holidayRuleNote: 'When a Belgian public holiday falls on a Wednesday or off-Saturday, it cannot be recovered. Exception: when it falls on a Sunday, it can be planned on another work day!',
      pc313Disclaimer: 'Note: exact part-time and replacement rules can depend on your pharmacy agreement (PC 313). Verify with your employer or payroll provider when in doubt.',
      holidaySundayAlert: 'Belgian public holiday on a Sunday — you can plan this replacement holiday on another work day!',
      holidayReplAlert: (name, origDate) => `Replacement holiday for ${name} (${origDate}) — automatically off (0h leave).`,
      replDateLabel: 'Take on (replacement day)',
      saveRepl: 'Save replacement day',
      clearRepl: 'Clear replacement day',
      useSundayHol: (name) => `★ Replacement holiday: ${name} (0h)`,
      replShort: '★ Repl.',
      holBadgeSundayPlanned: (dt) => `Repl. ${dt}`,
      holBadgeSundayOpen: 'Sunday · Plan day',
      holSummary: (workCnt, savedH, sunCnt, freeCnt) =>
        `${workCnt} on work days (${fmtH(savedH)} off) · ${sunCnt} on Sunday (recoverable) · ${freeCnt} on free days`,
      yearSettings: 'Year settings',
      annualBudget: 'Annual leave budget (hours)',
      overtimeCarry: 'Overtime carry-over (hours)',
      rolloverBtn: (yr, h) => `Roll over overtime from ${yr} (${h >= 0 ? '+' : ''}${fmtH(h)})`,
      workSchedule: 'Work schedule (hours per day)',
      mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', workSat: 'Working Sat',
      satAnchor: 'Alternating Saturday start date',
      saveSettings: 'Save settings',
      backupTitle: 'Backup & Export',
      exportCsv: 'Export year to Excel (CSV)',
      exportIcs: 'Export calendar (.ics)',
      exportJson: 'Download full backup (JSON)',
      importJson: 'Restore backup (JSON)',
      resetSeed: 'Clear all data',
      installTitle: 'Install on your phone',
      installIosLabel: 'iPhone (Safari):',
      installIos: 'Tap the Share button and choose Add to Home Screen.',
      installAndroidLabel: 'Android (Chrome):',
      installAndroid: 'Tap the menu (⋮) and choose Install app or Add to Home screen.',
      tabCalendar: 'Calendar',
      tabOverview: 'Overview',
      tabHolidays: 'Holidays',
      tabSettings: 'Settings',
      weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      weekdaysLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      workDaySub: 'Work day',
      workSatSub: 'Working Saturday',
      freeDaySub: 'Free day',
      freeSatSub: 'Free Saturday',
      holidayWorkAlert: 'Belgian public holiday on a work day — automatically off (0h leave used).',
      holidayFreeAlert: 'Belgian public holiday on a free day — cannot be taken on another day.',
      fullDayLeave: 'Full day leave',
      partialHours: 'Or custom hours (e.g. half day)',
      leaveTypeLabel: 'Leave type',
      leaveTypes: {
        verlof: 'Statutory leave',
        adv: 'ADV / seniority',
        ziekte: 'Sick leave',
        klein_verlet: 'Special leave',
        onbetaald: 'Unpaid leave'
      },
      leaveTypesShort: {
        verlof: 'Leave',
        adv: 'ADV',
        ziekte: 'Sick',
        klein_verlet: 'Special',
        onbetaald: 'Unpaid'
      },
      nonBudgetNote: 'Does not deduct from annual statutory leave budget.',
      noteOptional: 'Note (optional)',
      saveLeave: 'Save leave',
      removeLeave: 'Remove leave',
      otWorked: '+ Worked',
      otTaken: '- Taken off',
      otHoursLabel: 'Hours',
      saveOt: 'Save overtime',
      delete: 'Delete',
      cancel: 'Cancel',
      confirm: 'Confirm',
      startDate: 'Start date',
      endDate: 'End date',
      bookRange: 'Book vacation',
      rangeEmpty: 'Select a valid date range.',
      daysCount: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
      noLeaves: 'No leave days planned for this year yet.',
      noOvertime: 'No overtime entries for this year yet.',
      carryLabel: (h) => h !== 0 ? `Carry-over: ${h > 0 ? '+' : ''}${fmtH(h)}` : '',
      holBadgeWork: (h) => `Off (${fmtH(h)})`,
      holBadgeFree: 'On free day',
      toastSaved: 'Saved',
      toastDeleted: 'Removed',
      toastSettingsSaved: 'Settings saved',
      toastRangeBooked: (n, h) => `Booked ${n} days (-${fmtH(h)})`,
      toastImportOk: 'Backup restored!',
      toastImportErr: 'Invalid backup file',
      toastIcsOk: 'Calendar (.ics) exported',
      confirmResetTitle: 'Clear all data?',
      confirmReset: 'All changes will be cleared and replaced with an empty schedule.',
      confirmOverwriteTitle: 'Overwrite existing leave?',
      confirmOverwriteMsg: (oldH, newH) => `There are already ${fmtH(oldH)} of leave booked on this day. Replace with ${fmtH(newH)}?`,
      errInvalidHours: 'Enter a valid number of hours (between 0.1 and 24).',
      errInvalidDate: 'Select a valid date.',
      errReplNotWorkDay: 'Choose a work day (Wednesdays, Sundays, and off-Saturdays are excluded).',
      errReplIsHoliday: 'This day is already an official public holiday.',
      errReplAlreadyUsed: 'This day is already used as a replacement for another holiday.',
      partialTag: 'Partial',
      authSub: 'Sign in to view and sync your leave hours and overtime.',
      emailLabel: 'Email',
      passwordLabel: 'Password',
      signInBtn: 'Sign in',
      signingIn: 'Signing in...',
      authPrivacy: 'Private & secured — only visible after signing in.',
      cloudSyncTitle: 'Cloud Sync & Privacy',
      syncNowBtn: 'Sync now',
      signOutBtn: 'Sign out',
      syncLocalOnly: 'Local mode (saved on this device). Fill in config.js with your Supabase details for private login and live sync across phones.',
      syncConnected: (email, lastSync) =>
        `Signed in as ${email}. Changes sync automatically.` + (lastSync ? ` Last synced: ${lastSync}.` : ''),
      bookedBanner: (h) => `✓ Leave booked on this day (-${fmtH(h)})`,
      syncDone: 'Synced ✓',
      syncOffline: 'Offline — saved locally',
      syncLabel: 'Sync',
      syncLabelBusy: 'Syncing',
      syncLabelError: 'Sync failed — tap to retry',
      authFailed: 'Sign in failed',
      otNotePlaceholder: 'Workshop, extra Saturday...',
      rangeNotePlaceholder: 'Summer holiday...',
      confirmSignOutTitle: 'Sign out anyway?',
      confirmSignOutDirty: 'You have unsynced changes. Sign out anyway?',
      updateReady: 'Update ready — will apply when closed',
      nextWorkSatLabel: 'Next work Sat',
      nextLeaveLabel: 'Next leave',
      burnRateReminder: (h, wk) => `${fmtH(h)} left (${wk} wks left)`,
      monthlyInsightsTitle: 'Monthly overview & insights',
      monthlyInsightsSummary: (total, otherTotal) =>
        `Statutory leave planned: ${fmtH(total)}` + (otherTotal > 0 ? ` · Other: ${fmtH(otherTotal)}` : ''),
      conflictTitle: 'Sync conflict detected',
      conflictMsg: 'Changes were made on both this device and in the cloud. Choose how to resolve:',
      conflictMerge: 'Smart merge (recommended)',
      conflictKeepLocal: 'Keep this device',
      conflictKeepCloud: 'Use cloud version',
      csvHeaders: ['Type', 'Category', 'Date', 'Day', 'Hours', 'Note'],
      csvTypeLeave: 'Leave',
      csvTypeOt: 'Overtime',
      csvTypeRepl: 'Holiday replacement',
      csvSummaryBudget: 'Annual leave budget',
      csvSummaryUsed: 'Leave taken',
      csvSummaryRemaining: 'Leave remaining',
      csvSummaryOt: 'Overtime remaining',
      icsSummaryLeave: (lbl, h) => `${lbl} (-${fmtH(h)})`,
      icsSummaryWorkSat: (h) => `Working Saturday (${fmtH(h)})`,
      icsSummaryRepl: (name) => `Replacement: ${name}`,
      rangeLabelTotal: (hrs, days) => `${fmtH(hrs)} leave (${days} work days)`,
      rangeLabelHols: (n) => `Includes ${n} public holiday(s) (0h used)`,
      rangeLabelRem: () => `Remaining after booking: `,
      rangeLabelRemYear: (yr) => `Remaining ${yr}: `
    }
  };

  const todayNow = new Date();
  let state = null;
  let currentYear = todayNow.getFullYear();
  let currentMonth = todayNow.getMonth(); // 0-indexed
  let activeTab = 'calendar';
  let activeSubTab = 'leave';
  let toastTimer = null;
  let pushTimer = null;
  let pendingPush = localStorage.getItem(DIRTY_KEY) === '1';
  let lastSyncedCloudTs = localStorage.getItem(CLOUD_TS_KEY) || '';
  let lastFocusedEl = null;
  let pendingReload = false;

  const OT_PRESETS = [1, 2, 3.5, 3.8, 4, 5.2, 9];
  const SAFE_ID_RE = /^[A-Za-z0-9_.:-]{1,80}$/;

  function todayISO() {
    const now = new Date();
    return S.toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }

  function parseDec(val) {
    const n = parseFloat(String(val).replace(',', '.'));
    return Number.isFinite(n) ? n : NaN;
  }

  function makeOtId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return 'ot-' + crypto.randomUUID();
    }
    return 'ot-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  function normalizeLeaveType(tp) {
    return S.LEAVE_TYPES.includes(tp) ? tp : 'verlof';
  }

  function setDirty(flag) {
    pendingPush = Boolean(flag);
    try {
      if (pendingPush) localStorage.setItem(DIRTY_KEY, '1');
      else localStorage.removeItem(DIRTY_KEY);
    } catch {}
  }

  function setCloudTs(ts) {
    lastSyncedCloudTs = ts || '';
    try {
      if (lastSyncedCloudTs) localStorage.setItem(CLOUD_TS_KEY, lastSyncedCloudTs);
      else localStorage.removeItem(CLOUD_TS_KEY);
    } catch {}
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function announce(msg) {
    const el = document.getElementById('sr-announce');
    if (el) el.textContent = msg;
  }

  /** Strictly validates an imported JSON backup payload before mutating state. */
  function validateBackupData(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    if (!parsed.years || typeof parsed.years !== 'object' || Array.isArray(parsed.years)) return false;
    if (!parsed.schedule || typeof parsed.schedule !== 'object' || Array.isArray(parsed.schedule)) return false;

    const sch = parsed.schedule;
    for (const k of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
      if (sch[k] !== undefined) {
        const v = Number(sch[k]);
        if (!Number.isFinite(v) || v < 0 || v > 24) return false;
      }
    }
    if (sch.satAnchor !== undefined && !S.isValidISO(sch.satAnchor)) return false;

    if (parsed.lang !== undefined && !['nl', 'fr', 'en'].includes(parsed.lang)) return false;

    for (const yr of Object.keys(parsed.years)) {
      if (!/^\d{4}$/.test(yr)) return false;
      const yObj = parsed.years[yr];
      if (!yObj || typeof yObj !== 'object' || Array.isArray(yObj)) return false;
      if (yObj.budget !== undefined) {
        const b = Number(yObj.budget);
        if (!Number.isFinite(b) || b < 0 || b > 1000) return false;
      }
      if (yObj.overtimeCarry !== undefined && !Number.isFinite(Number(yObj.overtimeCarry))) return false;
      if (!Array.isArray(yObj.leaves) || !Array.isArray(yObj.overtime)) return false;

      for (const l of yObj.leaves) {
        if (!l || typeof l !== 'object') return false;
        if (!S.isValidISO(l.date)) return false;
        const hrs = Number(l.hours);
        if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 24) return false;
        if (l.note !== undefined && typeof l.note !== 'string') return false;
        if (l.type !== undefined && !S.LEAVE_TYPES.includes(l.type)) return false;
      }

      for (const o of yObj.overtime) {
        if (!o || typeof o !== 'object') return false;
        if (typeof o.id !== 'string' || !SAFE_ID_RE.test(o.id)) return false;
        if (!S.isValidISO(o.date)) return false;
        const hrs = Number(o.hours);
        if (!Number.isFinite(hrs) || hrs === 0 || Math.abs(hrs) > 24) return false;
        if (o.note !== undefined && typeof o.note !== 'string') return false;
      }

      if (yObj.holidayReplacements !== undefined) {
        if (!yObj.holidayReplacements || typeof yObj.holidayReplacements !== 'object' || Array.isArray(yObj.holidayReplacements)) {
          return false;
        }
        for (const [orig, target] of Object.entries(yObj.holidayReplacements)) {
          if (!S.isValidISO(orig) || (target && !S.isValidISO(target))) return false;
        }
      }
    }
    return true;
  }

  /** Merges local & cloud states cleanly by date (leaves), id (overtime), and origDate (replacements). */
  function mergeStates(localState, cloudState) {
    const merged = JSON.parse(JSON.stringify(cloudState));
    if (localState.lang && ['nl', 'fr', 'en'].includes(localState.lang)) merged.lang = localState.lang;
    const allYears = new Set([
      ...Object.keys(localState.years || {}),
      ...Object.keys(cloudState.years || {})
    ]);
    for (const yr of allYears) {
      const ly = localState.years[yr];
      const cy = cloudState.years[yr];
      if (!ly) continue;
      if (!cy) {
        merged.years[yr] = JSON.parse(JSON.stringify(ly));
        continue;
      }
      const leaveByDate = {};
      for (const l of cy.leaves || []) leaveByDate[l.date] = l;
      for (const l of ly.leaves || []) leaveByDate[l.date] = l;

      const otById = {};
      for (const o of cy.overtime || []) otById[o.id] = o;
      for (const o of ly.overtime || []) otById[o.id] = o;

      const reps = Object.assign({}, cy.holidayReplacements || {}, ly.holidayReplacements || {});
      merged.years[yr] = {
        budget: ly.budget !== undefined ? ly.budget : cy.budget,
        overtimeCarry: ly.overtimeCarry !== undefined ? ly.overtimeCarry : cy.overtimeCarry,
        holidayReplacements: reps,
        leaves: Object.values(leaveByDate),
        overtime: Object.values(otById)
      };
    }
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (validateBackupData(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load state, using seed', e);
    }
    const fresh = JSON.parse(JSON.stringify(window.VERLOF_SEED));
    saveState(fresh, true);
    return fresh;
  }

  function saveState(next, skipCloud) {
    if (next) state = next;
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist state', e);
    }
    if (!skipCloud && Sync && Sync.isConfigured() && Sync.isSignedIn()) {
      scheduleCloudPush();
    }
  }

  function setSyncPill(mode) {
    const pill = document.getElementById('btn-sync-now');
    if (!pill) return;
    if (!Sync || !Sync.isConfigured() || !Sync.isSignedIn()) {
      pill.hidden = true;
      return;
    }
    pill.hidden = false;
    pill.classList.remove('syncing', 'error');
    if (mode === 'syncing') {
      pill.textContent = '↻ …';
      pill.classList.add('syncing');
      pill.setAttribute('aria-label', t('syncLabelBusy'));
      pill.title = t('syncLabelBusy');
    } else if (mode === 'error') {
      pill.textContent = '⚠';
      pill.classList.add('error');
      pill.setAttribute('aria-label', t('syncLabelError'));
      pill.title = t('syncLabelError');
    } else {
      pill.textContent = '✓';
      pill.setAttribute('aria-label', t('syncLabel'));
      pill.title = t('syncLabel');
    }
  }

  function scheduleCloudPush() {
    setDirty(true);
    setSyncPill('syncing');
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushToCloud();
    }, 500);
  }

  function recordLastSync() {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      localStorage.setItem(LAST_SYNC_KEY, `${hh}:${mm}`);
    } catch {}
    updateAuthUI();
  }

  async function pushToCloud() {
    if (!Sync || !Sync.isConfigured() || !Sync.isSignedIn()) return;
    setSyncPill('syncing');
    try {
      const cloudTs = await Sync.push(state);
      if (cloudTs) setCloudTs(cloudTs);
      setDirty(false);
      setSyncPill('ok');
      recordLastSync();
    } catch (err) {
      if (err && err.message === 'AUTH_REQUIRED') {
        updateAuthUI();
      } else {
        setSyncPill('error');
      }
    }
  }

  async function syncFromCloud(showFeedback) {
    if (!Sync || !Sync.isConfigured() || !Sync.isSignedIn()) return;
    setSyncPill('syncing');
    try {
      const row = await Sync.pull();
      if (row && row.data && validateBackupData(row.data)) {
        const cloudTs = row.updated_at || '';
        const cloudChanged = Boolean(lastSyncedCloudTs && cloudTs && cloudTs !== lastSyncedCloudTs);

        if (!pendingPush) {
          state = row.data;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          setCloudTs(cloudTs);
          setDirty(false);
          renderAll();
        } else if (!cloudChanged) {
          // Local has unsynced edits and cloud hasn't changed since our last sync -> safe push
          const newTs = await Sync.push(state);
          if (newTs) setCloudTs(newTs);
          setDirty(false);
        } else {
          // Both local and cloud changed since last sync -> let user resolve conflict explicitly
          setSyncPill('error');
          openConflictSheet(row);
          return;
        }
      } else {
        // First time syncing: seed cloud with current local state
        const newTs = await Sync.push(state);
        if (newTs) setCloudTs(newTs);
        setDirty(false);
      }
      setSyncPill('ok');
      recordLastSync();
      if (showFeedback) showToast(t('syncDone'));
    } catch (err) {
      if (err && err.message === 'AUTH_REQUIRED') {
        updateAuthUI();
      } else {
        setSyncPill('error');
        if (showFeedback) showToast(t('syncOffline'));
      }
    }
  }

  function updateAuthUI() {
    const configured = Boolean(Sync && Sync.isConfigured());
    const signedIn = Boolean(configured && Sync.isSignedIn());
    const gate = document.getElementById('auth-gate');
    const appEl = document.getElementById('app');
    const statusText = document.getElementById('sync-status-text');
    const accActions = document.getElementById('account-actions');

    if (configured && !signedIn) {
      gate.hidden = false;
      appEl.hidden = true;
    } else {
      gate.hidden = true;
      appEl.hidden = false;
    }

    if (statusText) {
      const lastSync = localStorage.getItem(LAST_SYNC_KEY) || '';
      statusText.textContent = signedIn
        ? t('syncConnected')(Sync.getUserEmail(), lastSync)
        : t('syncLocalOnly');
    }
    if (accActions) accActions.hidden = !signedIn;
    setSyncPill(signedIn ? 'ok' : '');
  }

  state = loadState();

  // Pure read: never mutates state or triggers a cloud push when merely browsing a year
  function getYearData(year) {
    const k = String(year);
    const existing = state.years[k];
    if (existing) {
      if (!existing.holidayReplacements) {
        return Object.assign({}, existing, { holidayReplacements: {} });
      }
      return existing;
    }
    return { budget: 121.0, overtimeCarry: 0.0, holidayReplacements: {}, leaves: [], overtime: [] };
  }

  // Call only when mutating a year's records
  function ensureYearData(year) {
    const k = String(year);
    if (!state.years[k]) {
      state.years[k] = { budget: 121.0, overtimeCarry: 0.0, holidayReplacements: {}, leaves: [], overtime: [] };
    } else if (!state.years[k].holidayReplacements) {
      state.years[k].holidayReplacements = {};
    }
    return state.years[k];
  }

  /**
   * Builds replacementDateISO -> { origDate, origYear, nl, en, fr } scanning adjacent years
   * so cross-year Sunday replacement days (e.g. Dec 2027 holiday moved to Jan 2028) stay visible.
   */
  function getReplacementForMap(year) {
    const map = {};
    for (const origYear of [year - 1, year, year + 1]) {
      const yd = getYearData(origYear);
      const hMap = S.getHolidayMap(origYear);
      const reps = yd.holidayReplacements || {};
      for (const origDate of Object.keys(reps)) {
        const targetDate = reps[origDate];
        if (targetDate && hMap[origDate]) {
          map[targetDate] = Object.assign({ origDate, origYear }, hMap[origDate]);
        }
      }
    }
    return map;
  }

  function getReplacementForRange(startISO, endISO) {
    if (!startISO || !endISO) return {};
    const y1 = Number(startISO.slice(0, 4));
    const y2 = Number(endISO.slice(0, 4));
    const combined = {};
    for (let y = y1; y <= Math.min(y2, y1 + 2); y++) {
      Object.assign(combined, getReplacementForMap(y));
    }
    return combined;
  }

  function getUnplannedSundayHolidays(year) {
    const yd = getYearData(year);
    const reps = yd.holidayReplacements || {};
    const hMap = S.getHolidayMap(year);
    return S.getBelgianHolidays(year).filter((h) => {
      const info = S.getDayInfo(h.date, state.schedule, hMap);
      return info.isHolidayOnSunday && !reps[h.date];
    });
  }

  function getHolidayName(hObj) {
    if (!hObj) return '';
    return hObj[state.lang] || hObj.nl || hObj.en || '';
  }

  function t(key) {
    const lang = state.lang && I18N[state.lang] ? state.lang : 'nl';
    return I18N[lang][key] !== undefined ? I18N[lang][key] : I18N.nl[key];
  }

  function useCommaDecimal() {
    return state.lang === 'nl' || state.lang === 'fr';
  }

  function fmtNum(n) {
    const r = S.round2(n);
    const s = Number.isInteger(r) ? r.toFixed(1) : String(r);
    return useCommaDecimal() ? s.replace('.', ',') : s;
  }

  function fmtH(n) {
    return `${fmtNum(n)} ${t('unit')}`;
  }

  function fmtShortH(n) {
    const s = String(S.round2(n));
    return (useCommaDecimal() ? s.replace('.', ',') : s) + t('unit');
  }

  function fmtShortDate(iso) {
    const { m, d } = S.parseISO(iso);
    return `${d} ${t('months')[m - 1].slice(0, 3)}`;
  }

  function fmtDateNice(iso) {
    const { y, m, d } = S.parseISO(iso);
    const dow = S.getDayOfWeek(iso);
    const wd = t('weekdaysLong')[dow];
    const mo = t('months')[m - 1];
    return `${wd} ${d} ${mo} ${y}`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    announce(msg);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // --- Calculations ---
  function getYearStats(year) {
    const yd = getYearData(year);
    let used = 0;
    let otherLeave = 0;
    for (const item of yd.leaves) {
      const h = Number(item.hours || 0);
      if (normalizeLeaveType(item.type) === 'verlof') used = S.round2(used + h);
      else otherLeave = S.round2(otherLeave + h);
    }
    const budget = Number(yd.budget || 0);
    const remaining = S.round2(budget - used);
    const carry = Number(yd.overtimeCarry || 0);
    let otEarned = carry > 0 ? carry : 0;
    let otTaken = carry < 0 ? Math.abs(carry) : 0;
    for (const item of yd.overtime) {
      const h = Number(item.hours || 0);
      if (h >= 0) otEarned = S.round2(otEarned + h);
      else otTaken = S.round2(otTaken + Math.abs(h));
    }
    const otSum = S.round2(otEarned - otTaken);
    return { budget, used, otherLeave, remaining, otSum, otEarned, otTaken };
  }

  // --- Rendering ---
  function applyI18n() {
    const lang = state.lang && I18N[state.lang] ? state.lang : 'nl';
    document.documentElement.lang = lang;
    document.title = t('appTitle');
    for (const code of ['nl', 'fr', 'en']) {
      const btn = document.getElementById(`btn-lang-${code}`);
      if (btn) btn.classList.toggle('active', lang === code);
    }
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });
  }

  function renderHeader() {
    document.getElementById('current-year').textContent = currentYear;
    const stats = getYearStats(currentYear);
    const remEl = document.getElementById('stat-remaining');
    remEl.textContent = fmtH(stats.remaining);
    remEl.classList.toggle('negative', stats.remaining < 0);

    document.getElementById('stat-leave-sub').textContent =
      `${fmtNum(stats.used)} / ${fmtNum(stats.budget)} ${t('unit')} ${t('used').toLowerCase()}`;

    const otEl = document.getElementById('stat-overtime');
    const otPrefix = stats.otSum > 0 ? '+' : '';
    otEl.textContent = `${otPrefix}${fmtH(stats.otSum)}`;
    otEl.classList.toggle('negative', stats.otSum < 0);
    document.getElementById('stat-ot-sub').textContent =
      `+${fmtNum(stats.otEarned)} · -${fmtNum(stats.otTaken)} ${t('unit')}`;

    const pct = stats.budget > 0 ? Math.min(100, Math.max(0, (stats.used / stats.budget) * 100)) : 0;
    const fill = document.getElementById('balance-progress');
    if (fill) {
      fill.value = pct;
      fill.classList.toggle('over', stats.remaining < 0);
    }
  }

  function renderInsightsStrip() {
    const strip = document.getElementById('insights-strip');
    if (!strip) return;
    const nowISO = todayISO();
    const pills = [];

    const nextSat = S.getNextWorkingSaturday(nowISO, state.schedule);
    if (nextSat) {
      pills.push(`<div class="insight-pill"><span>${escapeHtml(t('nextWorkSatLabel'))}</span><strong>${escapeHtml(fmtShortDate(nextSat))} (${fmtShortH(state.schedule.sat)})</strong></div>`);
    }

    // Find next planned leave on or after today across current/next year
    const candidateLeaves = [];
    for (const yr of [todayNow.getFullYear(), todayNow.getFullYear() + 1]) {
      const yd = getYearData(yr);
      for (const l of yd.leaves) {
        if (l.date >= nowISO) candidateLeaves.push(l);
      }
    }
    candidateLeaves.sort((a, b) => a.date.localeCompare(b.date));
    if (candidateLeaves.length > 0) {
      pills.push(`<div class="insight-pill"><span>${escapeHtml(t('nextLeaveLabel'))}</span><strong>${escapeHtml(fmtShortDate(candidateLeaves[0].date))}</strong></div>`);
    }

    // Subtle Dec 31 burn-rate reminder when viewing the current year and statutory leave remains
    if (currentYear === todayNow.getFullYear()) {
      const stats = getYearStats(currentYear);
      const endOfYear = `${currentYear}-12-31`;
      const daysLeft = Math.max(0, Math.round((Date.UTC(currentYear, 11, 31) - Date.UTC(todayNow.getFullYear(), todayNow.getMonth(), todayNow.getDate())) / 86400000));
      const weeksLeft = Math.max(1, Math.ceil(daysLeft / 7));
      if (stats.remaining > 0 && todayNow.getMonth() >= 9 && nowISO <= endOfYear) {
        pills.push(`<div class="insight-pill insight-pill-warn"><strong>${escapeHtml(t('burnRateReminder')(stats.remaining, weeksLeft))}</strong></div>`);
      }
    }

    strip.innerHTML = pills.join('');
  }

  function renderMonthlyChart() {
    const chartEl = document.getElementById('monthly-chart');
    const summaryEl = document.getElementById('monthly-insights-summary');
    if (!chartEl || !summaryEl) return;

    const yd = getYearData(currentYear);
    const stats = getYearStats(currentYear);
    const byMonth = Array(12).fill(0);
    for (const l of yd.leaves) {
      if (normalizeLeaveType(l.type) === 'verlof') {
        const m = Number(l.date.slice(5, 7)) - 1;
        if (m >= 0 && m < 12) byMonth[m] = S.round2(byMonth[m] + Number(l.hours || 0));
      }
    }
    const maxVal = Math.max(1, ...byMonth);
    summaryEl.textContent = t('monthlyInsightsSummary')(stats.used, stats.otherLeave);

    const monthNames = t('months');
    chartEl.innerHTML = byMonth.map((hrs, idx) => `
      <div class="monthly-row">
        <span class="monthly-label">${escapeHtml(monthNames[idx].slice(0, 3))}</span>
        <progress class="monthly-bar" max="${maxVal}" value="${hrs}" aria-label="${escapeHtml(monthNames[idx])}: ${escapeHtml(fmtH(hrs))}"></progress>
        <span class="monthly-val">${hrs > 0 ? escapeHtml(fmtShortH(hrs)) : '—'}</span>
      </div>
    `).join('');
  }

  function renderCalendar() {
    const monthNames = t('months');
    document.getElementById('month-title').textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const wdRow = document.getElementById('weekdays-row');
    const sch = state.schedule || S.DEFAULT_SCHEDULE;
    const dowKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    wdRow.innerHTML = t('weekdaysShort')
      .map((w, idx) => `<div class="weekday-label ${!(Number(sch[dowKeys[idx]]) > 0) ? 'free-col' : ''}">${escapeHtml(w)}</div>`)
      .join('');

    const grid = document.getElementById('calendar-grid');
    const yearCache = {};
    function getMonthMeta(y) {
      if (!yearCache[y]) {
        const yd = getYearData(y);
        const leaveMap = {};
        for (const l of yd.leaves) leaveMap[l.date] = l;
        const otSumByDate = {};
        for (const o of yd.overtime) {
          otSumByDate[o.date] = S.round2((otSumByDate[o.date] || 0) + Number(o.hours || 0));
        }
        yearCache[y] = {
          leaveMap,
          otSumByDate,
          hMap: S.getHolidayMap(y),
          replMap: getReplacementForMap(y)
        };
      }
      return yearCache[y];
    }

    const firstISO = S.toISO(currentYear, currentMonth + 1, 1);
    const firstDow = new Date(Date.UTC(currentYear, currentMonth, 1)).getUTCDay(); // 0=Sun
    const offset = (firstDow + 6) % 7; // Monday = 0
    const startISO = S.addDaysISO(firstISO, -offset);
    const nowISO = todayISO();

    let html = '';
    for (let i = 0; i < 42; i++) {
      const iso = S.addDaysISO(startISO, i);
      const { y, m, d } = S.parseISO(iso);
      const isOtherMonth = (m !== currentMonth + 1 || y !== currentYear);
      const meta = getMonthMeta(y);
      const info = S.getDayInfo(iso, state.schedule, meta.hMap, meta.replMap);
      const leave = meta.leaveMap[iso];
      const leaveType = leave ? normalizeLeaveType(leave.type) : 'verlof';
      const hasOt = Object.prototype.hasOwnProperty.call(meta.otSumByDate, iso);
      const otNet = hasOt ? meta.otSumByDate[iso] : 0;

      const classes = ['day-cell'];
      let sub = '';

      if (isOtherMonth) classes.push('other-month');
      if (iso === nowISO) classes.push('is-today');

      const statusParts = [];
      if (leave && hasOt && otNet < 0) {
        classes.push('leave-and-ot');
        sub = `-${fmtShortH(S.round2(leave.hours + Math.abs(otNet)))}`;
        statusParts.push(`${t('leaveTypes')[leaveType]} -${fmtH(leave.hours)}, ${t('legOtOff')} ${fmtH(otNet)}`);
      } else if (leave) {
        if (leaveType !== 'verlof') {
          classes.push('leave-other-type');
          sub = t('leaveTypesShort')[leaveType];
          statusParts.push(`${t('leaveTypes')[leaveType]} ${fmtH(leave.hours)}`);
        } else {
          const isPartial = info.scheduledHours > 0 && leave.hours < info.scheduledHours;
          classes.push(isPartial ? 'leave-partial' : 'leave-full');
          sub = isPartial ? `½ -${fmtShortH(leave.hours)}` : `-${fmtShortH(leave.hours)}`;
          statusParts.push(`${isPartial ? t('legLeavePartial') : t('legLeave')} -${fmtH(leave.hours)}`);
        }
      } else if (info.replacementFor) {
        classes.push('holiday-replacement');
        sub = t('replShort');
        statusParts.push(getHolidayName(info.replacementFor));
      } else if (hasOt) {
        classes.push(otNet < 0 ? 'ot-off' : 'ot-add');
        sub = `${otNet >= 0 ? '+' : ''}${fmtShortH(otNet)}`;
        statusParts.push(`${t('overtime')} ${otNet >= 0 ? '+' : ''}${fmtH(otNet)}`);
      } else if (info.isHolidayOnWorkDay) {
        classes.push('holiday-work');
        sub = '★';
        statusParts.push(getHolidayName(info.holiday));
      } else if (info.isHolidayOnSunday) {
        classes.push('holiday-sunday');
        sub = '★';
        statusParts.push(getHolidayName(info.holiday));
      } else if (info.isHolidayOnFreeDay) {
        classes.push('holiday-free');
        sub = '★';
        statusParts.push(getHolidayName(info.holiday));
      } else if (info.isWorkSat) {
        classes.push('work-sat');
        sub = fmtShortH(info.scheduledHours);
        statusParts.push(`${t('workSatSub')} ${fmtH(info.scheduledHours)}`);
      } else if (info.isWorkDay) {
        classes.push('work-day');
        sub = fmtShortH(info.scheduledHours);
        statusParts.push(`${t('workDaySub')} ${fmtH(info.scheduledHours)}`);
      } else {
        classes.push('free-day');
        statusParts.push(t('freeDaySub'));
      }
      if (hasOt && leave) {
        statusParts.push(`${t('overtime')} ${otNet >= 0 ? '+' : ''}${fmtH(otNet)}`);
      }
      const ariaLabel = `${fmtDateNice(iso)}${statusParts.length ? ', ' + statusParts.join(', ') : ''}`;

      html += `
        <button class="${classes.join(' ')}" data-date="${escapeHtml(iso)}" aria-label="${escapeHtml(ariaLabel)}" type="button">
          ${hasOt ? '<span class="ot-dot" aria-hidden="true"></span>' : ''}
          <span class="day-num">${d}</span>
          <span class="day-sub">${escapeHtml(sub)}</span>
        </button>
      `;
    }

    grid.innerHTML = html;
    grid.querySelectorAll('.day-cell[data-date]').forEach((btn) => {
      btn.addEventListener('click', () => openDaySheet(btn.getAttribute('data-date')));
    });

    renderInsightsStrip();
  }

  function renderOverview() {
    const yd = getYearData(currentYear);
    const hMap = S.getHolidayMap(currentYear);

    const sortedLeaves = [...yd.leaves].sort((a, b) => a.date.localeCompare(b.date));
    document.getElementById('leave-count-badge').textContent = t('daysCount')(sortedLeaves.length);
    const leaveList = document.getElementById('leave-list');

    if (sortedLeaves.length === 0) {
      leaveList.innerHTML = `<div class="empty-state">${escapeHtml(t('noLeaves'))}</div>`;
    } else {
      leaveList.innerHTML = sortedLeaves.map((item) => {
        const info = S.getDayInfo(item.date, state.schedule, hMap);
        const lType = normalizeLeaveType(item.type);
        const isPartial = info.scheduledHours > 0 && item.hours < info.scheduledHours;
        const subParts = [];
        if (lType !== 'verlof') subParts.push(t('leaveTypes')[lType]);
        if (isPartial) subParts.push(`${t('partialTag')} (${fmtH(item.hours)} / ${fmtH(info.scheduledHours)})`);
        if (item.note) subParts.push(item.note);
        const badgeCls = lType === 'verlof' ? 'badge-leave' : 'badge-leave-other';
        return `
          <button type="button" class="entry-card" data-open-date="${escapeHtml(item.date)}">
            <div class="entry-left">
              <span class="entry-title">${escapeHtml(fmtDateNice(item.date))}</span>
              ${subParts.length ? `<span class="entry-sub">${escapeHtml(subParts.join(' · '))}</span>` : ''}
            </div>
            <span class="entry-badge ${badgeCls}">${lType === 'verlof' ? '-' : ''}${escapeHtml(fmtH(item.hours))}</span>
          </button>
        `;
      }).join('');

      leaveList.querySelectorAll('[data-open-date]').forEach((el) => {
        el.addEventListener('click', () => openDaySheet(el.getAttribute('data-open-date')));
      });
    }

    renderMonthlyChart();

    document.getElementById('ot-carry-badge').textContent = t('carryLabel')(Number(yd.overtimeCarry || 0));
    const sortedOt = [...yd.overtime].sort((a, b) => a.date.localeCompare(b.date));
    const otList = document.getElementById('overtime-list');

    if (sortedOt.length === 0) {
      otList.innerHTML = `<div class="empty-state">${escapeHtml(t('noOvertime'))}</div>`;
    } else {
      otList.innerHTML = sortedOt.map((item) => {
        const pos = item.hours >= 0;
        const badgeCls = pos ? 'badge-ot-pos' : 'badge-ot-neg';
        const sign = pos ? '+' : '';
        return `
          <button type="button" class="entry-card" data-ot-id="${escapeHtml(item.id)}">
            <div class="entry-left">
              <span class="entry-title">${escapeHtml(fmtDateNice(item.date))}</span>
              ${item.note ? `<span class="entry-sub">${escapeHtml(item.note)}</span>` : ''}
            </div>
            <span class="entry-badge ${badgeCls}">${sign}${escapeHtml(fmtH(item.hours))}</span>
          </button>
        `;
      }).join('');

      otList.querySelectorAll('[data-ot-id]').forEach((el) => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-ot-id');
          const entry = yd.overtime.find((o) => o.id === id);
          if (entry) openOvertimeSheet(entry);
        });
      });
    }
  }

  function renderHolidays() {
    const holidays = S.getBelgianHolidays(currentYear);
    const hMap = S.getHolidayMap(currentYear);
    const yd = getYearData(currentYear);
    const reps = yd.holidayReplacements || {};
    let workCnt = 0;
    let savedH = 0;
    let sunCnt = 0;
    let freeCnt = 0;

    const cards = holidays.map((h) => {
      const info = S.getDayInfo(h.date, state.schedule, hMap);
      const name = getHolidayName(h);
      let badge = '';
      if (info.isHolidayOnWorkDay) {
        workCnt++;
        savedH = S.round2(savedH + info.scheduledHours);
        badge = `<span class="entry-badge badge-hol-work">${escapeHtml(t('holBadgeWork')(info.scheduledHours))}</span>`;
      } else if (info.isHolidayOnSunday) {
        sunCnt++;
        const replDate = reps[h.date];
        badge = replDate
          ? `<span class="entry-badge badge-hol-work">${escapeHtml(t('holBadgeSundayPlanned')(fmtShortDate(replDate)))}</span>`
          : `<span class="entry-badge badge-hol-sunday">${escapeHtml(t('holBadgeSundayOpen'))}</span>`;
      } else {
        freeCnt++;
        badge = `<span class="entry-badge badge-hol-free">${escapeHtml(t('holBadgeFree'))}</span>`;
      }

      return `
        <button type="button" class="entry-card" data-hol-date="${escapeHtml(h.date)}">
          <div class="entry-left">
            <span class="entry-title">${escapeHtml(name)}</span>
            <span class="entry-sub">${escapeHtml(fmtDateNice(h.date))}</span>
          </div>
          ${badge}
        </button>
      `;
    }).join('');

    document.getElementById('holidays-summary').textContent = t('holSummary')(workCnt, savedH, sunCnt, freeCnt);
    const list = document.getElementById('holidays-list');
    list.innerHTML = cards;
    list.querySelectorAll('[data-hol-date]').forEach((el) => {
      el.addEventListener('click', () => openDaySheet(el.getAttribute('data-hol-date'), 'leave'));
    });
  }

  function renderSettings() {
    const yd = getYearData(currentYear);
    document.getElementById('input-budget').value = yd.budget;
    document.getElementById('input-ot-carry').value = yd.overtimeCarry || 0;
    document.getElementById('sch-mon').value = state.schedule.mon;
    document.getElementById('sch-tue').value = state.schedule.tue;
    document.getElementById('sch-wed').value = state.schedule.wed;
    document.getElementById('sch-thu').value = state.schedule.thu;
    document.getElementById('sch-fri').value = state.schedule.fri;
    document.getElementById('sch-sat').value = state.schedule.sat;
    document.getElementById('sch-sat-anchor').value = state.schedule.satAnchor || '2027-01-02';

    const rollBtn = document.getElementById('btn-rollover-ot');
    if (rollBtn) {
      const prevYear = currentYear - 1;
      const hasPrev = Boolean(state.years[String(prevYear)]);
      if (hasPrev) {
        const prevStats = getYearStats(prevYear);
        rollBtn.hidden = false;
        rollBtn.textContent = t('rolloverBtn')(prevYear, prevStats.otSum);
        rollBtn.setAttribute('data-rollover-val', String(prevStats.otSum));
      } else {
        rollBtn.hidden = true;
      }
    }
  }

  function renderAll() {
    applyI18n();
    renderHeader();
    renderCalendar();
    renderOverview();
    renderHolidays();
    renderSettings();
  }

  // --- Bottom Sheet Helpers ---
  function openSheet(html) {
    lastFocusedEl = document.activeElement || null;
    document.getElementById('sheet-body').innerHTML = html;
    document.getElementById('sheet-backdrop').hidden = false;
    if (document.body && document.body.classList) document.body.classList.add('sheet-open');
    const closeBtn = document.getElementById('btn-close-sheet');
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
  }

  function closeSheet() {
    document.getElementById('sheet-backdrop').hidden = true;
    if (document.body && document.body.classList) document.body.classList.remove('sheet-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      try { lastFocusedEl.focus(); } catch {}
    }
    lastFocusedEl = null;
    if (pendingReload) {
      pendingReload = false;
      window.location.reload();
    }
  }

  function openConfirmSheet({ title, message, confirmLabel, danger, onConfirm }) {
    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${escapeHtml(title)}</h3>
      <p class="sheet-subtitle">${escapeHtml(message)}</p>
      <div class="btn-stack mt-12">
        <button id="btn-confirm-yes" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'} btn-block" type="button">${escapeHtml(confirmLabel || t('confirm'))}</button>
        <button id="btn-confirm-no" class="btn btn-outline btn-block" type="button">${escapeHtml(t('cancel'))}</button>
      </div>
    `);
    document.getElementById('btn-confirm-yes').addEventListener('click', () => {
      closeSheet();
      onConfirm();
    });
    document.getElementById('btn-confirm-no').addEventListener('click', closeSheet);
  }

  function openConflictSheet(cloudRow) {
    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${escapeHtml(t('conflictTitle'))}</h3>
      <div class="conflict-box">${escapeHtml(t('conflictMsg'))}</div>
      <div class="btn-stack">
        <button id="btn-conflict-merge" class="btn btn-primary btn-block" type="button">${escapeHtml(t('conflictMerge'))}</button>
        <button id="btn-conflict-local" class="btn btn-outline btn-block" type="button">${escapeHtml(t('conflictKeepLocal'))}</button>
        <button id="btn-conflict-cloud" class="btn btn-danger-outline btn-block" type="button">${escapeHtml(t('conflictKeepCloud'))}</button>
      </div>
    `);

    document.getElementById('btn-conflict-merge').addEventListener('click', async () => {
      const merged = mergeStates(state, cloudRow.data);
      saveState(merged, true);
      closeSheet();
      renderAll();
      await pushToCloud();
      showToast(t('syncDone'));
    });

    document.getElementById('btn-conflict-local').addEventListener('click', async () => {
      closeSheet();
      await pushToCloud();
      showToast(t('syncDone'));
    });

    document.getElementById('btn-conflict-cloud').addEventListener('click', () => {
      state = cloudRow.data;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setCloudTs(cloudRow.updated_at || '');
      setDirty(false);
      closeSheet();
      renderAll();
      recordLastSync();
      showToast(t('syncDone'));
    });
  }

  function setInlineError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (msg) {
      el.textContent = msg;
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  }

  function openDaySheet(iso, initialTab) {
    const y = Number(iso.slice(0, 4));
    const yd = getYearData(y);
    const replMap = getReplacementForMap(y);
    const info = S.getDayInfo(iso, state.schedule, null, replMap);
    const existingLeave = yd.leaves.find((l) => l.date === iso);
    const dayOts = yd.overtime.filter((o) => o.date === iso);
    const unplannedSundays = getUnplannedSundayHolidays(y);
    let sheetTab = initialTab || ((info.scheduledHours === 0 && !info.holiday) ? 'ot' : 'leave');
    let otSign = 1;

    let subtitle = '';
    if (info.isWorkSat) subtitle = `${t('workSatSub')} · ${fmtH(info.scheduledHours)}`;
    else if (info.scheduledHours > 0) subtitle = `${t('workDaySub')} · ${fmtH(info.scheduledHours)}`;
    else if (info.dow === 6) subtitle = `${t('freeSatSub')} · ${fmtH(0)}`;
    else subtitle = `${t('freeDaySub')} · ${fmtH(0)}`;

    let leaveSection = '';
    if (info.replacementFor) {
      const hName = getHolidayName(info.replacementFor);
      leaveSection = `
        <div class="alert-box alert-holiday">
          <strong>★ ${escapeHtml(hName)}</strong><br/>
          ${escapeHtml(t('holidayReplAlert')(hName, fmtShortDate(info.replacementFor.origDate)))}
        </div>
        <button id="btn-clear-this-repl" class="btn btn-danger-outline btn-block" type="button">${escapeHtml(t('clearRepl'))}</button>
      `;
    } else if (info.isHolidayOnWorkDay) {
      const hName = getHolidayName(info.holiday);
      leaveSection = `<div class="alert-box alert-holiday"><strong>★ ${escapeHtml(hName)}</strong><br/>${escapeHtml(t('holidayWorkAlert'))}</div>`;
    } else if (info.isHolidayOnSunday) {
      const hName = getHolidayName(info.holiday);
      const currentRepl = (yd.holidayReplacements && yd.holidayReplacements[iso]) || '';
      leaveSection = `
        <div class="alert-box alert-holiday">
          <strong>★ ${escapeHtml(hName)}</strong><br/>
          ${escapeHtml(t('holidaySundayAlert'))}
        </div>
        <div class="form-row">
          <label for="sheet-repl-date">${escapeHtml(t('replDateLabel'))}</label>
          <input id="sheet-repl-date" type="date" value="${escapeHtml(currentRepl)}" />
        </div>
        <div id="repl-form-error" class="form-error" role="alert" hidden></div>
        <div class="btn-stack mt-10">
          <button id="btn-save-repl" class="btn btn-primary btn-block" type="button">${escapeHtml(t('saveRepl'))}</button>
          ${currentRepl ? `<button id="btn-clear-repl" class="btn btn-danger-outline btn-block" type="button">${escapeHtml(t('clearRepl'))}</button>` : ''}
        </div>
      `;
    } else if (info.isHolidayOnFreeDay) {
      const hName = getHolidayName(info.holiday);
      leaveSection = `<div class="alert-box alert-free"><strong>★ ${escapeHtml(hName)}</strong><br/>${escapeHtml(t('holidayFreeAlert'))}</div>`;
    } else if (info.scheduledHours > 0) {
      const defH = existingLeave ? existingLeave.hours : info.scheduledHours;
      const defType = existingLeave ? normalizeLeaveType(existingLeave.type) : 'verlof';
      const halfH = S.round2(info.scheduledHours / 2);
      const sundayBtns = unplannedSundays.map((sh) => {
        const sName = getHolidayName(sh);
        return `<button type="button" class="btn btn-outline btn-sunday-hol btn-block" data-use-sunday="${escapeHtml(sh.date)}">${escapeHtml(t('useSundayHol')(sName))}</button>`;
      }).join('');
      const typeOptions = S.LEAVE_TYPES.map((tp) =>
        `<option value="${tp}" ${tp === defType ? 'selected' : ''}>${escapeHtml(t('leaveTypes')[tp])}</option>`
      ).join('');
      leaveSection = `
        ${existingLeave ? `<div class="alert-box alert-booked">${escapeHtml(t('bookedBanner')(existingLeave.hours))}</div>` : ''}
        <div class="btn-stack mb-12">
          <button id="btn-full-leave" class="btn btn-primary btn-block" type="button">
            ${escapeHtml(t('fullDayLeave'))} (-${escapeHtml(fmtH(info.scheduledHours))})
          </button>
          ${sundayBtns}
        </div>
        <div class="form-row">
          <label for="sheet-leave-type">${escapeHtml(t('leaveTypeLabel'))}</label>
          <select id="sheet-leave-type">${typeOptions}</select>
        </div>
        <div class="form-row">
          <label for="sheet-leave-hours">${escapeHtml(t('partialHours'))}</label>
          <div class="chip-row">
            <button type="button" class="chip-btn" data-preset="${info.scheduledHours}">${escapeHtml(fmtH(info.scheduledHours))}</button>
            <button type="button" class="chip-btn" data-preset="${halfH}">${escapeHtml(fmtH(halfH))}</button>
            ${info.scheduledHours === 9 ? `<button type="button" class="chip-btn" data-preset="3.5">${escapeHtml(fmtH(3.5))}</button><button type="button" class="chip-btn" data-preset="5.5">${escapeHtml(fmtH(5.5))}</button>` : ''}
          </div>
          <input id="sheet-leave-hours" type="number" step="0.1" min="0.1" max="24" inputmode="decimal" value="${defH}" />
        </div>
        <div class="form-row">
          <label for="sheet-leave-note">${escapeHtml(t('noteOptional'))}</label>
          <input id="sheet-leave-note" type="text" value="${escapeHtml(existingLeave ? existingLeave.note || '' : '')}" />
        </div>
        <div id="leave-form-error" class="form-error" role="alert" hidden></div>
        <div class="btn-stack mt-8">
          <button id="btn-save-leave" class="btn btn-secondary btn-block" type="button">${escapeHtml(t('saveLeave'))}</button>
          ${existingLeave ? `<button id="btn-del-leave" class="btn btn-danger-outline btn-block" type="button">${escapeHtml(t('removeLeave'))}</button>` : ''}
        </div>
      `;
    } else {
      leaveSection = `<div class="alert-box alert-free">${escapeHtml(subtitle)}</div>`;
    }

    const existingOtHtml = dayOts.map((o) => `
      <button type="button" class="entry-card entry-card-inline" data-del-ot="${escapeHtml(o.id)}">
        <div class="entry-left">
          <span class="entry-title">${o.hours >= 0 ? '+' : ''}${escapeHtml(fmtH(o.hours))}</span>
          ${o.note ? `<span class="entry-sub">${escapeHtml(o.note)}</span>` : ''}
        </div>
        <span class="btn btn-sm btn-danger-outline">${escapeHtml(t('delete'))}</span>
      </button>
    `).join('');

    const otPresetsHtml = OT_PRESETS.map((v) =>
      `<button type="button" class="chip-btn" data-ot-preset="${v}">${escapeHtml(fmtShortH(v))}</button>`
    ).join('');

    const otSection = `
      <div class="chip-row">
        <button id="day-ot-pos" type="button" class="chip-btn selected">${escapeHtml(t('otWorked'))}</button>
        <button id="day-ot-neg" type="button" class="chip-btn">${escapeHtml(t('otTaken'))}</button>
      </div>
      <div class="form-row">
        <label for="day-ot-hours">${escapeHtml(t('otHoursLabel'))}</label>
        <div class="chip-row">${otPresetsHtml}</div>
        <input id="day-ot-hours" type="number" step="0.1" min="0.1" max="24" inputmode="decimal" value="3.8" />
      </div>
      <div class="form-row">
        <label for="day-ot-note">${escapeHtml(t('noteOptional'))}</label>
        <input id="day-ot-note" type="text" placeholder="${escapeHtml(t('otNotePlaceholder'))}" />
      </div>
      <div id="day-ot-error" class="form-error" role="alert" hidden></div>
      <button id="btn-day-save-ot" class="btn btn-indigo btn-block mt-8" type="button">${escapeHtml(t('saveOt'))}</button>
      ${existingOtHtml ? `<div class="sheet-divider"></div>${existingOtHtml}` : ''}
    `;

    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${escapeHtml(fmtDateNice(iso))}</h3>
      <p class="sheet-subtitle">${escapeHtml(subtitle)}</p>
      <div class="segmented mb-14" role="tablist">
        <button id="sheet-tab-leave" type="button" role="tab" aria-selected="${sheetTab === 'leave'}" class="seg-btn ${sheetTab === 'leave' ? 'active' : ''}">${escapeHtml(t('leaveHours'))}</button>
        <button id="sheet-tab-ot" type="button" role="tab" aria-selected="${sheetTab === 'ot'}" class="seg-btn ${sheetTab === 'ot' ? 'active' : ''}">${escapeHtml(t('overtime'))}${dayOts.length ? ` (${dayOts.length})` : ''}</button>
      </div>
      <div id="sheet-pane-leave" class="subpanel ${sheetTab === 'leave' ? 'active' : ''}">${leaveSection}</div>
      <div id="sheet-pane-ot" class="subpanel ${sheetTab === 'ot' ? 'active' : ''}">${otSection}</div>
    `);

    const tabLeaveBtn = document.getElementById('sheet-tab-leave');
    const tabOtBtn = document.getElementById('sheet-tab-ot');
    const paneLeave = document.getElementById('sheet-pane-leave');
    const paneOt = document.getElementById('sheet-pane-ot');

    tabLeaveBtn.addEventListener('click', () => {
      tabLeaveBtn.classList.add('active'); tabOtBtn.classList.remove('active');
      tabLeaveBtn.setAttribute('aria-selected', 'true'); tabOtBtn.setAttribute('aria-selected', 'false');
      paneLeave.classList.add('active'); paneOt.classList.remove('active');
    });
    tabOtBtn.addEventListener('click', () => {
      tabOtBtn.classList.add('active'); tabLeaveBtn.classList.remove('active');
      tabOtBtn.setAttribute('aria-selected', 'true'); tabLeaveBtn.setAttribute('aria-selected', 'false');
      paneOt.classList.add('active'); paneLeave.classList.remove('active');
    });

    const fullBtn = document.getElementById('btn-full-leave');
    if (fullBtn) {
      fullBtn.addEventListener('click', () => {
        const noteVal = document.getElementById('sheet-leave-note')?.value || '';
        const typeVal = normalizeLeaveType(document.getElementById('sheet-leave-type')?.value);
        const applyFull = () => {
          upsertLeave(y, iso, info.scheduledHours, noteVal, typeVal);
          closeSheet();
          renderAll();
          showToast(`${t('toastSaved')} (-${fmtH(info.scheduledHours)})`);
        };
        if (existingLeave && existingLeave.hours !== info.scheduledHours) {
          openConfirmSheet({
            title: t('confirmOverwriteTitle'),
            message: t('confirmOverwriteMsg')(existingLeave.hours, info.scheduledHours),
            onConfirm: applyFull
          });
          return;
        }
        applyFull();
      });
    }

    // Sunday replacement holiday handlers with strict validation
    const saveReplBtn = document.getElementById('btn-save-repl');
    if (saveReplBtn) {
      saveReplBtn.addEventListener('click', () => {
        const target = document.getElementById('sheet-repl-date').value;
        const allReps = getReplacementForRange(
          `${y - 1}-01-01`,
          target ? `${Math.max(y + 1, Number(target.slice(0, 4)))}-12-31` : `${y + 1}-12-31`
        );
        const check = S.validateReplacementDate(iso, target, state.schedule, allReps);
        if (!check.ok) {
          const msgMap = {
            invalid_date: t('errInvalidDate'),
            not_work_day: t('errReplNotWorkDay'),
            is_holiday: t('errReplIsHoliday'),
            already_replaced: t('errReplAlreadyUsed')
          };
          setInlineError('repl-form-error', msgMap[check.reason] || t('errInvalidDate'));
          return;
        }
        setInlineError('repl-form-error', '');
        const mutYd = ensureYearData(y);
        mutYd.holidayReplacements[iso] = target;
        // Remove any leave booked on the replacement target day so hours aren't double-charged
        const targetYd = ensureYearData(Number(target.slice(0, 4)));
        targetYd.leaves = targetYd.leaves.filter((l) => l.date !== target);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastSaved'));
      });
    }

    const clearReplBtn = document.getElementById('btn-clear-repl');
    if (clearReplBtn) {
      clearReplBtn.addEventListener('click', () => {
        const mutYd = ensureYearData(y);
        delete mutYd.holidayReplacements[iso];
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }

    // Cross-year safe: delete from origin holiday year, not target day year
    const clearThisReplBtn = document.getElementById('btn-clear-this-repl');
    if (clearThisReplBtn && info.replacementFor) {
      clearThisReplBtn.addEventListener('click', () => {
        const origYear = info.replacementFor.origYear || Number(info.replacementFor.origDate.slice(0, 4));
        const mutYd = ensureYearData(origYear);
        delete mutYd.holidayReplacements[info.replacementFor.origDate];
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }

    document.querySelectorAll('[data-use-sunday]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const origDate = btn.getAttribute('data-use-sunday');
        const mutYd = ensureYearData(y);
        mutYd.holidayReplacements[origDate] = iso;
        mutYd.leaves = mutYd.leaves.filter((l) => l.date !== iso);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastSaved'));
      });
    });

    document.querySelectorAll('[data-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('sheet-leave-hours').value = chip.getAttribute('data-preset');
        setInlineError('leave-form-error', '');
      });
    });

    const saveBtn = document.getElementById('btn-save-leave');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const hrs = parseDec(document.getElementById('sheet-leave-hours').value);
        if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 24) {
          setInlineError('leave-form-error', t('errInvalidHours'));
          return;
        }
        setInlineError('leave-form-error', '');
        const note = document.getElementById('sheet-leave-note').value.trim();
        const lType = normalizeLeaveType(document.getElementById('sheet-leave-type')?.value);
        upsertLeave(y, iso, S.round2(hrs), note, lType);
        closeSheet();
        renderAll();
        showToast(`${t('toastSaved')} (${lType === 'verlof' ? '-' : ''}${fmtH(hrs)})`);
      });
    }

    const delBtn = document.getElementById('btn-del-leave');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        const mutYd = ensureYearData(y);
        mutYd.leaves = mutYd.leaves.filter((l) => l.date !== iso);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }

    const posBtn = document.getElementById('day-ot-pos');
    const negBtn = document.getElementById('day-ot-neg');
    posBtn.addEventListener('click', () => { otSign = 1; posBtn.classList.add('selected'); negBtn.classList.remove('selected'); });
    negBtn.addEventListener('click', () => { otSign = -1; negBtn.classList.add('selected'); posBtn.classList.remove('selected'); });

    document.querySelectorAll('[data-ot-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('day-ot-hours').value = chip.getAttribute('data-ot-preset');
        setInlineError('day-ot-error', '');
      });
    });

    document.getElementById('btn-day-save-ot').addEventListener('click', () => {
      const hrs = parseDec(document.getElementById('day-ot-hours').value);
      if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 24) {
        setInlineError('day-ot-error', t('errInvalidHours'));
        return;
      }
      setInlineError('day-ot-error', '');
      const note = document.getElementById('day-ot-note').value.trim();
      const signed = S.round2(otSign * hrs);
      const mutYd = ensureYearData(y);
      mutYd.overtime.push({ id: makeOtId(), date: iso, hours: signed, note });
      saveState();
      closeSheet();
      renderAll();
      showToast(`${t('toastSaved')} (${signed >= 0 ? '+' : ''}${fmtH(signed)})`);
    });

    document.querySelectorAll('[data-del-ot]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-del-ot');
        const mutYd = ensureYearData(y);
        mutYd.overtime = mutYd.overtime.filter((o) => o.id !== id);
        saveState();
        renderAll();
        openDaySheet(iso, 'ot');
        showToast(t('toastDeleted'));
      });
    });
  }

  function upsertLeave(year, iso, hours, note, type) {
    const yd = ensureYearData(year);
    const lType = normalizeLeaveType(type);
    const entry = lType === 'verlof' ? { date: iso, hours, note } : { date: iso, hours, note, type: lType };
    const idx = yd.leaves.findIndex((l) => l.date === iso);
    if (idx >= 0) yd.leaves[idx] = entry;
    else yd.leaves.push(entry);
    saveState();
  }

  function openRangeSheet() {
    const defaultStart = S.toISO(currentYear, currentMonth + 1, 1);
    const defaultEnd = S.addDaysISO(defaultStart, 6);

    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${escapeHtml(t('takeLeaveBtn'))}</h3>
      <div class="segmented my-10" role="tablist">
        <button id="lv-mode-single" type="button" role="tab" aria-selected="true" class="seg-btn active">${escapeHtml(t('singleDay'))}</button>
        <button id="lv-mode-range" type="button" role="tab" aria-selected="false" class="seg-btn">${escapeHtml(t('multiDay'))}</button>
      </div>
      <div id="lv-single-pane" class="subpanel active">
        <div class="form-row">
          <label for="single-date">${escapeHtml(t('pickDate'))}</label>
          <input id="single-date" type="date" value="${defaultStart}" />
        </div>
        <div id="single-day-info" class="range-preview"></div>
        <button id="btn-open-picked-day" class="btn btn-primary btn-block" type="button">${escapeHtml(t('fullDayLeave'))}</button>
      </div>
      <div id="lv-range-pane" class="subpanel">
        <div class="form-row">
          <label for="range-start">${escapeHtml(t('startDate'))}</label>
          <input id="range-start" type="date" value="${defaultStart}" />
        </div>
        <div class="form-row">
          <label for="range-end">${escapeHtml(t('endDate'))}</label>
          <input id="range-end" type="date" value="${defaultEnd}" />
        </div>
        <div class="form-row">
          <label for="range-note">${escapeHtml(t('noteOptional'))}</label>
          <input id="range-note" type="text" placeholder="${escapeHtml(t('rangeNotePlaceholder'))}" />
        </div>
        <div id="range-preview" class="range-preview"></div>
        <button id="btn-confirm-range" class="btn btn-primary btn-block" type="button">${escapeHtml(t('bookRange'))}</button>
      </div>
    `);

    const singleTab = document.getElementById('lv-mode-single');
    const rangeTab = document.getElementById('lv-mode-range');
    const singlePane = document.getElementById('lv-single-pane');
    const rangePane = document.getElementById('lv-range-pane');

    singleTab.addEventListener('click', () => {
      singleTab.classList.add('active'); rangeTab.classList.remove('active');
      singleTab.setAttribute('aria-selected', 'true'); rangeTab.setAttribute('aria-selected', 'false');
      singlePane.classList.add('active'); rangePane.classList.remove('active');
    });
    rangeTab.addEventListener('click', () => {
      rangeTab.classList.add('active'); singleTab.classList.remove('active');
      rangeTab.setAttribute('aria-selected', 'true'); singleTab.setAttribute('aria-selected', 'false');
      rangePane.classList.add('active'); singlePane.classList.remove('active');
    });

    const singleDateEl = document.getElementById('single-date');
    const singleInfoEl = document.getElementById('single-day-info');
    const singleBtn = document.getElementById('btn-open-picked-day');

    function updateSingle() {
      const iso = singleDateEl.value;
      if (!S.isValidISO(iso)) {
        singleInfoEl.textContent = t('errInvalidDate');
        singleBtn.disabled = true;
        return;
      }
      const y = Number(iso.slice(0, 4));
      const info = S.getDayInfo(iso, state.schedule, null, getReplacementForMap(y));
      if (info.replacementFor) {
        const hName = getHolidayName(info.replacementFor);
        singleInfoEl.innerHTML = `<strong>★ ${escapeHtml(hName)}</strong> — ${escapeHtml(t('holidayReplAlert')(hName, fmtShortDate(info.replacementFor.origDate)))}`;
        singleBtn.disabled = true;
      } else if (info.isHolidayOnWorkDay) {
        const hName = getHolidayName(info.holiday);
        singleInfoEl.innerHTML = `<strong>★ ${escapeHtml(hName)}</strong> — ${escapeHtml(t('holidayWorkAlert'))}`;
        singleBtn.disabled = true;
      } else if (info.isHolidayOnSunday) {
        const hName = getHolidayName(info.holiday);
        singleInfoEl.innerHTML = `<strong>★ ${escapeHtml(hName)}</strong> — ${escapeHtml(t('holidaySundayAlert'))}`;
        singleBtn.disabled = true;
      } else if (info.isHolidayOnFreeDay) {
        const hName = getHolidayName(info.holiday);
        singleInfoEl.innerHTML = `<strong>★ ${escapeHtml(hName)}</strong> — ${escapeHtml(t('holidayFreeAlert'))}`;
        singleBtn.disabled = true;
      } else if (info.scheduledHours > 0) {
        const stats = getYearStats(y);
        const remAfter = S.round2(stats.remaining - info.scheduledHours);
        singleInfoEl.innerHTML = `<div class="range-preview-total">${escapeHtml(fmtDateNice(iso))}</div><div>${escapeHtml(fmtH(info.scheduledHours))} · ${escapeHtml(t('remainingLeave'))}: <strong>${escapeHtml(fmtH(remAfter))}</strong></div>`;
        singleBtn.textContent = `${t('fullDayLeave')} (-${fmtH(info.scheduledHours)})`;
        singleBtn.disabled = false;
      } else {
        singleInfoEl.textContent = `${fmtDateNice(iso)} — ${t('freeDaySub')} (0 ${t('unit')})`;
        singleBtn.disabled = true;
      }
    }
    singleDateEl.addEventListener('change', updateSingle);
    updateSingle();

    singleBtn.addEventListener('click', () => {
      const iso = singleDateEl.value;
      if (!S.isValidISO(iso)) return;
      const y = Number(iso.slice(0, 4));
      const info = S.getDayInfo(iso, state.schedule, null, getReplacementForMap(y));
      if (info.leaveHoursRequired > 0) {
        upsertLeave(y, iso, info.leaveHoursRequired, '', 'verlof');
        currentYear = y;
        currentMonth = Number(iso.slice(5, 7)) - 1;
        closeSheet();
        renderAll();
        showToast(`${t('toastSaved')} (-${fmtH(info.leaveHoursRequired)})`);
      }
    });

    const startEl = document.getElementById('range-start');
    const endEl = document.getElementById('range-end');
    const prevEl = document.getElementById('range-preview');
    const confirmBtn = document.getElementById('btn-confirm-range');

    function updatePreview() {
      const s = startEl.value;
      const e = endEl.value;
      const res = S.calculateRange(s, e, state.schedule, getReplacementForRange(s, e));
      if (!s || !e || s > e || res.workDaysCount === 0) {
        prevEl.textContent = t('rangeEmpty');
        confirmBtn.disabled = true;
        return;
      }
      confirmBtn.disabled = false;
      const deltaByYear = {};
      for (const d of res.days) {
        if (d.leaveHoursRequired > 0) {
          const yr = Number(d.iso.slice(0, 4));
          const dy = getYearData(yr);
          const ex = dy.leaves.find((l) => l.date === d.iso && normalizeLeaveType(l.type) === 'verlof');
          const existingHrs = ex ? Number(ex.hours || 0) : 0;
          deltaByYear[yr] = S.round2((deltaByYear[yr] || 0) + (d.leaveHoursRequired - existingHrs));
        }
      }
      const years = Object.keys(deltaByYear).map(Number).sort((a, b) => a - b);
      let html = `<div class="range-preview-total">${escapeHtml(t('rangeLabelTotal')(res.totalHours, res.workDaysCount))}</div>`;
      if (res.holidayCount > 0) html += `<div>${escapeHtml(t('rangeLabelHols')(res.holidayCount))}</div>`;
      if (years.length > 1) {
        for (const yr of years) {
          const rem = S.round2(getYearStats(yr).remaining - deltaByYear[yr]);
          html += `<div>${escapeHtml(t('rangeLabelRemYear')(yr))}<strong>${escapeHtml(fmtH(rem))}</strong></div>`;
        }
      } else {
        const yr = years[0];
        const remAfter = S.round2(getYearStats(yr).remaining - deltaByYear[yr]);
        html += `<div>${escapeHtml(t('rangeLabelRem')())}<strong>${escapeHtml(fmtH(remAfter))}</strong></div>`;
      }
      prevEl.innerHTML = html;
    }

    startEl.addEventListener('change', () => {
      if (endEl.value < startEl.value) endEl.value = startEl.value;
      updatePreview();
    });
    endEl.addEventListener('change', updatePreview);
    updatePreview();

    confirmBtn.addEventListener('click', () => {
      const res = S.calculateRange(startEl.value, endEl.value, state.schedule, getReplacementForRange(startEl.value, endEl.value));
      const note = document.getElementById('range-note').value.trim();
      for (const d of res.days) {
        if (d.leaveHoursRequired > 0) {
          const y = Number(d.iso.slice(0, 4));
          upsertLeave(y, d.iso, d.leaveHoursRequired, note, 'verlof');
        }
      }
      closeSheet();
      renderAll();
      showToast(t('toastRangeBooked')(res.workDaysCount, res.totalHours));
    });
  }

  function openOvertimeSheet(entry, isNew) {
    const editing = Boolean(entry && entry.id && !isNew);
    const now = new Date();
    const nowISO = todayISO();
    const defaultDate = entry ? entry.date : (now.getFullYear() === currentYear ? nowISO : S.toISO(currentYear, currentMonth + 1, 1));
    const initialSign = entry && entry.hours < 0 ? -1 : 1;
    const initialAbs = entry ? Math.abs(entry.hours) : 3.8;
    let sign = initialSign;

    const otPresetsHtml = OT_PRESETS.map((v) =>
      `<button type="button" class="chip-btn" data-ot-preset="${v}">${escapeHtml(fmtShortH(v))}</button>`
    ).join('');

    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${escapeHtml(t('addOvertime'))}</h3>
      <div class="chip-row mt-8">
        <button id="ot-sign-pos" type="button" class="chip-btn ${sign > 0 ? 'selected' : ''}">${escapeHtml(t('otWorked'))}</button>
        <button id="ot-sign-neg" type="button" class="chip-btn ${sign < 0 ? 'selected' : ''}">${escapeHtml(t('otTaken'))}</button>
      </div>
      <div class="form-row">
        <label for="ot-date">${escapeHtml(t('pickDate'))}</label>
        <input id="ot-date" type="date" value="${escapeHtml(defaultDate)}" />
      </div>
      <div class="form-row">
        <label for="ot-hours">${escapeHtml(t('otHoursLabel'))}</label>
        <div class="chip-row">${otPresetsHtml}</div>
        <input id="ot-hours" type="number" step="0.1" min="0.1" max="24" inputmode="decimal" value="${initialAbs}" />
      </div>
      <div class="form-row">
        <label for="ot-note">${escapeHtml(t('noteOptional'))}</label>
        <input id="ot-note" type="text" placeholder="${escapeHtml(t('otNotePlaceholder'))}" value="${escapeHtml(entry ? entry.note || '' : '')}" />
      </div>
      <div id="ot-form-error" class="form-error" role="alert" hidden></div>
      <div class="btn-stack mt-12">
        <button id="btn-save-ot" class="btn btn-indigo btn-block" type="button">${escapeHtml(t('saveOt'))}</button>
        ${editing ? `<button id="btn-del-ot" class="btn btn-danger-outline btn-block" type="button">${escapeHtml(t('delete'))}</button>` : ''}
      </div>
    `);

    const posBtn = document.getElementById('ot-sign-pos');
    const negBtn = document.getElementById('ot-sign-neg');
    posBtn.addEventListener('click', () => { sign = 1; posBtn.classList.add('selected'); negBtn.classList.remove('selected'); });
    negBtn.addEventListener('click', () => { sign = -1; negBtn.classList.add('selected'); posBtn.classList.remove('selected'); });

    document.querySelectorAll('[data-ot-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('ot-hours').value = chip.getAttribute('data-ot-preset');
        setInlineError('ot-form-error', '');
      });
    });

    document.getElementById('btn-save-ot').addEventListener('click', () => {
      const dt = document.getElementById('ot-date').value;
      const hrs = parseDec(document.getElementById('ot-hours').value);
      const note = document.getElementById('ot-note').value.trim();
      if (!S.isValidISO(dt)) {
        setInlineError('ot-form-error', t('errInvalidDate'));
        return;
      }
      if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 24) {
        setInlineError('ot-form-error', t('errInvalidHours'));
        return;
      }
      setInlineError('ot-form-error', '');
      const y = Number(dt.slice(0, 4));
      const yd = ensureYearData(y);
      const signedHrs = S.round2(sign * hrs);

      if (editing) {
        const oldY = Number(entry.date.slice(0, 4));
        const oldYd = ensureYearData(oldY);
        oldYd.overtime = oldYd.overtime.filter((o) => o.id !== entry.id);
        yd.overtime.push({ id: entry.id, date: dt, hours: signedHrs, note });
      } else {
        yd.overtime.push({ id: makeOtId(), date: dt, hours: signedHrs, note });
      }
      saveState();
      closeSheet();
      renderAll();
      showToast(`${t('toastSaved')} (${signedHrs >= 0 ? '+' : ''}${fmtH(signedHrs)})`);
    });

    const delBtn = document.getElementById('btn-del-ot');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        const oldY = Number(entry.date.slice(0, 4));
        const oldYd = ensureYearData(oldY);
        oldYd.overtime = oldYd.overtime.filter((o) => o.id !== entry.id);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }
  }

  // --- Export / Import ---
  function sanitizeCsvCell(str) {
    let s = String(str || '').replace(/"/g, '""');
    // Prevent Excel CSV formula injection (=, +, -, @, tab, CR)
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s}"`;
  }

  function fmtCsvNum(n) {
    const r = S.round2(n);
    const s = String(r);
    return useCommaDecimal() ? s.replace('.', ',') : s;
  }

  function buildCSVContent(year) {
    const yd = getYearData(year);
    const stats = getYearStats(year);
    const hMap = S.getHolidayMap(year);
    const lines = [
      `Verlof Kaatje ${year}`,
      `${t('csvSummaryBudget')};${fmtCsvNum(stats.budget)}`,
      `${t('csvSummaryUsed')};${fmtCsvNum(stats.used)}`,
      `${t('csvSummaryRemaining')};${fmtCsvNum(stats.remaining)}`,
      `${t('csvSummaryOt')};${fmtCsvNum(stats.otSum)}`,
      '',
      t('csvHeaders').join(';')
    ];
    for (const l of [...yd.leaves].sort((a, b) => a.date.localeCompare(b.date))) {
      const lType = normalizeLeaveType(l.type);
      const wd = t('weekdaysLong')[S.getDayOfWeek(l.date)];
      const hrs = lType === 'verlof' ? -Number(l.hours) : Number(l.hours);
      lines.push([
        t('csvTypeLeave'),
        sanitizeCsvCell(t('leaveTypes')[lType]),
        l.date,
        wd,
        fmtCsvNum(hrs),
        sanitizeCsvCell(l.note)
      ].join(';'));
    }
    for (const o of [...yd.overtime].sort((a, b) => a.date.localeCompare(b.date))) {
      const wd = t('weekdaysLong')[S.getDayOfWeek(o.date)];
      lines.push([
        t('csvTypeOt'),
        '',
        o.date,
        wd,
        fmtCsvNum(o.hours),
        sanitizeCsvCell(o.note)
      ].join(';'));
    }
    const reps = yd.holidayReplacements || {};
    for (const origDate of Object.keys(reps).sort()) {
      const target = reps[origDate];
      if (!target) continue;
      const wd = t('weekdaysLong')[S.getDayOfWeek(target)];
      const hName = hMap[origDate] ? getHolidayName(hMap[origDate]) : origDate;
      lines.push([
        t('csvTypeRepl'),
        sanitizeCsvCell(hName),
        target,
        wd,
        fmtCsvNum(0),
        sanitizeCsvCell(origDate)
      ].join(';'));
    }
    return '\uFEFF' + lines.join('\n');
  }

  function exportCSV() {
    downloadFile(`verlof-kaatje-${currentYear}.csv`, buildCSVContent(currentYear), 'text/csv;charset=utf-8');
  }

  function escapeIcsText(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }

  function icsDate(iso) {
    return iso.replace(/-/g, '');
  }

  function buildICSContent(year) {
    const yd = getYearData(year);
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Verlof Kaatje//PWA//NL',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:Verlof Kaatje ${year}`
    ];
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const pushEvent = (uid, dateISO, summary, desc) => {
      const endISO = S.addDaysISO(dateISO, 1);
      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}@verlof-kaatje`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${icsDate(dateISO)}`,
        `DTEND;VALUE=DATE:${icsDate(endISO)}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        ...(desc ? [`DESCRIPTION:${escapeIcsText(desc)}`] : []),
        'END:VEVENT'
      );
    };

    for (const l of yd.leaves) {
      const lType = normalizeLeaveType(l.type);
      pushEvent(`leave-${l.date}`, l.date, t('icsSummaryLeave')(t('leaveTypes')[lType], l.hours), l.note || '');
    }
    const hMap = S.getHolidayMap(year);
    const reps = yd.holidayReplacements || {};
    for (const [origDate, target] of Object.entries(reps)) {
      if (target) {
        const hName = hMap[origDate] ? getHolidayName(hMap[origDate]) : origDate;
        pushEvent(`repl-${origDate}`, target, t('icsSummaryRepl')(hName), origDate);
      }
    }
    // Include working Saturdays for the year
    let cur = `${year}-01-01`;
    for (let i = 0; i < 366 && cur.startsWith(String(year)); i++) {
      if (S.isWorkingSaturday(cur, state.schedule)) {
        pushEvent(`worksat-${cur}`, cur, t('icsSummaryWorkSat')(state.schedule.sat), '');
      }
      cur = S.addDaysISO(cur, 1);
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function exportICS() {
    downloadFile(`verlof-kaatje-${currentYear}.ics`, buildICSContent(currentYear), 'text/calendar;charset=utf-8');
    showToast(t('toastIcsOk'));
  }

  function exportJSON() {
    downloadFile('verlof-kaatje-backup.json', JSON.stringify(state, null, 2), 'application/json');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // --- Navigation & Events ---
  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${tab}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach((b) => {
      const isActive = b.getAttribute('data-tab') === tab;
      b.classList.toggle('active', isActive);
      if (isActive) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }

  function switchSubTab(sub) {
    activeSubTab = sub;
    const segLeave = document.getElementById('seg-leave');
    const segOt = document.getElementById('seg-overtime');
    segLeave.classList.toggle('active', sub === 'leave');
    segOt.classList.toggle('active', sub === 'overtime');
    if (typeof segLeave.setAttribute === 'function') segLeave.setAttribute('aria-selected', sub === 'leave' ? 'true' : 'false');
    if (typeof segOt.setAttribute === 'function') segOt.setAttribute('aria-selected', sub === 'overtime' ? 'true' : 'false');
    document.getElementById('panel-leave').classList.toggle('active', sub === 'leave');
    document.getElementById('panel-overtime').classList.toggle('active', sub === 'overtime');
  }

  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    document.getElementById('card-leave-dash').addEventListener('click', () => {
      switchTab('overview');
      switchSubTab('leave');
    });

    document.getElementById('pill-overtime').addEventListener('click', () => {
      switchTab('overview');
      switchSubTab('overtime');
    });

    document.getElementById('seg-leave').addEventListener('click', () => switchSubTab('leave'));
    document.getElementById('seg-overtime').addEventListener('click', () => switchSubTab('overtime'));

    document.getElementById('btn-prev-year').addEventListener('click', () => {
      currentYear--;
      renderAll();
      announce(String(currentYear));
    });
    document.getElementById('btn-next-year').addEventListener('click', () => {
      currentYear++;
      renderAll();
      announce(String(currentYear));
    });

    document.getElementById('btn-prev-month').addEventListener('click', () => {
      currentMonth--;
      if (currentMonth < 0) { currentMonth = 11; currentYear--; }
      renderAll();
      announce(`${t('months')[currentMonth]} ${currentYear}`);
    });
    document.getElementById('btn-next-month').addEventListener('click', () => {
      currentMonth++;
      if (currentMonth > 11) { currentMonth = 0; currentYear++; }
      renderAll();
      announce(`${t('months')[currentMonth]} ${currentYear}`);
    });

    document.getElementById('btn-today').addEventListener('click', () => {
      const now = new Date();
      currentYear = now.getFullYear();
      currentMonth = now.getMonth();
      renderAll();
      announce(`${t('months')[currentMonth]} ${currentYear}`);
    });

    for (const code of ['nl', 'fr', 'en']) {
      const btn = document.getElementById(`btn-lang-${code}`);
      if (btn) {
        btn.addEventListener('click', () => {
          if (state.lang === code) return;
          state.lang = code;
          saveState();
          renderAll();
        });
      }
    }

    document.getElementById('btn-open-range').addEventListener('click', openRangeSheet);
    document.getElementById('btn-open-range-2').addEventListener('click', openRangeSheet);
    document.getElementById('btn-quick-ot').addEventListener('click', () => openOvertimeSheet(null, true));
    document.getElementById('btn-add-ot').addEventListener('click', () => openOvertimeSheet(null, true));

    document.getElementById('sheet-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'sheet-backdrop') closeSheet();
    });
    const closeSheetBtn = document.getElementById('btn-close-sheet');
    if (closeSheetBtn) closeSheetBtn.addEventListener('click', closeSheet);
    document.addEventListener('keydown', (e) => {
      const backdrop = document.getElementById('sheet-backdrop');
      if (backdrop.hidden) return;
      if (e.key === 'Escape') {
        closeSheet();
        return;
      }
      if (e.key === 'Tab') {
        const sheet = document.getElementById('sheet-content');
        if (!sheet || typeof sheet.querySelectorAll !== 'function') return;
        const focusable = Array.from(sheet.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'))
          .filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    const rollBtn = document.getElementById('btn-rollover-ot');
    if (rollBtn) {
      rollBtn.addEventListener('click', () => {
        const v = parseDec(rollBtn.getAttribute('data-rollover-val'));
        if (!Number.isFinite(v)) return;
        document.getElementById('input-ot-carry').value = v;
        const yd = ensureYearData(currentYear);
        yd.overtimeCarry = S.round2(v);
        saveState();
        renderAll();
        showToast(t('toastSettingsSaved'));
      });
    }

    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const yd = ensureYearData(currentYear);
      const parsedBudget = parseDec(document.getElementById('input-budget').value);
      const parsedCarry = parseDec(document.getElementById('input-ot-carry').value);
      yd.budget = Number.isFinite(parsedBudget) && parsedBudget >= 0 ? Math.min(1000, parsedBudget) : 121;
      yd.overtimeCarry = Number.isFinite(parsedCarry) ? parsedCarry : 0;
      const schVal = (id) => {
        const v = parseDec(document.getElementById(id).value);
        return Number.isFinite(v) && v >= 0 ? Math.min(24, v) : 0;
      };
      const anchorVal = document.getElementById('sch-sat-anchor').value;
      state.schedule = {
        mon: schVal('sch-mon'),
        tue: schVal('sch-tue'),
        wed: schVal('sch-wed'),
        thu: schVal('sch-thu'),
        fri: schVal('sch-fri'),
        sat: schVal('sch-sat'),
        sun: 0,
        satAnchor: S.isValidISO(anchorVal) ? anchorVal : '2027-01-02'
      };
      saveState();
      renderAll();
      showToast(t('toastSettingsSaved'));
    });

    document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
    const icsBtn = document.getElementById('btn-export-ics');
    if (icsBtn) icsBtn.addEventListener('click', exportICS);
    document.getElementById('btn-export-json').addEventListener('click', exportJSON);

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!validateBackupData(parsed)) {
            throw new Error('bad');
          }
          saveState(parsed);
          renderAll();
          showToast(t('toastImportOk'));
        } catch {
          showToast(t('toastImportErr'));
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-reset-seed').addEventListener('click', () => {
      openConfirmSheet({
        title: t('confirmResetTitle'),
        message: t('confirmReset'),
        confirmLabel: t('resetSeed'),
        danger: true,
        onConfirm: () => {
          const fresh = JSON.parse(JSON.stringify(window.VERLOF_SEED));
          fresh.lang = state.lang;
          saveState(fresh);
          renderAll();
          showToast(t('toastSaved'));
        }
      });
    });

    // Touch swipe on calendar with vertical scroll guard
    let touchStartX = 0;
    let touchStartY = 0;
    const calCard = document.querySelector('.calendar-card');
    calCard.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });
    calCard.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) document.getElementById('btn-next-month').click();
        else document.getElementById('btn-prev-month').click();
      }
    }, { passive: true });

    // Auth & Cloud Sync events
    const authForm = document.getElementById('auth-form');
    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-email').value;
        const pass = document.getElementById('auth-password').value;
        const errEl = document.getElementById('auth-error');
        const submitBtn = document.getElementById('btn-auth-submit');
        errEl.hidden = true;
        submitBtn.disabled = true;
        submitBtn.textContent = t('signingIn');
        try {
          await Sync.signIn(email, pass);
          document.getElementById('auth-password').value = '';
          updateAuthUI();
          await syncFromCloud(false);
          renderAll();
        } catch (err) {
          errEl.textContent = (err && err.message) || t('authFailed');
          errEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = t('signInBtn');
        }
      });
    }

    const syncBtn = document.getElementById('btn-sync-now');
    if (syncBtn) syncBtn.addEventListener('click', () => syncFromCloud(true));

    const manualSyncBtn = document.getElementById('btn-manual-sync');
    if (manualSyncBtn) manualSyncBtn.addEventListener('click', () => syncFromCloud(true));

    const signOutBtn = document.getElementById('btn-sign-out');
    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        const doSignOut = async () => {
          await Sync.signOut();
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(LAST_SYNC_KEY);
          setCloudTs('');
          setDirty(false);
          state = JSON.parse(JSON.stringify(window.VERLOF_SEED));
          updateAuthUI();
          renderAll();
        };
        if (pendingPush) {
          openConfirmSheet({
            title: t('confirmSignOutTitle'),
            message: t('confirmSignOutDirty'),
            confirmLabel: t('signOutBtn'),
            danger: true,
            onConfirm: doSignOut
          });
          return;
        }
        doSignOut();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Sync && Sync.isConfigured() && Sync.isSignedIn()) {
        syncFromCloud(false);
      }
    });
    window.addEventListener('online', () => {
      if (Sync && Sync.isConfigured() && Sync.isSignedIn()) {
        if (pendingPush) pushToCloud();
        else syncFromCloud(false);
      }
    });
  }

  // Register Service Worker for offline PWA support + seamless auto-update
  if ('serviceWorker' in navigator) {
    let swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloaded) return;
      const backdrop = document.getElementById('sheet-backdrop');
      if (backdrop && !backdrop.hidden) {
        pendingReload = true;
        showToast(t('updateReady'));
        return;
      }
      swReloaded = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Expose pure helpers on window for automated QA tests (harmless in browser)
  window.VerlofAppDebug = {
    validateBackupData,
    mergeStates,
    buildCSVContent,
    buildICSContent,
    getReplacementForMap,
    getYearStats,
    getCurrentView: () => ({ year: currentYear, month: currentMonth, activeTab })
  };

  bindEvents();
  updateAuthUI();
  renderAll();
  if (Sync && Sync.isConfigured() && Sync.isSignedIn()) {
    syncFromCloud(false);
  }
})();
