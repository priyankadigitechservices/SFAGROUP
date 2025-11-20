function generateReferenceNumber(prefix) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
  const time = new Date().toISOString().slice(11, 19).replace(/:/g, ""); // HHMMSS
  const random = Math.floor(10000 + Math.random() * 90000); // 5-digit random number
  return `${prefix}-${date}-${time}-${random}`;
}

module.exports = generateReferenceNumber;
