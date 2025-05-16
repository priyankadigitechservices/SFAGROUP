const memberDetailSchema = mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  payments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Payment" }],
  
});
