import { Messages } from "../../../types";

const TRANSLATIONS_HOST = "https://translations.trustup.io";

const TIMEOUT_IN_MS = 5000;

const isMessages = (value: unknown): value is Messages =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isMessagesByLocale = (value: unknown): value is Messages =>
  isMessages(value) &&
  Object.values(value).every(isMessages) &&
  Object.values(value).some(
    (messages) => isMessages(messages) && Object.keys(messages).length > 0
  );

class Translation {
  public live(appName: string) {
    const cacheBuster = (Math.random() * 100).toFixed(0);
    return this.fetchMessages(
      `${TRANSLATIONS_HOST}/storage/translations/${appName}.json?rnd=${cacheBuster}`
    );
  }

  public local(appName: string) {
    return this.fetchMessages(`/${appName}.json`);
  }

  public async index(appName: string) {
    return (await this.live(appName)) ?? (await this.local(appName));
  }

  private async fetchMessages(url: string) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_IN_MS);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const messages: unknown = await response.json();
      if (!isMessagesByLocale(messages))
        throw new Error("response holds no translations");
      return messages;
    } catch (error) {
      console.warn(`Translations unavailable from ${url}:`, error);
      return undefined;
    } finally {
      clearTimeout(timeout);
    }
  }
}
export default Translation;
