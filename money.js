((root) => {
  function calculateTotalCents(priceEGP, feeEGP) {
    if (!Number.isFinite(priceEGP) || !Number.isFinite(feeEGP) || priceEGP < 0 || feeEGP < 0) {
      throw new Error("Price and fee must be non-negative finite numbers");
    }
    return Math.round((priceEGP + feeEGP) * 100);
  }

  function usdToEgpCents(usd, rate) {
    if (!Number.isFinite(usd) || !Number.isFinite(rate) || usd < 0 || rate <= 0) {
      throw new Error("USD amount must be non-negative and rate must be positive");
    }
    return Math.round(usd * rate * 100);
  }

  const api = { calculateTotalCents, usdToEgpCents };
  root.RedPowerMoney = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
