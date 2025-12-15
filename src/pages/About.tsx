import { Navigate } from "react-router-dom";

const About = () => {
  // About content is now on the landing page, redirect there
  return <Navigate to="/" replace />;
};

export default About;
