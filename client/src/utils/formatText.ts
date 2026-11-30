import usePreferences, { CURRENCIES } from "../store/usePreferences";

interface FormatCurrencyOptions {

  decimals?: "auto" | "always" | "never";
}

export const formatCurrency = (
  value: number,
  { decimals = "auto" }: FormatCurrencyOptions = {},
) => {
  const { currency } = usePreferences.getState();
  const safeValue = Number.isFinite(value) ? value : 0;

  const showDecimals =
    decimals === "always" ||
    (decimals === "auto" && !Number.isInteger(Math.round(safeValue * 100) / 100));

  return new Intl.NumberFormat(CURRENCIES[currency].locale, {
    style: "currency",
    currency,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safeValue);
};

export const getCurrencySymbol = () => {
  const { currency } = usePreferences.getState();

  const part = new Intl.NumberFormat(CURRENCIES[currency].locale, {
    style: "currency",
    currency,
  })
    .formatToParts(0)
    .find((item) => item.type === "currency");

  return part?.value ?? currency;
};

export const formatCompactCurrency = (value: number) => {
  const symbol = getCurrencySymbol();

  if (Math.abs(value) >= 1000) {
    return `${symbol}${(value / 1000).toFixed(0)}k`;
  }

  return `${symbol}${value}`;
};
