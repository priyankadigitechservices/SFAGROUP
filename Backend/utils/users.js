const fs = require("fs");
const csv = require("csv-parser");

// ------------------------
// LOAD JSON FILES
// ------------------------
let forms = JSON.parse(fs.readFileSync("forms.json", "utf8"));
let users = JSON.parse(fs.readFileSync("users.json", "utf8"));

// Build lookup: userId → sfaId
const userIdToSfaId = {};
users.forEach((u) => {
  const userId = u._id?.$oid;
  const sfaId = typeof u.sfaId === "string" ? u.sfaId.trim() : "";

  if (userId && sfaId !== "") {
    userIdToSfaId[userId] = sfaId;
  }
});

// ------------------------
// READ CSV (sfaId → createdAt)
// ------------------------
let updates = {};

fs.createReadStream("update.csv")
  .pipe(csv())
  .on("data", (row) => {
    const sfaId = row.sfaId?.trim();
    let createdAt = row.createdAt?.trim();

    if (!sfaId) return;

    if (!createdAt || createdAt.length < 5) {
      updates[sfaId] = null;
      return;
    }

    updates[sfaId] = createdAt;
  })
  .on("end", () => {
    console.log("\nCSV loaded. Updating Forms JSON...\n");

    let totalForms = forms.length;
    let updatedWithDate = 0;
    let setToNull = 0;
    let noMatch = 0;

    forms = forms.map((form) => {
      const userId = form.userId?.$oid;
      let joiningDateValue = null;

      if (!userId) {
        setToNull++;
        return { ...form, joiningDate: null };
      }

      const sfaId = userIdToSfaId[userId];

      if (!sfaId) {
        // User has no sfaId → no match in CSV
        joiningDateValue = null;
        noMatch++;
        setToNull++;
        return { ...form, joiningDate: joiningDateValue };
      }

      const csvDate = updates[sfaId];

      if (csvDate) {
        const parsed = new Date(csvDate);
        if (!isNaN(parsed)) {
          joiningDateValue = parsed.toISOString();
          updatedWithDate++;
        } else {
          joiningDateValue = null;
          setToNull++;
        }
      } else {
        // sfaId not present in CSV → no match
        joiningDateValue = null;
        noMatch++;
        setToNull++;
      }

      form.joiningDate = joiningDateValue;
      return form;
    });

    fs.writeFileSync(
      "forms_updated.json",
      JSON.stringify(forms, null, 2),
      "utf8"
    );

    // ------------------------
    // FINAL SUMMARY
    // ------------------------
    console.log("==========================================");
    console.log("              UPDATE SUMMARY");
    console.log("==========================================");
    console.log(`✔ Total forms processed: ${totalForms}`);
    console.log(`✔ joiningDate updated with CSV date: ${updatedWithDate}`);
    console.log(`✔ joiningDate set to null: ${setToNull}`);
    console.log(`✔ No CSV match found for these forms (null set): ${noMatch}`);
    console.log("✔ Output file: forms_updated.json");
    console.log("==========================================\n");
    console.log("DONE ✔");
  });
