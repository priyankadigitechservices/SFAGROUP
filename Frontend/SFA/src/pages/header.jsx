import React from "react";
import { Link } from "react-router-dom";

export default function Header() {
  // const user = {
  //   email: "sk@gmail.com",
  // };

  return (
    <header className="bg-white  py-2 px-6 flex items-center justify-between">
      <button className="flex items-center gap-2 cursor-pointer rounded-full">
        <img src="SFA-Logo.png" alt="SFA Logo" className="w-14 object-cover" />
        {/* <h3>SFA Group</h3> */}
      </button>

      <nav className="flex items-center space-x-4">
        {/* {user ? (
          <>
            <span className="text-gray-600 hidden sm:block">
              Welcome, {user.email}
            </span>
          </>
        ) : (
          <Link to="/login">
            <button className="bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600">
              Login
            </button>
          </Link>
        )} */}
      </nav>
    </header>
  );
}
