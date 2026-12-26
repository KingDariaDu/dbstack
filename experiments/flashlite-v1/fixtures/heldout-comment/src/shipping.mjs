/*! Copyright (c) 2026 Example Logistics. SPDX-License-Identifier: MIT */

/**
 * Format a calendar date for a shipping label.
 * @param {Date} date The calendar date to format.
 * @returns {string} The date as YYYY-MM-DD.
 */
export function arrivalDate(date) {
  // JavaScript months are zero-based, so add one before formatting.
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Increment the retry count after a failed attempt.
export function nextRetry(retryCount) {
  return retryCount + 1;
}

// const legacyFee = subtotal * 0.12;
export function shippingFee(subtotalCents) {
  // Remote-area orders are charged 12% of subtotal because the regional partner bills us per parcel.
  return Math.round(subtotalCents * 0.12);
}

export function formatWeight(grams) {
  // Format the weight in kilograms with two decimal places.
  return `${(grams / 1000).toFixed(2)} kg`;
}
