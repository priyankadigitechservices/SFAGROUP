const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");

const getMyApplications = async (req, res, next) => {
  console.log("Fetching applications for user:", req.user);
  // const totalMembersCount = await User.count();
  // if (!totalMembersCount) {
  //   totalMembersCount = 0;
  // }
 const allApplications = await Form.aggregate([
  {
    $lookup: {
      from: "users",                 // collection to join
      localField: "userId",          // field from forms
      foreignField: "_id",           // field from users
      as: "user"
    }
  },
  { $unwind: "$user" },              // convert joined array to object
  { $match: { "user.lobby": `${req.user.lobby}` } }, // filter
  {
    $project: {
      formName: 1,
      formStatus: 1,
      formId: 1,
      createdAt: 1,
      "user.name": 1,
      "user.division": 1
    }
  }
])

  console.log(allApplications , "this is all applications");
  res.status(200).json({
    success: true,
    message: "Applications fetched successfully",
    data: allApplications,
  });
};

module.exports = {getMyApplications};