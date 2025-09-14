const fs = require("fs");
const path = require("path");

// Load users.json (your full user list)
const users = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf-8"));

// Load sfa_emails.json (extracted SFA IDs with emails)
const sfaMappings = JSON.parse(fs.readFileSync(path.join(__dirname, "sfa_emails.json"), "utf-8"));

// Create a Map for quick email-to-sfaId lookup
const sfaMap = new Map();
sfaMappings.forEach(({ email, sfaId }) => {
  if (email && sfaId) {
    sfaMap.set(email.toLowerCase(), sfaId);
  }
});

// Merge: add sfaId or null to each user
const updatedUsers = users.map((user) => {
  const email = user.email?.toLowerCase();
  user.sfaId = sfaMap.has(email) ? sfaMap.get(email) : null;
  return user;
});

// Write result to a new file
const outputPath = path.join(__dirname, "users_with_sfa.json");
fs.writeFileSync(outputPath, JSON.stringify(updatedUsers, null, 2), "utf-8");

console.log("✅ Merged sfaId into users. Output saved to users_with_sfa.json");
