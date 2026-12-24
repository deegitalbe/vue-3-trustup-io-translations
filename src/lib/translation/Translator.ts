import { Locales, Translation } from "../api/endpoints";
import {
  AvailableLocale,
  LocaleI,
  Messages,
  TranslationConstructor,
} from "../types";
import { Loader } from "@henrotaym/helpers";

const firstApplied = (attempts: Promise<boolean>[]) =>
  new Promise<boolean>((resolve) => {
    attempts.forEach((attempt) =>
      attempt.then((applied) => applied && resolve(true))
    );
    Promise.all(attempts).then(() => resolve(false));
  });

class Translator {
  private _loader;
  private _endpoint;
  private _localeEndpoint;
  private _appName: string;
  private _i18n;
  private _availableLocales: LocaleI[] = [];
  private _initialization?: Promise<void>;

  constructor({ i18n, appName }: TranslationConstructor) {
    this._endpoint = new Translation();
    this._localeEndpoint = new Locales();
    this._loader = new Loader(true);
    this._appName = appName;
    this._i18n = i18n;
  }

  public get i18n() {
    return this._i18n;
  }

  public get loader() {
    return this._loader;
  }

  public get t() {
    return this._i18n.global.t;
  }

  public get currentLocale() {
    return this._i18n.global.locale;
  }

  public getCurrentLocale() {
    return this.currentLocale;
  }

  public async setAvailableLocales() {
    const locales = await this._localeEndpoint.index();
    if (!locales) return;

    this._availableLocales = locales;
  }

  public get availableLocales() {
    return this._availableLocales;
  }

  public getAvailableLocales() {
    return this.availableLocales;
  }

  public get groupedLocales() {
    return this.getGroupedByCountryLocales();
  }

  public getGroupedByCountryLocales() {
    const locales = this.availableLocales;

    const grouped: Record<string, LocaleI[]> = {};
    for (const locale of locales) {
      const country = locale.country;

      if (!grouped[country]) {
        grouped[country] = [];
      }

      grouped[country].push(locale);
    }

    return grouped;
  }
  public setCurrentLocale(locale: AvailableLocale) {
    this._i18n.global.locale = locale;
  }

  public async addTranslationsByKey(appKey: string) {
    const messages = await this._endpoint.index(appKey);
    if (!messages) return;
    const locales = Object.keys(messages);
    locales.forEach((locale) =>
      this._i18n.global.mergeLocaleMessage(locale, {
        [appKey]: messages[locale],
      })
    );
  }

  public async toggleShowKey() {
    const messagesFr = Object.keys(this._i18n.global.getLocaleMessage("be-fr"));

    if (messagesFr.length === 0) {
      return await this.setMessages();
    }

    const messages = await this._endpoint.index(this._appName);
    if (!messages) return;
    const locales = Object.keys(messages);
    locales.forEach((locale) => this._i18n.global.setLocaleMessage(locale, {}));
  }

  private applyMessages(messages: Messages) {
    const locales = Object.keys(messages);
    locales.forEach((locale) =>
      this._i18n.global.setLocaleMessage(locale, messages[locale])
    );
  }

  private async setMessages() {
    let liveApplied = false;
    const live = this._endpoint.live(this._appName).then((messages) => {
      if (!messages) return false;
      this.applyMessages(messages);
      liveApplied = true;
      return true;
    });
    const local = this._endpoint.local(this._appName).then((messages) => {
      if (!messages || liveApplied) return false;
      this.applyMessages(messages);
      return true;
    });
    const applied = await firstApplied([live, local]);
    if (!applied)
      console.error(
        `No translations could be loaded for ${this._appName}: keys are displayed instead.`
      );
  }

  public init() {
    this._initialization ??= this.initialize();
    return this._initialization;
  }

  private async initialize() {
    this.setAvailableLocales();
    await this._loader.loadTill(() => this.setMessages());
  }
}
export default Translator;
