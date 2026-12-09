// ==========================================
// FLAME ENGINE FRAMEWORK - profile/user.js
// ==========================================

// 1. Permite customização de interface via CSS nativo
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);

// 2. Supressão Total de Boas-Vindas e Onboarding
user_pref("browser.aboutwelcome.enabled", false);
user_pref("startup.homepage_welcome_url", "");
user_pref("startup.homepage_override_url", "");
user_pref("browser.startup.homepage_override.mstone", "ignore");
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("trailhead.firstrun.didSeeAboutWelcome", true);
user_pref("browser.uitour.enabled", false);

// 3. Bloqueio Completo de Pop-ups de Privacidade e Termos de Uso
user_pref("browser.termsofuse.prefMigrationCheck", false);
user_pref("browser.termsofuse.accepted", true);
user_pref("termsofuse.acceptedVersion", 4);
user_pref("toolkit.telemetry.reportingpolicy.firstRun", false);
user_pref("privacy.privacynotice.accepted", true);
user_pref("datareporting.healthreport.uploadEnabled", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
user_pref("datareporting.policy.dataSubmissionPolicyAcceptedVersion", 2);
user_pref("privacy.trackingprotection.enabled", false);
user_pref("privacy.trackingprotection.introURL", "");
user_pref("nimbus.firstUpdateComplete", true);

// 4. Supressão de Janelas de Crash e Restauração de Sessão
user_pref("browser.sessionstore.resume_from_crash", false);
user_pref("browser.sessionstore.max_resumed_crashes", 0);
user_pref("browser.sessionstore.enabled", false);
user_pref("browser.startup.page", 1);
user_pref("browser.startup.couldRestoreSession.count", 0);
user_pref("browser.startup.couldRestoreSession.dismissed", true);
user_pref("browser.sessionstore.privacy_level", 2);
user_pref("browser.sessionstore.resume_session_once", false);

// 5. Desativação de DevTools
user_pref("devtools.enabled", false);
user_pref("devtools.debugger.remote-enabled", false);
user_pref("devtools.chrome.enabled", false);
user_pref("devtools.policy.disabled", true);

// Desativa o Caret Browsing (F7) e impede o prompt de confirmação
user_pref("accessibility.browsewithcaret", false);
user_pref("accessibility.warn_on_browsewithcaret", false);

user_pref("signon.rememberSignons", false);
user_pref("signon.autofillForms", false);
user_pref("signon.showAutoCompleteFooter", false);

