import i18n from "i18next";
import { initReactI18next, useTranslation, Trans } from "react-i18next";

i18n.use(initReactI18next).init({
	lng: "en",
	resources: {
		en: { translation: { a: "Hello {{n}}", r: "go <1>there</1> now" } },
		de: { translation: { a: "Hallo {{n}}", r: "geh <1>dort</1> jetzt" } },
	},
});
export const App = () => {
	const { t, i18n } = useTranslation();
	return (
		<>
			<p>{t("a", { n: "X" })}</p>
			<Trans i18nKey="r">
				go <b>there</b> now
			</Trans>
			<button onClick={() => i18n.changeLanguage("de")}>de</button>
		</>
	);
};

export const steps = [{ click: "button" }];
