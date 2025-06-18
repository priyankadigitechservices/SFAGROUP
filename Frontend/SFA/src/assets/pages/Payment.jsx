import { loadStripe } from "@stripe/stripe-js";
import axios from "axios";

const stripePromise = loadStripe(
  "pk_test_51PuZ2q07Zyu489HelrpSclg5EJWYfTsEoaio3eD9jSEndTStRFeul2KqYcKIEwrXOK05RTXBZtsghv2rVVO6EVt200QgsCL85n"
);

const  handleCheckout = async () => {
  const stripe = await stripePromise;

  const response = await axios.post("/create-checkout-session");
  const session = response.data;

  const result = await stripe.redirectToCheckout({
    sessionId: session.id,
  });

  if (result.error) {
    console.error(result.error.message);
  }
};
export default handleCheckout