import { useAppSelector } from '../store/store';
import { TRANSLATIONS, type TranslationKey } from '../utils/translations';

export function useTranslation() {
  const lang = useAppSelector((state) => state.teamup.lang);

  const t = (key: TranslationKey): string => {
    return TRANSLATIONS[lang][key];
  };

  return { t, lang };
}