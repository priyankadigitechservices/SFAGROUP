const fs = require('fs');

// Load data
const users = JSON.parse(fs.readFileSync('users_with_sfa.json', 'utf-8'));
const payments = JSON.parse(fs.readFileSync('payments.json', 'utf-8'));

// Build sfaId -> userId map
const userMap = {};
users.forEach(user => {
  if (user.sfaId && user._id && user._id.$oid) {
    userMap[user.sfaId] = user._id.$oid;
  }
});

// Counters
let mergedCount = 0;
let notMergedCount = 0;

// Merge process
const updatedPayments = payments.map(payment => {
  const sfaId = payment.sfaId;
  const userId = userMap[sfaId];

  if (userId) {
    mergedCount++;
    return { ...payment, user: userId };
  } else {
    notMergedCount++;
    console.warn(`⚠️ No user found for sfaId: ${sfaId}`);
    return payment;
  }
});

// Save to new file
fs.writeFileSync('payment_with_users.json', JSON.stringify(updatedPayments, null, 2));

// Summary
console.log(`✅ Merging complete!`);
console.log(`🟢 Total payments processed: ${payments.length}`);
console.log(`✅ Successfully merged: ${mergedCount}`);
console.log(`❌ Not merged (missing users): ${notMergedCount}`);
