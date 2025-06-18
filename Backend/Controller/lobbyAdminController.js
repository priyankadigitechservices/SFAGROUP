const { User } = require("../Models/userSchema");

const getMyApplications = async (req, res, next) => {
  const user = req.user;
  // const totalMembersCount = await User.count();
  // if (!totalMembersCount) {
  //   totalMembersCount = 0;
  // }
  const totalMembersCount = await User.findAll({division:"Firozpur"});
  if (!totalMembersCount) {
    totalMembersCount = 0;
  }

};
