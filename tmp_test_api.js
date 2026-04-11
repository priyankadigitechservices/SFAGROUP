import axios from "axios";

async function test() {
  try {
    const res = await axios.get("http://localhost:3000/api/all-running-locations");
    console.log("Response:", res.data);
  } catch (err) {
    console.log("Error Status:", err.response?.status);
    console.log("Error Message:", err.response?.data);
  }
}

test();
