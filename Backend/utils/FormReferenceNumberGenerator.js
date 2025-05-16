 function generateReferenceNumber(prefix) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
  const random = Math.floor(10000 + Math.random() * 90000); // 5-digit random number
  return `${prefix}-${date}-${random}`;
}

module.exports = generateReferenceNumber;